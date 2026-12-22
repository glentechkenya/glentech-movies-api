import { Router } from "express";
import { scena } from "../services/scenaClient.js";

const router = Router();

function parseIntParam(v: unknown): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

router.get("/stream", async (req, res) => {
  const id = parseIntParam(req.query.id);
  if (!id) return res.status(422).json({ error: "id must be a positive integer" });
  try {
    const data = await scena.movieStream(id);
    return res.json(data);
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

router.get("/download", async (req, res) => {
  const id = parseIntParam(req.query.id);
  if (!id) return res.status(422).json({ error: "id must be a positive integer" });
  try {
    return res.json(await scena.movieDownload(id));
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

router.get("/all", async (req, res) => {
  const id = parseIntParam(req.query.id);
  if (!id) return res.status(422).json({ error: "id must be a positive integer" });
  try {
    return res.json(await scena.movieAll(id));
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

export default router;
