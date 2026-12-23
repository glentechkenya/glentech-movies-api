import crypto from 'node:crypto';
import { sql } from './db.js';
import cookie from 'cookie';

const SESSION_COOKIE = 'glentech_session';
const SESSION_TTL_DAYS = 7;

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function setSessionCookie(res, token) {
  const secure = process.env.SESSION_COOKIE_SECURE === 'true';
  res.setHeader(
    'Set-Cookie',
    cookie.serialize(SESSION_COOKIE, token, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
    })
  );
}

export function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    cookie.serialize(SESSION_COOKIE, '', {
      httpOnly: true,
      secure: process.env.SESSION_COOKIE_SECURE === 'true',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
  );
}

export function getSessionToken(req) {
  const cookies = cookie.parse(req.headers.cookie || '');
  return cookies[SESSION_COOKIE] || null;
}

export async function getAuthenticatedUser(req) {
  const token = getSessionToken(req);
  if (!token) return null;

  const tokenHash = hashToken(token);
  const rows = await sql`
    SELECT u.id, u.email, u.name, u.status
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
      AND s.expires_at > NOW()
      AND u.status = 'active'
    LIMIT 1
  `;
  return rows[0] || null;
}

export async function createSession(userId, req) {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await sql`
    INSERT INTO sessions (user_id, token_hash, expires_at, ip_address, user_agent)
    VALUES (${userId}, ${tokenHash}, ${expiresAt}, ${req.headers['x-forwarded-for'] || ''}, ${req.headers['user-agent'] || ''})
  `;
  return token;
}

export async function requireUser(req, res) {
  const user = await getAuthenticatedUser(req);
  if (!user) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Authentication required' }));
    return null;
  }
  return user;
}
