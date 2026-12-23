import bcrypt from 'bcryptjs';
import { sql } from '../../lib/db.js';
import { createSession, setSessionCookie } from '../../lib/auth.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed');

  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return sendError(res, 400, 'Invalid JSON'); }

  const { email, password, name } = body || {};
  if (!email || !password || !name) {
    return sendError(res, 400, 'Email, password, and name are required');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendError(res, 400, 'Invalid email address');
  }
  if (password.length < 8) {
    return sendError(res, 400, 'Password must be at least 8 characters');
  }

  const existing = await sql`SELECT id FROM users WHERE email = ${email.toLowerCase()}`;
  if (existing.length > 0) {
    return sendError(res, 409, 'Email already registered');
  }

  const hash = await bcrypt.hash(password, 10);
  const rows = await sql`
    INSERT INTO users (email, password_hash, name)
    VALUES (${email.toLowerCase()}, ${hash}, ${name.trim()})
    RETURNING id, email, name, status
  `;
  const user = rows[0];

  const token = await createSession(user.id, req);
  setSessionCookie(res, token);

  res.statusCode = 201;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ user }));
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.APP_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
}
function sendError(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}
