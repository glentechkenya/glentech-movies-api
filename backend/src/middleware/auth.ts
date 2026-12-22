import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { config } from "../config.js";

const DEV_KEY_HASH = crypto
  .createHash("sha256")
  .update("dev-key" + config.apiKeyPepper)
  .digest("hex");

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Authorization: Bearer <GLENTECH_API_KEY>" });
  }
  const raw = header.slice(7);
  const hash = crypto.createHash("sha256").update(raw + config.apiKeyPepper).digest("hex");

  // Production: look up `hash` in PostgreSQL api_keys WHERE is_active = true
  if (hash !== DEV_KEY_HASH) {
    return res.status(401).json({ error: "Invalid API key" });
  }
  (req as any).apiKeyHash = hash;
  next();
}
