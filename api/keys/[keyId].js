import { requireUser } from '../../lib/auth.js';
import { sql } from '../../lib/db.js';

export default async function handler(req, res) {
  const user = await requireUser(req, res);
  if (!user) return;

  const keyId = Number(req.query.keyId);
  if (!Number.isInteger(keyId) || keyId <= 0) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Invalid key ID' }));
  }

  // Verify ownership
  const rows = await sql`
    SELECT id FROM api_keys WHERE id = ${keyId} AND user_id = ${user.id}
  `;
  if (rows.length === 0) {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'API key not found' }));
  }

  if (req.method === 'DELETE') {
    await sql`UPDATE api_keys SET status = 'revoked', revoked_at = NOW() WHERE id = ${keyId}`;
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
