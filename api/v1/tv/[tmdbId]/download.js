import { authenticateApiKey } from '../../../lib/apiKey.js';
import { checkRateLimit } from '../../../lib/rateLimit.js';
import { fetchUpstream } from '../../../lib/upstream.js';
import { recordUsage } from '../../../lib/usage.js';
import { logger } from '../../../lib/logger.js';

export default async function handler(req, res) {
  const start = Date.now();
  setCors(res);
  if (req.method !== 'GET') return sendError(res, 405, 'Method not allowed');

  const auth = await authenticateApiKey(req);
  if (auth.error) return sendError(res, auth.status, auth.error);

  const rate = await checkRateLimit(auth.apiKeyId);
  if (!rate.allowed) {
    await recordUsage(auth.apiKeyId, req, 429, Date.now() - start);
    return sendError(res, 429, 'Rate limit exceeded');
  }

  const tmdbId = validateTmdbId(req.query.tmdbId);
  const season = validatePositiveInt(req.query.season);
  const episode = validatePositiveInt(req.query.episode);
  if (!tmdbId || !season || !episode) {
    await recordUsage(auth.apiKeyId, req, 400, Date.now() - start, tmdbId, season, episode);
    return sendError(res, 400, 'Invalid TMDB ID, season, or episode');
  }

  const upstream = await fetchUpstream('/tv/download', {
    id: tmdbId,
    season,
    episode,
  });
  const status = upstream.ok ? 200 : upstream.status || 502;
  await recordUsage(auth.apiKeyId, req, status, Date.now() - start, tmdbId, season, episode);

  if (!upstream.ok) {
    logger.error('Upstream error', { endpoint: '/tv/download', tmdbId, season, episode, status: upstream.status }, auth.apiKeyId);
    return sendError(res, status, 'Upstream service error');
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(upstream.data));
}

function validateTmdbId(raw) {
  if (!raw || !/^\d+$/.test(String(raw))) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}
function validatePositiveInt(raw) {
  if (!raw || !/^\d+$/.test(String(raw))) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}
function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-API-Key, Authorization, Content-Type');
}
function sendError(res, status, message) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: message }));
}
