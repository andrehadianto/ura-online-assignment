import { env } from "cloudflare:workers";

// Cloudflare D1 (SQLite). Schema lives in migrations/. There are no BEGIN/COMMIT: db.batch() runs as one transaction.
export const db = env.DB;

export const NOW = `(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`; // ISO, same shape as Date.toISOString()
