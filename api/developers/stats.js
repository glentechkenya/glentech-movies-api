import { requireUser } from '../../lib/auth.js';
import { sql } from '../../lib/db.js';

export default async function handler(req, res) {
  const user = await requireUser(req, res);
  if (!user) return;

  const [total] = await sql`
    SELECT COUNT(*)::int AS count
    FROM api_usage u
    JOIN api_keys k ON k.id = u.api_key_id
    WHERE k.user_id = ${user.id}
  `;
  const [today] = await sql`
    SELECT COUNT(*)::int AS count
    FROM api_usage u
    JOIN api_keys k ON k.id = u.api_key_id
    WHERE k.user_id = ${user.id}
      AND u.created_at >= CURRENT_DATE
  `;
  const [success] = await sql`
    SELECT COUNT(*)::int AS count
    FROM api_usage u
    JOIN api_keys k ON k.id = u.api_key_id
    WHERE k.user_id = ${user.id}
      AND u.status_code < 400
  `;
  const [failed] = await sql`
    SELECT COUNT(*)::int AS count
    FROM api_usage u
    JOIN api_keys k ON k.id = u.api_key_id
    WHERE k.user_id = ${user.id}
      AND u.status_code >= 400
  `;
  const recent = await sql`
    SELECT endpoint, method, status_code, response_time_ms, created_at
    FROM api_usage u
    JOIN api_keys k ON k.id = u.api_key_id
    WHERE k.user_id = ${user.id}
    ORDER BY u.created_at DESC
    LIMIT 20
  `;
  const keys = await sql`
    SELECT id, key_prefix, name, status, created_at, last_used_at
    FROM api_keys
    WHERE user_id = ${user.id}
    ORDER BY created_at DESC
  `;

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    total_requests: total.count,
    requests_today: today.count,
    successful_requests: success.count,
    failed_requests: failed.count,
    recent_activity: recent,
    api_keys: keys,
  }));
}
