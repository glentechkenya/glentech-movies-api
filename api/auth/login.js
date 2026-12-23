import bcrypt from 'bcryptjs';
import { sql } from '../../lib/db.js';
import { createSession, setSessionCookie } from '../../lib/auth.js';

export default async function handler(req, res) {
  setCors(res);
  if (req.method !== 'POST') return sendError(res, 405, 'Method not allowed');

  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
  catch { return sendError(res, 400, 'Invalid JSON'); }

  const { email, password } = body || {};
  if (!email || !password) return sendError(res, 400, 'Email and password are required');

  const rows = await sql`
    SELECT id, email, name, password_hash, status
    FROM users WHERE email = ${email.toLowerCase()}
  `;
  if (rows.length === 0) return sendError(res, 401, 'Invalid credentials');

  const user = rows[0];
  if (user.status !== 'active') return sendError(res, 403, 'Account is suspended');

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return sendError(res, 401, 'Invalid credentials');

  const token = await createSession(user.id, req);
  setSessionCookie(res, token);

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({
    user: { id: user.id, email: user.email, name: user.name, status: user.status },
  }));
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
