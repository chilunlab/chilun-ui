import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import express from 'express';
import { ensureDbReady, getLastDbError } from './db.mjs';
import { isSmtpConfigured, sendProActivationEmail, sendVerificationEmail } from './mailer.mjs';
import { getComponentTier } from './tier.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '127.0.0.1';
const AUTH_SECRET = process.env.AUTH_SECRET || 'chilun-default-secret-change-in-env';
const SESSION_COOKIE = 'chilun_session';
const SESSION_DAYS = 30;
const OTP_TTL_MINUTES = 5;
const OTP_COOLDOWN_SECONDS = 60;
const OTP_MAX_PER_HOUR = 10;
const OTP_MAX_ATTEMPTS = 5;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function hashOtp(email, code) {
  return crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(`${email.toLowerCase()}:${code}`)
    .digest('hex');
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function timingSafeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || '').slice(0, 64);
}

function extractSessionToken(req) {
  if (req.cookies?.[SESSION_COOKIE]) return req.cookies[SESSION_COOKIE];
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return null;
}

function setSessionCookie(res, rawToken) {
  res.cookie(SESSION_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
}

const app = express();
app.set('trust proxy', 1);
function normalizePlan(plan, expiresAt) {
  if (!plan || plan === 'free') return 'free';
  if (expiresAt && new Date(expiresAt).getTime() < Date.now()) return 'free';
  return plan;
}

function generateLicenseCode(plan = 'pro') {
  const prefix = plan === 'enterprise' ? 'CHILUN-ENT' : 'CHILUN-PRO';
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${seg()}-${seg()}-${seg()}`;
}

app.use(
  express.json({
    limit: '128kb',
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(cookieParser());

function dbUnavailableMessage(locale = 'zh') {
  const host = `${process.env.MYSQL_HOST || '127.0.0.1'}:${process.env.MYSQL_PORT || 3306}`;
  return locale === 'en'
    ? `MySQL (${host}) is not reachable yet. Please verify remote access permissions on the database server and try again.`
    : `MySQL 数据库（${host}）暂未连通（服务端主动断开连接），请先在服务器放行 MySQL 远程连接权限后重试。`;
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const pool = await ensureDbReady();
    await pool.query('SELECT 1');
    res.json({
      ok: true,
      dbReady: true,
      database: process.env.MYSQL_DATABASE || 'chilun_ui',
      smtpConfigured: isSmtpConfigured(),
    });
  } catch (err) {
    res.status(503).json({
      ok: false,
      dbReady: false,
      database: process.env.MYSQL_DATABASE || 'chilun_ui',
      smtpConfigured: isSmtpConfigured(),
      error: err?.code || err?.message || getLastDbError()?.message || 'DB unavailable',
    });
  }
});

// Send 6-digit email verification code
app.post('/api/auth/send-code', async (req, res) => {
  try {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    const locale = req.body?.locale === 'en' ? 'en' : 'zh';
    if (!EMAIL_RE.test(rawEmail) || rawEmail.length > 250) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_EMAIL',
        message: locale === 'en' ? 'Please enter a valid email address.' : '请输入正确的邮箱地址。',
      });
    }

    let pool;
    try {
      pool = await ensureDbReady();
    } catch {
      return res.status(503).json({
        ok: false,
        code: 'DB_UNAVAILABLE',
        message: dbUnavailableMessage(locale),
      });
    }

    // 60s cooldown check
    const [recentRows] = await pool.query(
      `SELECT TIMESTAMPDIFF(SECOND, created_at, NOW()) AS elapsed
       FROM email_verification_codes
       WHERE email = ? AND purpose = 'login'
       ORDER BY id DESC LIMIT 1`,
      [rawEmail]
    );
    if (recentRows.length > 0 && recentRows[0].elapsed < OTP_COOLDOWN_SECONDS) {
      const wait = Math.max(1, OTP_COOLDOWN_SECONDS - Number(recentRows[0].elapsed));
      return res.status(429).json({
        ok: false,
        code: 'COOLDOWN',
        retryAfter: wait,
        message:
          locale === 'en'
            ? `Please wait ${wait}s before requesting another code.`
            : `发送过于频繁，请 ${wait} 秒后重试。`,
      });
    }

    // Hourly rate-limit check
    const [hourRows] = await pool.query(
      `SELECT COUNT(*) AS cnt
       FROM email_verification_codes
       WHERE email = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
      [rawEmail]
    );
    if (Number(hourRows[0]?.cnt || 0) >= OTP_MAX_PER_HOUR) {
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMIT',
        message:
          locale === 'en'
            ? 'Too many verification requests this hour. Please try again later.'
            : '该邮箱本小时发送次数已达上限，请稍后再试。',
      });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = hashOtp(rawEmail, code);
    const ip = getClientIp(req);

    // Invalidate previous unused login codes for this email
    await pool.query(
      `UPDATE email_verification_codes
       SET used_at = NOW()
       WHERE email = ? AND purpose = 'login' AND used_at IS NULL`,
      [rawEmail]
    );

    const [insertRes] = await pool.query(
      `INSERT INTO email_verification_codes (email, code_hash, purpose, ip_address, expires_at)
       VALUES (?, ?, 'login', ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))`,
      [rawEmail, codeHash, ip, OTP_TTL_MINUTES]
    );

    try {
      const mailResult = await sendVerificationEmail({ to: rawEmail, code, locale });
      return res.json({
        ok: true,
        expiresInSeconds: OTP_TTL_MINUTES * 60,
        cooldownSeconds: OTP_COOLDOWN_SECONDS,
        deliveryMode: mailResult.deliveryMode,
        ...(mailResult.devCode ? { devCode: mailResult.devCode } : {}),
      });
    } catch (mailErr) {
      // Clean up unusable code if SMTP sending failed
      await pool.query('DELETE FROM email_verification_codes WHERE id = ?', [insertRes.insertId]);
      console.error('[Chilun Auth] SMTP send error:', mailErr);
      return res.status(502).json({
        ok: false,
        code: 'SMTP_ERROR',
        message:
          locale === 'en'
            ? 'Failed to send verification email. Please check SMTP configuration.'
            : '邮件发送失败，请检查邮箱或 SMTP 发信服务配置。',
      });
    }
  } catch (err) {
    console.error('[Chilun Auth] send-code error:', err);
    return res.status(500).json({
      ok: false,
      code: 'SERVER_ERROR',
      message: '服务暂时不可用，请稍后重试。',
    });
  }
});

// Verify 6-digit email code & create persistent MySQL session
app.post('/api/auth/verify-code', async (req, res) => {
  try {
    const rawEmail = String(req.body?.email || '').trim().toLowerCase();
    const rawCode = String(req.body?.code || '').trim();
    const locale = req.body?.locale === 'en' ? 'en' : 'zh';

    if (!EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_EMAIL',
        message: locale === 'en' ? 'Invalid email address.' : '邮箱格式不正确。',
      });
    }
    if (!/^\d{6}$/.test(rawCode)) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_CODE',
        message: locale === 'en' ? 'Please enter the 6-digit numeric code.' : '请输入 6 位数字验证码。',
      });
    }

    let pool;
    try {
      pool = await ensureDbReady();
    } catch {
      return res.status(503).json({
        ok: false,
        code: 'DB_UNAVAILABLE',
        message: dbUnavailableMessage(locale),
      });
    }
    const [rows] = await pool.query(
      `SELECT id, code_hash, attempts, expires_at, (expires_at < NOW()) AS is_expired
       FROM email_verification_codes
       WHERE email = ? AND purpose = 'login' AND used_at IS NULL
       ORDER BY id DESC LIMIT 1`,
      [rawEmail]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        ok: false,
        code: 'CODE_NOT_FOUND',
        message:
          locale === 'en'
            ? 'No active verification code found. Please request a new one.'
            : '验证码不存在或已失效，请重新获取。',
      });
    }

    const record = rows[0];
    if (record.is_expired) {
      await pool.query('UPDATE email_verification_codes SET used_at = NOW() WHERE id = ?', [
        record.id,
      ]);
      return res.status(400).json({
        ok: false,
        code: 'CODE_EXPIRED',
        message:
          locale === 'en'
            ? 'Verification code expired. Please request a new code.'
            : '验证码已过期，请重新获取。',
      });
    }

    if (Number(record.attempts) >= OTP_MAX_ATTEMPTS) {
      await pool.query('UPDATE email_verification_codes SET used_at = NOW() WHERE id = ?', [
        record.id,
      ]);
      return res.status(400).json({
        ok: false,
        code: 'TOO_MANY_ATTEMPTS',
        message:
          locale === 'en'
            ? 'Too many incorrect attempts. Please request a new code.'
            : '尝试次数过多，请重新获取验证码。',
      });
    }

    const expectedHash = hashOtp(rawEmail, rawCode);
    if (!timingSafeHexEqual(record.code_hash, expectedHash)) {
      const nextAttempts = Number(record.attempts) + 1;
      await pool.query(
        'UPDATE email_verification_codes SET attempts = ? WHERE id = ?',
        [nextAttempts, record.id]
      );
      const remaining = Math.max(0, OTP_MAX_ATTEMPTS - nextAttempts);
      return res.status(400).json({
        ok: false,
        code: 'WRONG_CODE',
        message:
          locale === 'en'
            ? `Incorrect verification code (${remaining} attempts left).`
            : `验证码错误（还可重试 ${remaining} 次）。`,
      });
    }

    // Consume code
    await pool.query('UPDATE email_verification_codes SET used_at = NOW() WHERE id = ?', [
      record.id,
    ]);

    // Upsert user in MySQL
    const defaultNick = rawEmail.split('@')[0].slice(0, 60);
    await pool.query(
      `INSERT INTO users (email, nickname, login_count, last_login_at)
       VALUES (?, ?, 1, NOW())
       ON DUPLICATE KEY UPDATE
         login_count = login_count + 1,
         last_login_at = NOW()`,
      [rawEmail, defaultNick]
    );

    const [userRows] = await pool.query(
      `SELECT id, email, nickname, status, plan, plan_expires_at, login_count, last_login_at, created_at
       FROM users WHERE email = ? LIMIT 1`,
      [rawEmail]
    );
    const user = userRows[0];
    if (!user || user.status !== 'active') {
      return res.status(403).json({
        ok: false,
        code: 'ACCOUNT_DISABLED',
        message: locale === 'en' ? 'Account is disabled.' : '该账号已被禁用，请联系管理员。',
      });
    }

    // Issue persistent session in MySQL
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const userAgent = String(req.headers['user-agent'] || '').slice(0, 250);
    const ip = getClientIp(req);

    await pool.query(
      `INSERT INTO user_sessions (user_id, token_hash, user_agent, ip_address, expires_at)
       VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? DAY))`,
      [user.id, tokenHash, userAgent, ip, SESSION_DAYS]
    );

    setSessionCookie(res, rawToken);
    recordAnalyticsAsync({
      req,
      eventType: 'login',
      visitorId: `u_${user.id}`,
      userId: user.id,
      section: 'login',
      locale,
    });

    return res.json({
      ok: true,
      user: {
        id: Number(user.id),
        email: user.email,
        nickname: user.nickname || defaultNick,
        plan: normalizePlan(user.plan, user.plan_expires_at),
        planExpiresAt: user.plan_expires_at || null,
        loginCount: Number(user.login_count),
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    console.error('[Chilun Auth] verify-code error:', err);
    return res.status(500).json({
      ok: false,
      code: 'SERVER_ERROR',
      message: '登录校验异常，请稍后重试。',
    });
  }
});

// Get current session user
app.get('/api/auth/me', async (req, res) => {
  try {
    const rawToken = extractSessionToken(req);
    if (!rawToken) {
      return res.json({ authenticated: false, user: null });
    }

    let pool;
    try {
      pool = await ensureDbReady();
    } catch {
      return res.json({ authenticated: false, user: null, dbReady: false });
    }
    const tokenHash = hashToken(rawToken);
    const [rows] = await pool.query(
      `SELECT u.id, u.email, u.nickname, u.plan, u.plan_expires_at, u.login_count, u.created_at
       FROM user_sessions s
       INNER JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
         AND s.revoked_at IS NULL
         AND s.expires_at > NOW()
         AND u.status = 'active'
       LIMIT 1`,
      [tokenHash]
    );

    if (rows.length === 0) {
      clearSessionCookie(res);
      return res.json({ authenticated: false, user: null });
    }

    const u = rows[0];
    return res.json({
      authenticated: true,
      user: {
        id: Number(u.id),
        email: u.email,
        nickname: u.nickname || u.email.split('@')[0],
        plan: normalizePlan(u.plan, u.plan_expires_at),
        planExpiresAt: u.plan_expires_at || null,
        loginCount: Number(u.login_count),
        createdAt: u.created_at,
      },
    });
  } catch (err) {
    console.error('[Chilun Auth] /me error:', err);
    return res.status(500).json({ authenticated: false, user: null });
  }
});

// Logout & revoke session
app.post('/api/auth/logout', async (req, res) => {
  try {
    const rawToken = extractSessionToken(req);
    if (rawToken) {
      try {
        const pool = await ensureDbReady();
        await pool.query(
          'UPDATE user_sessions SET revoked_at = NOW() WHERE token_hash = ? AND revoked_at IS NULL',
          [hashToken(rawToken)]
        );
      } catch {
        // ignore if DB unreachable during logout
      }
    }
    clearSessionCookie(res);
    return res.json({ ok: true });
  } catch (err) {
    console.error('[Chilun Auth] logout error:', err);
    clearSessionCookie(res);
    return res.json({ ok: true });
  }
});

// ---------------------------------------------------------------------------
// Sponsor / Tip Jar API (QR Config + MySQL Supporters Wall)
// ---------------------------------------------------------------------------
const PUBLIC_SPONSOR_DIRS = [
  path.resolve(__dirname, '../public/sponsor'),
  path.resolve(__dirname, '../dist/sponsor'),
];
const QR_EXTS = ['png', 'jpg', 'jpeg', 'webp'];
const QR_PRESET_AMOUNTS = [6, 18, 66, 188];

function resolveQrUrl(envVal, baseName) {
  if (envVal && envVal.trim()) return envVal.trim();
  for (const dir of PUBLIC_SPONSOR_DIRS) {
    for (const ext of QR_EXTS) {
      const candidate = path.join(dir, `${baseName}.${ext}`);
      if (fs.existsSync(candidate)) {
        return `/sponsor/${baseName}.${ext}`;
      }
    }
  }
  return null;
}

function resolveAmountQrMap(prefix) {
  const map = {};
  for (const amt of QR_PRESET_AMOUNTS) {
    const url = resolveQrUrl(null, `${prefix}-${amt}`);
    if (url) map[String(amt)] = url;
  }
  return map;
}

const DEFAULT_CREEM_STORE_URL = 'https://www.creem.io/stores/chilun-ui';
const DEFAULT_CREEM_MONTHLY_PRODUCT_ID = 'prod_5mqUROGo5s740l6sQIfGbP';
const DEFAULT_CREEM_LIFETIME_PRODUCT_ID = 'prod_G3HkjAHMUzvwKph15xfmM';

app.get('/api/sponsor/config', (_req, res) => {
  const monthlyProdId = process.env.CREEM_MONTHLY_PRODUCT_ID?.trim() || DEFAULT_CREEM_MONTHLY_PRODUCT_ID;
  const lifetimeProdId = process.env.CREEM_LIFETIME_PRODUCT_ID?.trim() || DEFAULT_CREEM_LIFETIME_PRODUCT_ID;
  res.json({
    ok: true,
    wechatQrUrl: resolveQrUrl(process.env.SPONSOR_WECHAT_QR, 'wechat-qr'),
    alipayQrUrl: resolveQrUrl(process.env.SPONSOR_ALIPAY_QR, 'alipay-qr'),
    wechatAmountQrs: resolveAmountQrMap('wechat'),
    alipayAmountQrs: resolveAmountQrMap('alipay'),
    afdianUrl: process.env.SPONSOR_AFDIAN_URL?.trim() || 'https://ifdian.net/a/chilunlab',
    creemStoreUrl: process.env.CREEM_STORE_URL?.trim() || DEFAULT_CREEM_STORE_URL,
    creemMonthlyUrl:
      process.env.CREEM_MONTHLY_URL?.trim() || `https://www.creem.io/product/${monthlyProdId}`,
    creemLifetimeUrl:
      process.env.CREEM_LIFETIME_URL?.trim() || `https://www.creem.io/product/${lifetimeProdId}`,
    creemApiEnabled: Boolean(process.env.CREEM_API_KEY?.trim()),
    githubSponsorsUrl: process.env.SPONSOR_GITHUB_SPONSORS_URL?.trim() || null,
    proCheckoutUrl: process.env.PRO_CHECKOUT_URL?.trim() || 'https://ifdian.net/a/chilunlab',
    contactEmail: process.env.CONTACT_EMAIL?.trim() || 'chilunlab@163.com',
    payeeName: process.env.SPONSOR_PAYEE_NAME?.trim() || '郑州驰轮科技 · 齿轮科技',
  });
});

// ---------------------------------------------------------------------------
// Pro / Enterprise License Key Activation & CLI/MCP Verification API
// ---------------------------------------------------------------------------
async function resolveSessionUser(req) {
  const rawToken = extractSessionToken(req);
  if (!rawToken) return null;
  const pool = await ensureDbReady();
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.nickname, u.plan, u.plan_expires_at, u.login_count, u.created_at
     FROM user_sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > NOW() AND u.status = 'active'
     LIMIT 1`,
    [hashToken(rawToken)]
  );
  return rows[0] || null;
}

async function verifyLicenseCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code || code.length < 8) return { valid: false, plan: 'free' };
  const pool = await ensureDbReady();
  const [rows] = await pool.query(
    `SELECT id, code, plan, max_seats, used_seats, duration_days, activated_at, status
     FROM license_keys WHERE code = ? LIMIT 1`,
    [code]
  );
  if (rows.length === 0) return { valid: false, plan: 'free' };
  const lic = rows[0];
  if (lic.status !== 'active') return { valid: false, plan: 'free', revoked: true };
  if (lic.duration_days && lic.activated_at) {
    const expMs = new Date(lic.activated_at).getTime() + Number(lic.duration_days) * 24 * 60 * 60 * 1000;
    if (expMs < Date.now()) return { valid: false, plan: 'free', expired: true };
  }
  return { valid: true, plan: lic.plan, license: lic };
}

app.post('/api/license/activate', async (req, res) => {
  try {
    const locale = req.body?.locale === 'en' ? 'en' : 'zh';
    const user = await resolveSessionUser(req);
    if (!user) {
      return res.status(401).json({
        ok: false,
        message: locale === 'en' ? 'Please sign in first to activate a license.' : '请先登录账号后再激活授权码。',
      });
    }

    const code = String(req.body?.code || '').trim().toUpperCase();
    if (!code || code.length < 8) {
      return res.status(400).json({
        ok: false,
        message: locale === 'en' ? 'Please enter a valid license key.' : '请输入有效的授权激活码。',
      });
    }

    const pool = await ensureDbReady();
    const [rows] = await pool.query(
      `SELECT id, code, plan, max_seats, used_seats, duration_days, status, activated_by_user_id
       FROM license_keys WHERE code = ? LIMIT 1`,
      [code]
    );
    if (rows.length === 0) {
      return res.status(404).json({
        ok: false,
        message: locale === 'en' ? 'License key not found.' : '激活码不存在，请检查输入是否有误。',
      });
    }

    const lic = rows[0];
    if (lic.status !== 'active') {
      return res.status(400).json({
        ok: false,
        message: locale === 'en' ? 'This license key has been revoked.' : '该激活码已失效或被撤销。',
      });
    }
    if (
      Number(lic.used_seats) >= Number(lic.max_seats) &&
      Number(lic.activated_by_user_id) !== Number(user.id)
    ) {
      return res.status(400).json({
        ok: false,
        message: locale === 'en' ? 'This license key has already been redeemed.' : '该激活码已被使用。',
      });
    }

    const [upd] = await pool.query(
      `UPDATE license_keys
       SET used_seats = used_seats + 1,
           activated_by_user_id = COALESCE(activated_by_user_id, ?),
           activated_at = COALESCE(activated_at, NOW())
       WHERE id = ? AND status = 'active' AND used_seats < max_seats`,
      [user.id, lic.id]
    );
    if (upd.affectedRows === 0 && Number(lic.activated_by_user_id) !== Number(user.id)) {
      return res.status(400).json({
        ok: false,
        message: locale === 'en' ? 'This license key has already been redeemed.' : '该激活码已被使用。',
      });
    }

    if (lic.duration_days) {
      await pool.query(
        `UPDATE users
         SET plan = ?, plan_expires_at = DATE_ADD(NOW(), INTERVAL ? DAY)
         WHERE id = ?`,
        [lic.plan, Number(lic.duration_days), user.id]
      );
    } else {
      await pool.query(
        `UPDATE users SET plan = ?, plan_expires_at = NULL WHERE id = ?`,
        [lic.plan, user.id]
      );
    }

    const [updatedRows] = await pool.query(
      `SELECT id, email, nickname, plan, plan_expires_at, login_count, created_at
       FROM users WHERE id = ? LIMIT 1`,
      [user.id]
    );
    const u = updatedRows[0];
    return res.json({
      ok: true,
      plan: normalizePlan(u.plan, u.plan_expires_at),
      message:
        locale === 'en'
          ? `Successfully upgraded to Chilun UI ${u.plan.toUpperCase()}!`
          : `已成功激活齿轮组件库 ${u.plan === 'enterprise' ? '企业版' : 'Pro 专业版'}！`,
      user: {
        id: Number(u.id),
        email: u.email,
        nickname: u.nickname || u.email.split('@')[0],
        plan: normalizePlan(u.plan, u.plan_expires_at),
        planExpiresAt: u.plan_expires_at || null,
        loginCount: Number(u.login_count),
        createdAt: u.created_at,
      },
    });
  } catch (err) {
    console.error('[Chilun License] activate error:', err);
    return res.status(500).json({ ok: false, message: '激活失败，请稍后重试。' });
  }
});

app.post('/api/license/verify', async (req, res) => {
  try {
    const code = req.body?.code || req.headers['x-chilun-license'];
    const result = await verifyLicenseCode(code);
    return res.json({
      ok: true,
      valid: result.valid,
      plan: result.plan,
      ...(result.license
        ? {
            maxSeats: Number(result.license.max_seats),
            usedSeats: Number(result.license.used_seats),
          }
        : {}),
    });
  } catch (err) {
    console.error('[Chilun License] verify error:', err);
    return res.status(500).json({ ok: false, valid: false, plan: 'free' });
  }
});

// Lemon Squeezy Webhook: auto-issues a Pro license key into MySQL upon `order_created`
app.post('/api/license/webhook/lemonsqueezy', async (req, res) => {
  try {
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return res.status(501).json({ ok: false, message: 'LEMONSQUEEZY_WEBHOOK_SECRET not configured' });
    }
    const sig = String(req.headers['x-signature'] || '');
    const digest = crypto
      .createHmac('sha256', secret)
      .update(req.rawBody || Buffer.from(JSON.stringify(req.body || {})))
      .digest('hex');
    if (!timingSafeHexEqual(sig, digest)) {
      return res.status(401).json({ ok: false, message: 'Invalid signature' });
    }

    const eventName = req.body?.meta?.event_name;
    if (eventName !== 'order_created') {
      return res.json({ ok: true, ignored: eventName });
    }

    const orderId = String(req.body?.data?.id || '');
    const customerEmail = String(req.body?.data?.attributes?.user_email || '').trim().toLowerCase();
    const variantName = String(req.body?.data?.attributes?.first_order_item?.variant_name || '');
    const plan = /enterprise|team/i.test(variantName) ? 'enterprise' : 'pro';
    const maxSeats = plan === 'enterprise' ? 10 : 1;

    const pool = await ensureDbReady();
    // Idempotent check by orderId
    const [existing] = await pool.query(
      'SELECT code FROM license_keys WHERE external_order_id = ? LIMIT 1',
      [`ls_${orderId}`]
    );
    if (existing.length > 0) {
      return res.json({ ok: true, code: existing[0].code, duplicate: true });
    }

    const code = generateLicenseCode(plan);
    await pool.query(
      `INSERT INTO license_keys (code, plan, max_seats, source, external_order_id, note)
       VALUES (?, ?, ?, 'lemonsqueezy', ?, ?)`,
      [code, plan, maxSeats, `ls_${orderId}`, customerEmail || 'Lemon Squeezy order']
    );

    // If customer email already exists in users, upgrade immediately
    if (customerEmail) {
      await pool.query(
        'UPDATE users SET plan = ?, plan_expires_at = NULL WHERE email = ?',
        [plan, customerEmail]
      );
    }

    return res.json({ ok: true, code, plan });
  } catch (err) {
    console.error('[Chilun Webhook] Lemon Squeezy error:', err);
    return res.status(500).json({ ok: false });
  }
});

// ---------------------------------------------------------------------------
// Afdian (爱发电) Webhook: auto-verify order -> issue license key -> auto-upgrade
// user email -> send confirmation & license key email (must return { ec: 200, em: "" })
// ---------------------------------------------------------------------------
async function verifyAfdianOrderViaApi(outTradeNo) {
  const userId = process.env.AFDIAN_USER_ID?.trim();
  const token = process.env.AFDIAN_API_TOKEN?.trim();
  if (!userId || !token) return { checked: false, valid: true };

  const paramsJson = JSON.stringify({ out_trade_no: outTradeNo });
  const ts = Math.floor(Date.now() / 1000);
  const sign = crypto
    .createHash('md5')
    .update(`${token}params${paramsJson}ts${ts}user_id${userId}`)
    .digest('hex');

  const res = await fetch('https://ifdian.net/api/open/query-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, params: paramsJson, ts, sign }),
  });
  const data = await res.json().catch(() => ({}));
  if (Number(data?.ec) !== 200) {
    return { checked: true, valid: false, reason: data?.em || 'query-order failed' };
  }
  const list = data?.data?.list || [];
  const matched = list.find((o) => String(o.out_trade_no) === String(outTradeNo));
  if (!matched || Number(matched.status) !== 2) {
    return { checked: true, valid: false, reason: 'order not found or unpaid' };
  }
  return { checked: true, valid: true, order: matched };
}

app.post('/api/license/webhook/afdian', async (req, res) => {
  try {
    const secret = process.env.AFDIAN_WEBHOOK_SECRET?.trim();
    if (secret) {
      const provided = String(req.query?.token || req.headers['x-afdian-secret'] || '').trim();
      const hashA = crypto.createHash('sha256').update(provided).digest();
      const hashB = crypto.createHash('sha256').update(secret).digest();
      if (!crypto.timingSafeEqual(hashA, hashB)) {
        return res.status(401).json({ ec: 401, em: 'Invalid webhook token' });
      }
    }

    const payload = req.body || {};
    const eventType = payload?.data?.type;
    const rawOrder = payload?.data?.order;

    // Afdian dashboard connectivity test / non-order event / official sample order
    if (
      eventType !== 'order' ||
      !rawOrder?.out_trade_no ||
      String(rawOrder.out_trade_no) === '202106232138371083454010626'
    ) {
      return res.json({ ec: 200, em: '' });
    }

    const outTradeNo = String(rawOrder.out_trade_no).trim().slice(0, 100);
    if (Number(rawOrder.status) !== 2) {
      return res.json({ ec: 200, em: '' });
    }

    // Optional active reverse verification against Afdian OpenAPI when AFDIAN_USER_ID & AFDIAN_API_TOKEN are set
    let order = rawOrder;
    try {
      const check = await verifyAfdianOrderViaApi(outTradeNo);
      if (check.checked && !check.valid) {
        console.warn(`[Chilun Webhook][Afdian] Rejected unverified order ${outTradeNo}: ${check.reason}`);
        return res.status(403).json({ ec: 403, em: 'Order verification failed' });
      }
      if (check.order) order = check.order;
    } catch (apiErr) {
      console.warn('[Chilun Webhook][Afdian] OpenAPI verify network error, continuing with secret-protected payload:', apiErr?.message);
    }

    const totalAmount = Number(order.total_amount ?? order.show_amount ?? 0);
    const months = Math.max(1, parseInt(order.month, 10) || 1);
    const planId = String(order.plan_id || '').trim();

    const enterpriseMin = Number(process.env.AFDIAN_ENTERPRISE_MIN_YUAN || 260);
    const lifetimeMin = Number(process.env.AFDIAN_LIFETIME_MIN_YUAN || 90);
    const monthlyMin = Number(process.env.AFDIAN_MONTHLY_MIN_YUAN || 15);
    const lifetimePlanId = (process.env.AFDIAN_LIFETIME_PLAN_ID || '').trim();

    if (!Number.isFinite(totalAmount) || totalAmount < monthlyMin) {
      // Pure small tip below Pro tier threshold — acknowledge cleanly
      return res.json({ ec: 200, em: '' });
    }

    let plan = 'pro';
    let maxSeats = 1;
    let durationDays = 30 * months;

    if (totalAmount >= enterpriseMin) {
      plan = 'enterprise';
      maxSeats = 10;
      durationDays = null;
    } else if ((lifetimePlanId && planId === lifetimePlanId) || totalAmount >= lifetimeMin) {
      plan = 'pro';
      maxSeats = 1;
      durationDays = null; // Lifetime Pro
    }

    const pool = await ensureDbReady();
    const externalOrderId = `afdian_${outTradeNo}`;

    // Strict idempotency check: Afdian may retry webhooks on slow responses
    const [existing] = await pool.query(
      'SELECT code FROM license_keys WHERE external_order_id = ? LIMIT 1',
      [externalOrderId]
    );
    if (existing.length > 0) {
      return res.json({ ec: 200, em: '' });
    }

    // Extract buyer login email from Afdian custom remark / custom_order_id
    const remarkText = `${order.remark || ''} ${order.custom_order_id || ''}`;
    const emailMatch = remarkText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const buyerEmail = emailMatch ? emailMatch[0].toLowerCase() : '';

    const code = generateLicenseCode(plan);
    const note = buyerEmail
      ? `${buyerEmail} (¥${totalAmount.toFixed(0)}/${durationDays ? `${durationDays}d` : '永久'})`
      : `afdian:${String(order.user_id || '').slice(0, 24)} (¥${totalAmount.toFixed(0)}/${durationDays ? `${durationDays}d` : '永久'})`;

    const [insKey] = await pool.query(
      `INSERT INTO license_keys (code, plan, max_seats, duration_days, source, external_order_id, note)
       VALUES (?, ?, ?, ?, 'afdian', ?, ?)`,
      [code, plan, maxSeats, durationDays, externalOrderId, note.slice(0, 250)]
    );

    let finalExpiresAt = null;
    if (buyerEmail) {
      const defaultNick = buyerEmail.split('@')[0].slice(0, 60);
      const [uRows] = await pool.query(
        'SELECT id, plan, plan_expires_at FROM users WHERE email = ? LIMIT 1',
        [buyerEmail]
      );

      let userId;
      if (uRows.length > 0) {
        const cur = uRows[0];
        userId = cur.id;
        const alreadyLifetime = cur.plan !== 'free' && !cur.plan_expires_at;
        let nextPlan = plan;
        if (cur.plan === 'enterprise' && plan === 'pro') nextPlan = 'enterprise';

        if (alreadyLifetime || durationDays === null) {
          finalExpiresAt = null;
        } else {
          const baseMs =
            cur.plan !== 'free' && cur.plan_expires_at && new Date(cur.plan_expires_at).getTime() > Date.now()
              ? new Date(cur.plan_expires_at).getTime()
              : Date.now();
          finalExpiresAt = new Date(baseMs + durationDays * 24 * 60 * 60 * 1000);
        }

        await pool.query(
          `UPDATE users SET plan = ?, plan_expires_at = ?, status = 'active' WHERE id = ?`,
          [nextPlan, finalExpiresAt, userId]
        );
      } else {
        finalExpiresAt =
          durationDays === null
            ? null
            : new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
        const [insUser] = await pool.query(
          `INSERT INTO users (email, nickname, status, plan, plan_expires_at)
           VALUES (?, ?, 'active', ?, ?)`,
          [buyerEmail, defaultNick, plan, finalExpiresAt]
        );
        userId = insUser.insertId;
      }

      // Bind key to buyer account (prevents another web user stealing it while still valid for buyer's CLI/MCP)
      await pool.query(
        `UPDATE license_keys
         SET used_seats = 1, activated_by_user_id = ?, activated_at = NOW()
         WHERE id = ?`,
        [userId, insKey.insertId]
      );

      // Deliver branded confirmation + license key email via 163 SMTP
      try {
        await sendProActivationEmail({
          to: buyerEmail,
          code,
          plan,
          durationDays,
          expiresAt: finalExpiresAt,
          amountYuan: totalAmount,
          outTradeNo,
        });
      } catch (mailErr) {
        console.error(`[Chilun Webhook][Afdian] Email delivery failed for ${buyerEmail} (account already upgraded):`, mailErr?.message);
      }
    }

    console.log(
      `[Chilun Webhook][Afdian] Processed order ${outTradeNo}: ¥${totalAmount} -> ${plan} (${durationDays ? `${durationDays}d` : 'lifetime'}), email=${buyerEmail || '(none)'}, key=${code}`
    );
    return res.json({ ec: 200, em: '' });
  } catch (err) {
    console.error('[Chilun Webhook][Afdian] Error:', err);
    return res.status(500).json({ ec: 500, em: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// Creem Global Checkout Session + Automated Webhook (USD: Visa / Apple Pay / Google Pay)
// ---------------------------------------------------------------------------
app.post('/api/license/checkout/creem', async (req, res) => {
  const tier = req.body?.tier === 'monthly' ? 'monthly' : 'lifetime';
  const monthlyProdId =
    process.env.CREEM_MONTHLY_PRODUCT_ID?.trim() || DEFAULT_CREEM_MONTHLY_PRODUCT_ID;
  const lifetimeProdId =
    process.env.CREEM_LIFETIME_PRODUCT_ID?.trim() || DEFAULT_CREEM_LIFETIME_PRODUCT_ID;
  const productId = tier === 'monthly' ? monthlyProdId : lifetimeProdId;
  const fallbackUrl =
    tier === 'monthly'
      ? process.env.CREEM_MONTHLY_URL?.trim() || `https://www.creem.io/product/${monthlyProdId}`
      : process.env.CREEM_LIFETIME_URL?.trim() || `https://www.creem.io/product/${lifetimeProdId}`;

  const apiKey = process.env.CREEM_API_KEY?.trim();
  if (!apiKey) {
    return res.json({ ok: true, checkoutUrl: fallbackUrl, mode: 'direct' });
  }

  try {
    let user = null;
    try {
      user = await resolveSessionUser(req);
    } catch {
      // allow unauthenticated checkout
    }

    const payload = {
      product_id: productId,
      success_url: 'https://ui.chilunlab.com',
      metadata: {
        plan_tier: tier,
        ...(user?.email ? { chilun_email: user.email } : {}),
      },
      ...(user?.email ? { customer: { email: user.email } } : {}),
    };

    const apiBase = apiKey.startsWith('creem_test_')
      ? 'https://test-api.creem.io'
      : 'https://api.creem.io';

    const apiRes = await fetch(`${apiBase}/v1/checkouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify(payload),
    });

    const data = await apiRes.json().catch(() => ({}));
    if (apiRes.ok && data?.checkout_url) {
      return res.json({ ok: true, checkoutUrl: data.checkout_url, mode: 'session' });
    }
    console.warn('[Chilun Creem] checkout session fallback:', apiRes.status, data?.message || '');
    return res.json({ ok: true, checkoutUrl: fallbackUrl, mode: 'fallback' });
  } catch (err) {
    console.warn('[Chilun Creem] checkout session error, using direct link:', err?.message);
    return res.json({ ok: true, checkoutUrl: fallbackUrl, mode: 'fallback' });
  }
});

app.post('/api/license/webhook/creem', async (req, res) => {
  try {
    const secret = process.env.CREEM_WEBHOOK_SECRET?.trim();
    if (!secret) {
      return res.status(501).json({ ok: false, message: 'CREEM_WEBHOOK_SECRET not configured' });
    }

    const sig = String(req.headers['creem-signature'] || '').trim().toLowerCase();
    const rawBuf = req.rawBody || Buffer.from(JSON.stringify(req.body || {}));
    const expectedDigest = crypto
      .createHmac('sha256', secret)
      .update(rawBuf)
      .digest('hex')
      .toLowerCase();

    if (!timingSafeHexEqual(sig, expectedDigest)) {
      console.warn('[Chilun Webhook][Creem] Invalid creem-signature header');
      return res.status(401).json({ ok: false, message: 'Invalid signature' });
    }

    const body = req.body || {};
    const eventId = String(body.id || '').trim();
    const eventType = String(body.eventType || body.event_type || '').trim();
    const obj = body.object || {};

    // Only provision Pro access on confirmed paid events; acknowledge lifecycle events with 200 OK
    if (eventType !== 'checkout.completed' && eventType !== 'subscription.paid') {
      return res.json({ ok: true, ignored: eventType || 'unknown' });
    }

    const productObj = typeof obj.product === 'object' && obj.product ? obj.product : {};
    const productId = String(productObj.id || obj.product_id || '').trim();
    const productName = String(productObj.name || '').trim();
    const billingType = String(productObj.billing_type || '').trim().toLowerCase();

    const customerObj = typeof obj.customer === 'object' && obj.customer ? obj.customer : {};
    const orderObj = typeof obj.order === 'object' && obj.order ? obj.order : {};
    const metadataObj = typeof obj.metadata === 'object' && obj.metadata ? obj.metadata : {};

    const rawMetaEmail = String(metadataObj.chilun_email || '').trim().toLowerCase();
    const rawCustEmail = String(customerObj.email || obj.email || '').trim().toLowerCase();
    const buyerEmail = EMAIL_RE.test(rawMetaEmail)
      ? rawMetaEmail
      : EMAIL_RE.test(rawCustEmail)
        ? rawCustEmail
        : '';

    const mode = String(obj.mode || orderObj.mode || productObj.mode || '').toLowerCase();
    const isTestEvent =
      mode === 'test' ||
      eventId.startsWith('evt_test') ||
      String(obj.id || '').startsWith('test_') ||
      !buyerEmail ||
      buyerEmail.endsWith('@example.com') ||
      buyerEmail === 'test@creem.io';

    if (isTestEvent) {
      console.log(
        `[Chilun Webhook][Creem] Verified test/synthetic event (${eventType}, id=${eventId}, email=${buyerEmail || 'none'})`
      );
      return res.json({ ok: true, verified: true, testEvent: true });
    }

    const amountCents = Number(orderObj.amount ?? productObj.price ?? 0);
    const amountUsd = Number.isFinite(amountCents) ? amountCents / 100 : 0;
    const currency = String(orderObj.currency || productObj.currency || 'USD').toUpperCase();

    const lifetimeProdId =
      process.env.CREEM_LIFETIME_PRODUCT_ID?.trim() || DEFAULT_CREEM_LIFETIME_PRODUCT_ID;
    const monthlyProdId =
      process.env.CREEM_MONTHLY_PRODUCT_ID?.trim() || DEFAULT_CREEM_MONTHLY_PRODUCT_ID;

    let plan = 'pro';
    let maxSeats = 1;
    let durationDays = 30;

    if (/enterprise|team/i.test(productName) || amountUsd >= 79) {
      plan = 'enterprise';
      maxSeats = 10;
      durationDays = null;
    } else if (
      (lifetimeProdId && productId === lifetimeProdId) ||
      billingType === 'onetime' ||
      /lifetime|permanent/i.test(productName) ||
      (productId !== monthlyProdId && amountUsd >= 25)
    ) {
      plan = 'pro';
      maxSeats = 1;
      durationDays = null; // Lifetime Pro
    } else {
      plan = 'pro';
      maxSeats = 1;
      durationDays = 30; // Monthly Pro
    }

    const txRef = String(
      orderObj.id || obj.last_transaction_id || obj.id || eventId || crypto.randomUUID()
    )
      .trim()
      .slice(0, 100);
    const externalOrderId = `creem_${txRef}`;

    const pool = await ensureDbReady();

    // 1) Strict order-level idempotency check
    const [existing] = await pool.query(
      'SELECT code FROM license_keys WHERE external_order_id = ? LIMIT 1',
      [externalOrderId]
    );
    if (existing.length > 0) {
      return res.json({ ok: true, code: existing[0].code, duplicate: true });
    }

    // 2) Deduplicate initial subscription checkout (Creem emits checkout.completed + subscription.paid seconds apart)
    if (eventType === 'subscription.paid') {
      const [recentSub] = await pool.query(
        `SELECT code FROM license_keys
         WHERE source = 'creem'
           AND note LIKE ?
           AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)
         ORDER BY id DESC LIMIT 1`,
        [`${buyerEmail} %`]
      );
      if (recentSub.length > 0) {
        return res.json({ ok: true, code: recentSub[0].code, deduplicated: true });
      }
    }

    const code = generateLicenseCode(plan);
    const amountLabel = `$${amountUsd.toFixed(2)} ${currency}`;
    const note = `${buyerEmail} (${amountLabel}/${durationDays ? `${durationDays}d` : 'lifetime'})`;

    const [insKey] = await pool.query(
      `INSERT INTO license_keys (code, plan, max_seats, duration_days, source, external_order_id, note)
       VALUES (?, ?, ?, ?, 'creem', ?, ?)`,
      [code, plan, maxSeats, durationDays, externalOrderId, note.slice(0, 250)]
    );

    // Upsert user & extend/upgrade Pro plan immediately
    const defaultNick = buyerEmail.split('@')[0].slice(0, 60);
    const [uRows] = await pool.query(
      'SELECT id, plan, plan_expires_at FROM users WHERE email = ? LIMIT 1',
      [buyerEmail]
    );

    let userId;
    let finalExpiresAt = null;
    if (uRows.length > 0) {
      const cur = uRows[0];
      userId = cur.id;
      const alreadyLifetime = cur.plan !== 'free' && !cur.plan_expires_at;
      let nextPlan = plan;
      if (cur.plan === 'enterprise' && plan === 'pro') nextPlan = 'enterprise';

      if (alreadyLifetime || durationDays === null) {
        finalExpiresAt = null;
      } else {
        const baseMs =
          cur.plan !== 'free' && cur.plan_expires_at && new Date(cur.plan_expires_at).getTime() > Date.now()
            ? new Date(cur.plan_expires_at).getTime()
            : Date.now();
        finalExpiresAt = new Date(baseMs + durationDays * 24 * 60 * 60 * 1000);
      }

      await pool.query(
        `UPDATE users SET plan = ?, plan_expires_at = ?, status = 'active' WHERE id = ?`,
        [nextPlan, finalExpiresAt, userId]
      );
    } else {
      finalExpiresAt =
        durationDays === null ? null : new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
      const [insUser] = await pool.query(
        `INSERT INTO users (email, nickname, status, plan, plan_expires_at)
         VALUES (?, ?, 'active', ?, ?)`,
        [buyerEmail, defaultNick, plan, finalExpiresAt]
      );
      userId = insUser.insertId;
    }

    await pool.query(
      `UPDATE license_keys
       SET used_seats = 1, activated_by_user_id = ?, activated_at = NOW()
       WHERE id = ?`,
      [userId, insKey.insertId]
    );

    try {
      await sendProActivationEmail({
        to: buyerEmail,
        code,
        plan,
        durationDays,
        expiresAt: finalExpiresAt,
        amountDisplay: amountLabel,
        outTradeNo: txRef,
        provider: 'creem',
        locale: 'en',
      });
    } catch (mailErr) {
      console.error(
        `[Chilun Webhook][Creem] Email delivery failed for ${buyerEmail} (account already upgraded):`,
        mailErr?.message
      );
    }

    console.log(
      `[Chilun Webhook][Creem] Processed ${eventType} (${txRef}): ${amountLabel} -> ${plan} (${durationDays ? `${durationDays}d` : 'lifetime'}), email=${buyerEmail}, key=${code}`
    );
    return res.json({ ok: true, code, plan, durationDays });
  } catch (err) {
    console.error('[Chilun Webhook][Creem] Error:', err);
    return res.status(500).json({ ok: false, message: 'Internal server error' });
  }
});

// ---------------------------------------------------------------------------
// First-Party Lightweight Usage & DAU Analytics (Zero external SaaS)
// ---------------------------------------------------------------------------
const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|bingpreview|lighthouse|headlesschrome|puppeteer|playwright|curl\/|wget\/|python-requests|go-http-client|uptime/i;

function detectDevice(ua = '') {
  if (/mobile|android|iphone|ipad|ipod|harmonyos|micromessenger/i.test(ua)) return 'mobile';
  return 'desktop';
}

function hashIpShort(ip = '') {
  return crypto
    .createHash('sha256')
    .update(`${AUTH_SECRET}:ip:${ip}`)
    .digest('hex')
    .slice(0, 16);
}

function recordAnalyticsAsync({
  req,
  eventType = 'pageview',
  visitorId = '',
  userId = null,
  section = null,
  targetId = null,
  referrerHost = 'direct',
  locale = null,
  device = null,
}) {
  const ip = getClientIp(req);
  const ua = String(req.headers['user-agent'] || '');
  const ipHash = hashIpShort(ip);
  const vid = (String(visitorId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `ip_${ipHash}`);
  const dev = device || detectDevice(ua);
  const ref = String(referrerHost || 'direct').toLowerCase().replace(/[^a-z0-9.-]/g, '').slice(0, 120) || 'direct';
  const sec = section ? String(section).replace(/[^a-z0-9_-]/gi, '').slice(0, 32) : null;
  const tgt = targetId ? String(targetId).replace(/[^a-z0-9_.:-]/gi, '').slice(0, 100) : null;
  const loc = locale === 'en' ? 'en' : locale === 'zh' ? 'zh' : null;

  ensureDbReady()
    .then(async (pool) => {
      let uid = userId;
      if (uid === null) {
        const rawToken = extractSessionToken(req);
        if (rawToken) {
          const [uRows] = await pool.query(
            `SELECT user_id FROM user_sessions
             WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > NOW()
             LIMIT 1`,
            [hashToken(rawToken)]
          );
          if (uRows.length > 0) uid = Number(uRows[0].user_id);
        }
      }
      await pool.query(
        `INSERT INTO analytics_events
         (event_type, visitor_id, user_id, section, target_id, referrer_host, locale, device, ip_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [eventType, vid, uid, sec, tgt, ref, loc, dev, ipHash]
      );
    })
    .catch(() => {
      // analytics must never affect main traffic
    });
}

app.post('/api/analytics/event', (req, res) => {
  const ua = String(req.headers['user-agent'] || '');
  if (BOT_UA_RE.test(ua)) {
    return res.status(204).end();
  }
  const allowed = ['pageview', 'effect_view', 'prompt_copy'];
  const eventType = allowed.includes(req.body?.eventType) ? req.body.eventType : 'pageview';
  recordAnalyticsAsync({
    req,
    eventType,
    visitorId: req.body?.visitorId,
    section: req.body?.section || 'components',
    targetId: req.body?.targetId || null,
    referrerHost: req.body?.referrerHost || 'direct',
    locale: req.body?.locale || 'zh',
  });
  return res.status(204).end();
});

// ---------------------------------------------------------------------------
// Public Registry API for `npx chilun-ui` CLI & MCP Server
// ---------------------------------------------------------------------------
const DATA_DIR = path.resolve(__dirname, '../src/data');
let catalogCache = null;

function loadCatalogData() {
  if (!catalogCache) {
    catalogCache = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'catalog.json'), 'utf8'));
  }
  return catalogCache;
}

app.get('/api/registry/index', (req, res) => {
  try {
    const ua = String(req.headers['user-agent'] || '').toLowerCase();
    const isMcp = ua.includes('mcp') || String(req.headers['x-chilun-client'] || '') === 'mcp';
    recordAnalyticsAsync({
      req,
      eventType: isMcp ? 'mcp_fetch' : 'cli_fetch',
      section: 'registry',
      targetId: 'index',
      referrerHost: isMcp ? 'mcp' : 'cli',
      device: isMcp ? 'mcp' : 'cli',
    });
    const catalog = loadCatalogData();
    const items = catalog.components.map((c) => ({
      id: c.id,
      title: c.title,
      zhTitle: c.zhTitle,
      zhDesc: c.zhDesc,
      enDesc: c.demos?.[0]?.description || '',
      category: c.category,
      tier: getComponentTier(c.id),
      dependencies: c.dependencies || [],
      hasCss: Boolean(c.hasCss),
    }));
    res.json({
      ok: true,
      brand: 'Chilun UI',
      total: items.length,
      freeCount: items.filter((i) => i.tier === 'free').length,
      proCount: items.filter((i) => i.tier === 'pro').length,
      categories: catalog.categories,
      items,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err?.message });
  }
});

app.get('/api/registry/item/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '').replace(/[^a-z0-9-]/gi, '');
    const ua = String(req.headers['user-agent'] || '').toLowerCase();
    const isMcp = ua.includes('mcp') || String(req.headers['x-chilun-client'] || '') === 'mcp';
    recordAnalyticsAsync({
      req,
      eventType: isMcp ? 'mcp_fetch' : 'cli_fetch',
      section: 'registry',
      targetId: id,
      referrerHost: isMcp ? 'mcp' : 'cli',
      device: isMcp ? 'mcp' : 'cli',
    });
    const catalog = loadCatalogData();
    const meta = catalog.components.find((c) => c.id === id);
    if (!meta) {
      return res.status(404).json({ ok: false, message: `Component "${id}" not found.` });
    }

    const tier = getComponentTier(id);
    let unlocked = tier === 'free';
    let activePlan = 'free';

    if (!unlocked) {
      const licHeader = req.headers['x-chilun-license'];
      if (licHeader) {
        const v = await verifyLicenseCode(licHeader);
        if (v.valid) {
          unlocked = true;
          activePlan = v.plan;
        }
      }
      if (!unlocked) {
        try {
          const u = await resolveSessionUser(req);
          if (u && normalizePlan(u.plan, u.plan_expires_at) !== 'free') {
            unlocked = true;
            activePlan = normalizePlan(u.plan, u.plan_expires_at);
          }
        } catch {
          // ignore
        }
      }
    }

    const bundlePath = path.join(DATA_DIR, 'code', `${id}.json`);
    const bundle = fs.existsSync(bundlePath) ? JSON.parse(fs.readFileSync(bundlePath, 'utf8')) : null;

    if (!unlocked) {
      const previewPromptZh = (meta.promptFull || '').split('\n').slice(0, 3).join('\n');
      const previewPromptEn = (meta.promptEn || '').split('\n').slice(0, 3).join('\n');
      return res.status(402).json({
        ok: false,
        locked: true,
        tier: 'pro',
        id: meta.id,
        title: meta.title,
        zhTitle: meta.zhTitle,
        zhDesc: meta.zhDesc,
        enDesc: meta.demos?.[0]?.description || '',
        previewPromptZh,
        previewPromptEn,
        message:
          'This is a Chilun UI Pro component. Activate a Pro license key via `npx chilun-ui activate <KEY>` or set `CHILUN_LICENSE_KEY`.',
      });
    }

    return res.json({
      ok: true,
      tier,
      plan: activePlan,
      id: meta.id,
      title: meta.title,
      zhTitle: meta.zhTitle,
      zhDesc: meta.zhDesc,
      enDesc: meta.demos?.[0]?.description || '',
      category: meta.category,
      dependencies: meta.dependencies || [],
      files: bundle?.files || [],
      demos: bundle?.demos || {},
      cssSnippet: bundle?.cssSnippet || '',
      prompts: bundle?.prompts || {
        full: meta.promptFull,
        quick: meta.promptQuick,
        en: meta.promptEn || meta.promptFull,
      },
    });
  } catch (err) {
    console.error('[Chilun Registry] item error:', err);
    return res.status(500).json({ ok: false, message: 'Failed to load registry item.' });
  }
});

app.get('/api/sponsors', async (_req, res) => {
  try {
    const pool = await ensureDbReady();
    const [summaryRows] = await pool.query(
      `SELECT COUNT(*) AS total_count, COALESCE(SUM(amount_yuan), 0) AS total_amount
       FROM sponsors
       WHERE status = 'confirmed'`
    );
    const [rows] = await pool.query(
      `SELECT id, nickname, channel, amount_yuan, message, website, created_at
       FROM sponsors
       WHERE status = 'confirmed'
       ORDER BY id DESC
       LIMIT 50`
    );
    return res.json({
      ok: true,
      totalCount: Number(summaryRows[0]?.total_count || 0),
      totalAmount: Number(summaryRows[0]?.total_amount || 0),
      items: rows.map((r) => ({
        id: Number(r.id),
        nickname: r.nickname,
        channel: r.channel,
        amountYuan: Number(r.amount_yuan),
        message: r.message || '',
        website: r.website || '',
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    console.error('[Chilun Sponsor] list error:', err);
    return res.status(503).json({ ok: false, totalCount: 0, totalAmount: 0, items: [] });
  }
});

app.post('/api/sponsors', async (req, res) => {
  try {
    const locale = req.body?.locale === 'en' ? 'en' : 'zh';
    const nickname = String(req.body?.nickname || '').trim().slice(0, 40);
    const channelRaw = String(req.body?.channel || 'wechat').trim().toLowerCase();
    const channel = ['wechat', 'alipay', 'afdian', 'other'].includes(channelRaw)
      ? channelRaw
      : 'wechat';
    const amount = Number(req.body?.amountYuan);
    const message = String(req.body?.message || '').trim().slice(0, 200);
    const websiteRaw = String(req.body?.website || '').trim().slice(0, 200);
    const website = /^https?:\/\/[^\s]+$/i.test(websiteRaw) ? websiteRaw : '';

    if (!nickname) {
      return res.status(400).json({
        ok: false,
        message: locale === 'en' ? 'Please enter your display name.' : '请填写您的昵称或称呼。',
      });
    }
    if (!Number.isFinite(amount) || amount < 1 || amount > 99999) {
      return res.status(400).json({
        ok: false,
        message:
          locale === 'en'
            ? 'Please enter a valid amount between 1 and 99,999.'
            : '请输入 1 ~ 99,999 元之间的有效金额。',
      });
    }

    const pool = await ensureDbReady();
    const ip = getClientIp(req);

    // Rate-limit: max 5 sponsor notes per hour per IP
    const [rateRows] = await pool.query(
      `SELECT COUNT(*) AS cnt
       FROM sponsors
       WHERE ip_address = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
      [ip]
    );
    if (Number(rateRows[0]?.cnt || 0) >= 5) {
      return res.status(429).json({
        ok: false,
        message:
          locale === 'en'
            ? 'Too many submissions in a short time. Thank you for your support!'
            : '提交过于频繁，请稍后再试，非常感谢您的支持！',
      });
    }

    // Attach current authenticated user if logged in
    let userId = null;
    let email = null;
    const rawToken = extractSessionToken(req);
    if (rawToken) {
      const [uRows] = await pool.query(
        `SELECT u.id, u.email
         FROM user_sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.revoked_at IS NULL AND s.expires_at > NOW()
         LIMIT 1`,
        [hashToken(rawToken)]
      );
      if (uRows.length > 0) {
        userId = uRows[0].id;
        email = uRows[0].email;
      }
    }

    const initialStatus = process.env.SPONSOR_AUTO_APPROVE === 'false' ? 'pending' : 'confirmed';
    const [ins] = await pool.query(
      `INSERT INTO sponsors (user_id, nickname, email, channel, amount_yuan, message, website, status, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, nickname, email, channel, amount.toFixed(2), message || null, website || null, initialStatus, ip]
    );

    return res.json({
      ok: true,
      status: initialStatus,
      item: {
        id: Number(ins.insertId),
        nickname,
        channel,
        amountYuan: Number(amount.toFixed(2)),
        message,
        website,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    console.error('[Chilun Sponsor] create error:', err);
    return res.status(500).json({ ok: false, message: '提交失败，请稍后重试。' });
  }
});

// Optional static serving when running production bundle directly (Express 5 safe)
const distDir = path.resolve(__dirname, '../dist');
if (process.env.SERVE_STATIC === 'true' && fs.existsSync(distDir)) {
  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), {
      maxAge: '30d',
      immutable: true,
    })
  );
  app.use(
    express.static(distDir, {
      maxAge: '1h',
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        }
      },
    })
  );
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  app.listen(PORT, HOST, () => {
    console.log(`[Chilun Auth] API server listening on http://${HOST}:${PORT}`);
    console.log(
      `[Chilun Auth] Email mode: ${isSmtpConfigured() ? `SMTP (${process.env.SMTP_HOST})` : 'DEV FALLBACK (configure SMTP_* in .env for real email delivery)'}`
    );
  });

  try {
    await ensureDbReady();
    console.log(
      `[Chilun Auth] Connected to MySQL (${process.env.MYSQL_HOST}:${process.env.MYSQL_PORT}/${process.env.MYSQL_DATABASE}) & tables verified.`
    );
  } catch (err) {
    console.warn(
      `[Chilun Auth] MySQL (${process.env.MYSQL_HOST}:${process.env.MYSQL_PORT}) not ready yet (${err?.code || err?.message}). Will auto-connect and initialize tables once reachable.`
    );
  }
}

start();
