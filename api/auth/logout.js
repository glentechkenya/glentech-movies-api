import { sql } from '../../lib/db.js';
import { getSessionToken, hashToken, clearSessionCookie } from '../../lib/auth.js';

export default async function handler(req, res) {
  const token = getSessionToken(req);
  if (token) {
    await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
  }
  clearSessionCookie(res);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ok: true }));
}
