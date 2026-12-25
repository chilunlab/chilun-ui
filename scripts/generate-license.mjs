import 'dotenv/config';
import crypto from 'node:crypto';
import { ensureDbReady } from '../server/db.mjs';

function parseArgs(argv) {
  const out = { plan: 'pro', count: 1, seats: 1, days: null, note: 'manual-cli' };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === '--plan' && (v === 'pro' || v === 'enterprise')) {
      out.plan = v;
      i++;
    } else if (k === '--count' && v) {
      out.count = Math.max(1, Math.min(100, Number(v) || 1));
      i++;
    } else if (k === '--seats' && v) {
      out.seats = Math.max(1, Math.min(500, Number(v) || 1));
      i++;
    } else if (k === '--days' && v) {
      out.days = Math.max(1, Number(v) || 365);
      i++;
    } else if (k === '--note' && v) {
      out.note = v.slice(0, 200);
      i++;
    }
  }
  return out;
}

function makeCode(plan) {
  const prefix = plan === 'enterprise' ? 'CHILUN-ENT' : 'CHILUN-PRO';
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${seg()}-${seg()}-${seg()}`;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const pool = await ensureDbReady();
  const created = [];

  for (let i = 0; i < opts.count; i++) {
    const code = makeCode(opts.plan);
    await pool.query(
      `INSERT INTO license_keys (code, plan, max_seats, duration_days, source, note)
       VALUES (?, ?, ?, ?, 'cli-admin', ?)`,
      [code, opts.plan, opts.seats, opts.days, opts.note]
    );
    created.push(code);
  }

  console.log(`\nGenerated ${created.length} ${opts.plan.toUpperCase()} license key(s) in MySQL (seats=${opts.seats}, duration=${opts.days ? opts.days + 'd' : 'lifetime'}):`);
  created.forEach((c) => console.log('  ' + c));
  console.log('');
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to generate license keys:', err);
  process.exit(1);
});
