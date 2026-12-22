import { Router } from "express";
import { scena } from "../services/scenaClient.js";

const router = Router();

function intParam(v: unknown): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

router.get("/stream", async (req, res) => {
  const id = intParam(req.query.id);
  const season = intParam(req.query.season);
  const episode = intParam(req.query.episode);
  if (!id || !season || !episode)
    return res.status(422).json({ error: "id, season, episode must be positive integers" });
  try {
    return res.json(await scena.tvStream(id, season, episode));
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

router.get("/download", async (req, res) => {
  const id = intParam(req.query.id);
  const season = intParam(req.query.season);
  const episode = intParam(req.query.episode);
  if (!id || !season || !episode)
    return res.status(422).json({ error: "id, season, episode must be positive integers" });
  try {
    return res.json(await scena.tvDownload(id, season, episode));
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

router.get("/all", async (req, res) => {
  const id = intParam(req.query.id);
  const season = intParam(req.query.season);
  const episode = intParam(req.query.episode);
  if (!id || !season || !episode)
    return res.status(422).json({ error: "id, season, episode must be positive integers" });
  try {
    return res.json(await scena.tvAll(id, season, episode));
  } catch (e: any) {
    return res.status(e.status ?? 502).json({ error: "Upstream error", detail: e.upstream ?? e.message });
  }
});

export default router;
