import { sql } from './db.js';

/**
 * Safe logging – never log signed URLs or full upstream responses.
 */
export const logger = {
  async info(message, details = {}, apiKeyId = null) {
    try {
      await sql`
        INSERT INTO api_logs (api_key_id, level, message, details)
        VALUES (${apiKeyId}, 'info', ${message}, ${JSON.stringify(details)})
      `;
    } catch (e) {
      console.error('Logger write failed', e.message);
    }
  },

  async warn(message, details = {}, apiKeyId = null) {
    try {
      await sql`
        INSERT INTO api_logs (api_key_id, level, message, details)
        VALUES (${apiKeyId}, 'warn', ${message}, ${JSON.stringify(details)})
      `;
    } catch (e) {
      console.error('Logger write failed', e.message);
    }
  },

  async error(message, details = {}, apiKeyId = null) {
    try {
      await sql`
        INSERT INTO api_logs (api_key_id, level, message, details)
        VALUES (${apiKeyId}, 'error', ${message}, ${JSON.stringify(details)})
      `;
    } catch (e) {
      console.error('Logger write failed', e.message);
    }
  },
};
