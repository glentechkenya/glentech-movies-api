import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import cookie from 'cookie';
import { sql } from '../../lib/db.js';

const ADMIN_COOKIE = 'glentech_admin_session';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return res.status(400).json({ error: 'Invalid JSON' }); }

  const { email, password } = body || {};
  if (!email || !password) {
    res.statusCode = 400;
    return res.end(JSON.stringify({ error: 'Email and password are required' }));
  }

  const rows = await sql`
    SELECT id, email, password_hash FROM admin_accounts WHERE email = ${email.toLowerCase()}
  `;
  if (rows.length === 0) {
    res.statusCode = 401;
    return res.end(JSON.stringify({ error: 'Invalid credentials' }));
  }

  const admin = rows[0];
  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    res.statusCode = 401;
    return res.end(JSON.stringify({ error: 'Invalid credentials' }));
  }

  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await sql`
    INSERT INTO admin_sessions (admin_id, token_hash, expires_at)
    VALUES (${admin.id}, ${tokenHash}, ${expiresAt})
  `;

  res.setHeader(
    'Set-Cookie',
    cookie.serialize(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.SESSION_COOKIE_SECURE === 'true',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    })
  );

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ok: true, admin: { id: admin.id, email: admin.email } }));
}
