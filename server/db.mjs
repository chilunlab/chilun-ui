import mysql from 'mysql2/promise';

let pool = null;

function getDbConfig(includeDatabase = true) {
  const cfg = {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    charset: 'utf8mb4',
    connectTimeout: 10000,
    ...(process.env.MYSQL_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {}),
  };
  if (includeDatabase) {
    cfg.database = process.env.MYSQL_DATABASE || 'chilun_ui';
  }
  return cfg;
}

export async function initDatabase() {
  const dbName = (process.env.MYSQL_DATABASE || 'chilun_ui').replace(/[^a-zA-Z0-9_]/g, '');
  if (!dbName) throw new Error('Invalid MYSQL_DATABASE name');

  // Step 1: Ensure database exists
  const bootstrapConn = await mysql.createConnection(getDbConfig(false));
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrapConn.end();
  }

  // Step 2: Create connection pool bound to target database
  pool = mysql.createPool({
    ...getDbConfig(true),
    database: dbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
  });

  // Step 3: Run idempotent table migrations
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      email VARCHAR(255) NOT NULL,
      nickname VARCHAR(100) NULL,
      status ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
      plan ENUM('free', 'pro', 'enterprise') NOT NULL DEFAULT 'free',
      plan_expires_at DATETIME NULL,
      login_count INT UNSIGNED NOT NULL DEFAULT 0,
      last_login_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uk_users_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // Safe idempotent column upgrade for existing users tables
  const [planCol] = await pool.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = 'plan'`,
    [dbName]
  );
  if (planCol.length === 0) {
    await pool.query(
      `ALTER TABLE users
       ADD COLUMN plan ENUM('free', 'pro', 'enterprise') NOT NULL DEFAULT 'free' AFTER status,
       ADD COLUMN plan_expires_at DATETIME NULL AFTER plan`
    );
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS license_keys (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      code VARCHAR(64) NOT NULL,
      plan ENUM('pro', 'enterprise') NOT NULL DEFAULT 'pro',
      max_seats INT UNSIGNED NOT NULL DEFAULT 1,
      used_seats INT UNSIGNED NOT NULL DEFAULT 0,
      duration_days INT UNSIGNED NULL,
      source VARCHAR(32) NOT NULL DEFAULT 'manual',
      external_order_id VARCHAR(128) NULL,
      note VARCHAR(255) NULL,
      status ENUM('active', 'revoked') NOT NULL DEFAULT 'active',
      activated_by_user_id BIGINT UNSIGNED NULL,
      activated_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uk_license_code (code),
      KEY idx_license_order (external_order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS email_verification_codes (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      email VARCHAR(255) NOT NULL,
      code_hash CHAR(64) NOT NULL,
      purpose VARCHAR(32) NOT NULL DEFAULT 'login',
      ip_address VARCHAR(64) NULL,
      attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
      expires_at DATETIME NOT NULL,
      used_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_evc_email_created (email, created_at),
      KEY idx_evc_expires (expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_sessions (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL,
      user_agent VARCHAR(255) NULL,
      ip_address VARCHAR(64) NULL,
      expires_at DATETIME NOT NULL,
      revoked_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uk_sessions_token_hash (token_hash),
      KEY idx_sessions_user_exp (user_id, expires_at),
      CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sponsors (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NULL,
      nickname VARCHAR(80) NOT NULL,
      email VARCHAR(255) NULL,
      channel ENUM('wechat', 'alipay', 'afdian', 'other') NOT NULL DEFAULT 'wechat',
      amount_yuan DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
      message VARCHAR(300) NULL,
      website VARCHAR(255) NULL,
      status ENUM('pending', 'confirmed', 'hidden') NOT NULL DEFAULT 'confirmed',
      ip_address VARCHAR(64) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_sponsors_status_created (status, created_at),
      KEY idx_sponsors_ip_created (ip_address, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      event_type VARCHAR(32) NOT NULL DEFAULT 'pageview',
      visitor_id VARCHAR(64) NOT NULL,
      user_id BIGINT UNSIGNED NULL,
      section VARCHAR(32) NULL,
      target_id VARCHAR(100) NULL,
      referrer_host VARCHAR(128) NULL,
      locale VARCHAR(8) NULL,
      device VARCHAR(16) NULL,
      ip_hash CHAR(16) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_ae_created_type (created_at, event_type),
      KEY idx_ae_visitor_created (visitor_id, created_at),
      KEY idx_ae_user_created (user_id, created_at),
      KEY idx_ae_target (event_type, target_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  return pool;
}

let initPromise = null;
let lastInitError = null;

export async function ensureDbReady() {
  if (pool) return pool;
  if (!initPromise) {
    initPromise = initDatabase()
      .then((p) => {
        lastInitError = null;
        return p;
      })
      .catch((err) => {
        lastInitError = err;
        pool = null;
        throw err;
      })
      .finally(() => {
        initPromise = null;
      });
  }
  return initPromise;
}

export function getLastDbError() {
  return lastInitError;
}

export function getPool() {
  if (!pool) throw new Error('Database pool not initialized');
  return pool;
}
