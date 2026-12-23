import { sql } from './db.js';

export async function recordUsage(apiKeyId, req, statusCode, responseTimeMs, tmdbId = null, season = null, episode = null) {
  try {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || '';
    await sql`
      INSERT INTO api_usage (api_key_id, endpoint, method, status_code, response_time_ms, tmdb_id, season, episode, ip_address)
      VALUES (
        ${apiKeyId},
        ${req.url.split('?')[0]},
        ${req.method},
        ${statusCode},
        ${responseTimeMs},
        ${tmdbId ? String(tmdbId) : null},
        ${season ?? null},
        ${episode ?? null},
        ${ip}
      )
    `;
  } catch (e) {
    console.error('Usage record failed', e.message);
  }
}
