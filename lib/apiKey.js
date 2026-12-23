import crypto from 'node:crypto';
import { sql } from './db.js';

const KEY_PREFIX = 'glentech_live_';

export function generateApiKey() {
  const raw = crypto.randomBytes(24).toString('hex');
  const full = `${KEY_PREFIX}${raw}`;
  const prefix = full.slice(0, 20) + '…';
  return { full, prefix };
}

export function hashApiKey(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

/**
 * Validate an API key from the request.
 * Accepts X-API-Key header or Authorization: Bearer <key>.
 */
export async function authenticateApiKey(req) {
  const key =
    req.headers['x-api-key'] ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null);

  if (!key) return { error: 'Missing API key', status: 401 };

  const hash = hashApiKey(key);
  const rows = await sql`
    SELECT k.id, k.user_id, k.status AS key_status, k.last_used_at,
           u.status AS user_status
    FROM api_keys k
    JOIN users u ON u.id = k.user_id
    WHERE k.key_hash = ${hash}
    LIMIT 1
  `;

  if (rows.length === 0) return { error: 'Invalid API key', status: 401 };

  const record = rows[0];
  if (record.key_status !== 'active') {
    return { error: 'API key has been revoked', status: 401, apiKeyId: record.id };
  }
  if (record.user_status !== 'active') {
    return { error: 'Developer account is suspended', status: 403, apiKeyId: record.id };
  }

  // Update last_used_at (fire-and-forget is fine, but we await for consistency)
  await sql`UPDATE api_keys SET last_used_at = NOW() WHERE id = ${record.id}`;

  return {
    apiKeyId: record.id,
    userId: record.user_id,
  };
}
