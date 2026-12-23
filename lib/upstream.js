import { logger } from './logger.js';

const BASE_URL = process.env.SCENA_BASE_URL || 'https://app.scena.eu.cc';
const TIMEOUT_MS = 15000;

/**
 * Fetch from ScenaAPI.
 * No authentication is added by default – ScenaAPI has not been documented
 * to require a key for the six confirmed endpoints. If upstream auth is
 * introduced, set SCENA_AUTH_HEADER in environment variables.
 */
export async function fetchUpstream(path, searchParams = {}) {
  const url = new URL(path, BASE_URL);
  for (const [k, v] of Object.entries(searchParams)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }

  const headers = { Accept: 'application/json' };
  if (process.env.SCENA_AUTH_HEADER) {
    headers.Authorization = process.env.SCENA_AUTH_HEADER;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text };
    }

    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    if (err.name === 'AbortError') {
      return { ok: false, status: 504, error: 'Upstream timeout' };
    }
    logger.error('Upstream fetch failed', { path, error: err.message });
    return { ok: false, status: 502, error: 'Upstream request failed' };
  } finally {
    clearTimeout(timer);
  }
}
