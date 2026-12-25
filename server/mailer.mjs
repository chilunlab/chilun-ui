import nodemailer from 'nodemailer';

let cachedTransporter = null;

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim(),
    },
  });
  return cachedTransporter;
}

export async function sendVerificationEmail({ to, code, locale = 'zh' }) {
  const isEn = locale === 'en';
  const subject = isEn
    ? `[Chilun UI] Your Sign-In Code: ${code}`
    : `【齿轮组件库】您的登录验证码：${code}`;

  const html = isEn
    ? `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:460px;margin:0 auto;padding:32px 24px;color:#09090b;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;">
        <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;margin-bottom:18px;">Chilun UI · Zhengzhou Chilun Tech</div>
        <p style="font-size:14px;color:#52525b;line-height:1.6;margin:0 0 18px;">Use the verification code below to sign in and unlock full AI prompts across the library:</p>
        <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;padding:16px 20px;background:#f4f4f5;border-radius:10px;color:#09090b;margin-bottom:18px;">${code}</div>
        <p style="font-size:12px;color:#71717a;line-height:1.6;margin:0;">This code expires in 5 minutes. If you did not request it, you can safely ignore this email.</p>
      </div>`
    : `<div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;max-width:460px;margin:0 auto;padding:32px 24px;color:#09090b;background:#ffffff;border:1px solid #e4e4e7;border-radius:12px;">
        <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;margin-bottom:18px;">齿轮组件库 · 齿轮科技</div>
        <p style="font-size:14px;color:#52525b;line-height:1.6;margin:0 0 18px;">您正在登录齿轮组件库以解锁完整工程提示词，本次邮箱验证码为：</p>
        <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;padding:16px 20px;background:#f4f4f5;border-radius:10px;color:#09090b;margin-bottom:18px;">${code}</div>
        <p style="font-size:12px;color:#71717a;line-height:1.6;margin:0;">验证码 5 分钟内有效，请勿向他人泄露。如非本人操作，请忽略此邮件。</p>
      </div>`;

  const text = isEn
    ? `Chilun UI sign-in verification code: ${code} (valid for 5 minutes).`
    : `【齿轮组件库】您的登录验证码为 ${code}，5 分钟内有效，请勿向他人泄露。`;

  if (isSmtpConfigured()) {
    const transporter = getTransporter();
    const address = process.env.SMTP_USER.trim();
    const from = {
      name: isEn ? 'Chilun UI' : '齿轮组件库',
      address,
    };
    await transporter.sendMail({ from, to, subject, text, html });
    return { deliveryMode: 'smtp' };
  }

  // Dev / unconfigured SMTP fallback so full MySQL + login flow works immediately
  console.log(`\n[Chilun Auth][DEV OTP] Email: ${to} | Code: ${code} (valid 5m)\n`);
  return { deliveryMode: 'dev', devCode: code };
}

export async function sendProActivationEmail({
  to,
  code,
  plan = 'pro',
  durationDays = null,
  expiresAt = null,
  amountYuan = 0,
  amountDisplay = '',
  outTradeNo = '',
  provider = 'afdian',
  locale = 'zh',
}) {
  const isEn = locale === 'en';
  const expDateStr = expiresAt ? new Date(expiresAt).toISOString().slice(0, 10) : '';
  const paidText =
    amountDisplay || (isEn ? `$${Number(amountYuan || 0).toFixed(2)} USD` : `¥${Number(amountYuan || 0).toFixed(2)}`);

  const planTitle = isEn
    ? plan === 'enterprise'
      ? 'Enterprise Plan'
      : 'Pro Plan'
    : plan === 'enterprise'
      ? 'Enterprise 企业版'
      : 'Pro 专业版';

  const periodLabel = isEn
    ? durationDays
      ? `${durationDays} Days (Valid until ${expDateStr || '30 days'})`
      : 'Lifetime Access'
    : durationDays
      ? `${durationDays} 天（到期时间：${expDateStr}）`
      : '永久有效（买断制）';

  const providerLabel =
    provider === 'creem'
      ? isEn
        ? 'Creem'
        : 'Creem 海外支付'
      : isEn
        ? 'Afdian'
        : '爱发电';

  const subject = isEn
    ? `[Chilun UI] Your ${planTitle} is Active (License Key Inside)`
    : `【齿轮组件库】您的 ${planTitle} 已自动开通（附专属激活码）`;

  const html = isEn
    ? `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#09090b;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;">
    <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;margin-bottom:16px;">⚙️ Chilun UI · Official Pro License</div>
    <p style="font-size:14px;color:#27272a;line-height:1.7;margin:0 0 14px;">
      Thank you for supporting Chilun UI! Your <strong>${planTitle} (${periodLabel})</strong> has been automatically activated via ${providerLabel}. Simply sign in at <a href="https://ui.chilunlab.com" style="color:#09090b;font-weight:600;">https://ui.chilunlab.com</a> with <strong>${to}</strong> to unlock all Pro components and full AI engineering prompts.
    </p>
    <div style="padding:14px 16px;background:#f4f4f5;border-radius:10px;margin:16px 0;">
      <div style="font-size:11px;color:#71717a;margin-bottom:6px;">Your personal license key (for CLI & Cursor / Claude / Antigravity MCP):</div>
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;letter-spacing:1px;color:#09090b;">${code}</div>
    </div>
    <div style="font-size:12px;color:#52525b;line-height:1.8;margin:0 0 16px;">
      • <strong>Order ID</strong>: ${outTradeNo || '-'} (${paidText})<br/>
      • <strong>CLI Activation</strong>: <code style="background:#f4f4f5;padding:2px 6px;border-radius:4px;">npx chilun-ui activate ${code}</code><br/>
      • <strong>MCP Env Var</strong>: <code style="background:#f4f4f5;padding:2px 6px;border-radius:4px;">CHILUN_LICENSE_KEY=${code}</code>
    </div>
    <p style="font-size:12px;color:#71717a;line-height:1.6;margin:0;">
      Need any help with installation or billing? Reply directly to this email or contact chilunlab@163.com.
    </p>
  </div>`
    : `<div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;color:#09090b;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;">
    <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;margin-bottom:16px;">⚙️ 齿轮组件库 · Chilun UI</div>
    <p style="font-size:14px;color:#27272a;line-height:1.7;margin:0 0 14px;">
      感谢您的支持！您的 <strong>${planTitle}（${periodLabel}）</strong> 已通过${providerLabel}自动开通，无需手动输入激活码，直接使用本邮箱（<strong>${to}</strong>）登录 <a href="https://ui.chilunlab.com" style="color:#09090b;font-weight:600;">https://ui.chilunlab.com</a> 即可畅享全部 Pro 组件与完整 AI 提示词。
    </p>
    <div style="padding:14px 16px;background:#f4f4f5;border-radius:10px;margin:16px 0;">
      <div style="font-size:11px;color:#71717a;margin-bottom:6px;">您的专属激活码（用于 CLI 命令行与 Cursor / Claude MCP 插件）：</div>
      <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:18px;font-weight:700;letter-spacing:1px;color:#09090b;">${code}</div>
    </div>
    <div style="font-size:12px;color:#52525b;line-height:1.8;margin:0 0 16px;">
      • <strong>订单编号</strong>：${outTradeNo || '-'}（实付 ${paidText}）<br/>
      • <strong>CLI 激活命令</strong>：<code style="background:#f4f4f5;padding:2px 6px;border-radius:4px;">npx chilun-ui activate ${code}</code><br/>
      • <strong>MCP 环境变量</strong>：<code style="background:#f4f4f5;padding:2px 6px;border-radius:4px;">CHILUN_LICENSE_KEY=${code}</code>
    </div>
    <p style="font-size:12px;color:#71717a;line-height:1.6;margin:0;">
      如遇任何使用或授权问题，请直接回复本邮件或联系 chilunlab@163.com，郑州驰轮科技将第一时间为您处理。
    </p>
  </div>`;

  const text = isEn
    ? `[Chilun UI] Thank you! Your ${planTitle} (${periodLabel}) is now active for ${to}. Sign in at https://ui.chilunlab.com or activate CLI/MCP with key: ${code} (Order: ${outTradeNo}).`
    : `【齿轮组件库】感谢支持！您的 ${planTitle}（${periodLabel}）已为邮箱 ${to} 自动开通，直接登录 https://ui.chilunlab.com 即可使用。专属激活码（CLI/MCP 通用）：${code}（订单号：${outTradeNo}）。`;

  if (isSmtpConfigured()) {
    const transporter = getTransporter();
    const address = process.env.SMTP_USER.trim();
    await transporter.sendMail({
      from: { name: isEn ? 'Chilun UI' : '齿轮组件库', address },
      to,
      subject,
      text,
      html,
    });
    return { deliveryMode: 'smtp' };
  }

  console.log(`\n[Chilun Webhook][DEV MAIL] To: ${to} | Plan: ${planTitle} | Code: ${code}\n`);
  return { deliveryMode: 'dev' };
}
