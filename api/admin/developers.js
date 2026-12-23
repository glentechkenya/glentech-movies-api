import cookie from 'cookie';
import crypto from 'node:crypto';
import { sql } from '../../lib/db.js';

const ADMIN_COOKIE = 'glentech_admin_session';

export async function requireAdmin(req, res) {
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies[ADMIN_COOKIE];
  if (!token) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Admin authentication required' }));
    return null;
  }
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const rows = await sql`
    SELECT a.id, a.email
    FROM admin_sessions s
    JOIN admin_accounts a ON a.id = s.admin_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
    LIMIT 1
  `;
  if (rows.length === 0) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Invalid or expired admin session' }));
    return null;
  }
  return rows[0];
}

export default async function handler(req, res) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'GET') {
    const developers = await sql`
      SELECT u.id, u.email, u.name, u.status, u.created_at,
             (SELECT COUNT(*)::int FROM api_keys k WHERE k.user_id = u.id AND k.status = 'active') AS active_keys,
             (SELECT COUNT(*)::int FROM api_usage x JOIN api_keys k ON k.id = x.api_key_id WHERE k.user_id = u.id) AS total_requests
      FROM users u
      ORDER BY u.created_at DESC
    `;
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ developers }));
  }

  if (req.method === 'PATCH') {
    let body;
    try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { return res.status(400).json({ error: 'Invalid JSON' }); }

    const { userId, status } = body || {};
    if (!userId || !['active', 'suspended'].includes(status)) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'userId and status (active|suspended) are required' }));
    }

    await sql`UPDATE users SET status = ${status}, updated_at = NOW() WHERE id = ${userId}`;
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  }

  res.statusCode = 405;
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}
