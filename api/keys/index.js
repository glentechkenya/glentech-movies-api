import { requireUser } from '../../lib/auth.js';
import { sql } from '../../lib/db.js';
import { generateApiKey, hashApiKey } from '../../lib/apiKey.js';

export default async function handler(req, res) {
  const user = await requireUser(req, res);
  if (!user) return;

  if (req.method === 'GET') {
    const keys = await sql`
      SELECT id, key_prefix, name, status, created_at, revoked_at, last_used_at
      FROM api_keys
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC
    `;
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ keys }));
  }

  if (req.method === 'POST') {
    let body;
    try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { body = {}; }
    const name = (body.name || 'Default Key').trim().slice(0, 100);

    const { full, prefix } = generateApiKey();
    const hash = hashApiKey(full);

    const rows = await sql`
      INSERT INTO api_keys (user_id, key_hash, key_prefix, name)
      VALUES (${user.id}, ${hash}, ${prefix}, ${name})
      RETURNING id, key_prefix, name, status, created_at
    `;
    res.statusCode = 201;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({
      key: rows[0],
      plaintext_key: full, // shown once only
      warning: 'Store this key securely. It will not be shown again.',
    }));
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
