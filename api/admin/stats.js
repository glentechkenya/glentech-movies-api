import { requireAdmin } from './developers.js';
import { sql } from '../../lib/db.js';

export default async function handler(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const [devCount] = await sql`SELECT COUNT(*)::int AS count FROM users`;
  const [reqCount] = await sql`SELECT COUNT(*)::int AS count FROM api_usage`;
  const [errCount] = await sql`SELECT COUNT(*)::int AS count FROM api_usage WHERE status_code >= 400`;
  const [keyCount] = await sql`SELECT COUNT(*)::int AS count FROM api_keys WHERE status = 'active'`;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    developers: devCount.count,
    total_requests: reqCount.count,
    failed_requests: errCount.count,
    active_api_keys: keyCount.count,
  }));
}
