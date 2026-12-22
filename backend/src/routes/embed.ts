import { Router } from "express";
import { config } from "../config.js";

const router = Router();

// Scena's embed player exposes a documented postMessage API to the parent frame.
// We proxy the embed page as an iframe that stays on Scena's host (no URL rewriting).
router.get("/movie/:tmdbId", (req, res) => {
  const { tmdbId } = req.params;
  if (!/^\d+$/.test(tmdbId)) return res.status(422).json({ error: "tmdbId must be numeric" });
  const qs = buildPlayerQuery(req.query);
  const src = `${config.scenaBaseUrl}/embed/movie/${tmdbId}${qs}`;
  res.type("html").send(iframeHtml(src));
});

router.get("/tv/:tmdbId/:season/:episode", (req, res) => {
  const { tmdbId, season, episode } = req.params;
  if (!/^\d+$/.test(tmdbId) || !/^\d+$/.test(season) || !/^\d+$/.test(episode))
    return res.status(422).json({ error: "numeric params required" });
  const qs = buildPlayerQuery(req.query);
  const src = `${config.scenaBaseUrl}/embed/tv/${tmdbId}/${season}/${episode}${qs}`;
  res.type("html").send(iframeHtml(src));
});

function buildPlayerQuery(q: Record<string, unknown>): string {
  const parts: string[] = [];
  if (q.autoplay) parts.push(`autoplay=${Number(q.autoplay) ? 1 : 0}`);
  if (q.t && Number(q.t) > 0) parts.push(`t=${Math.floor(Number(q.t))}`);
  return parts.length ? `?${parts.join("&")}` : "";
}

function iframeHtml(src: string): string {
  // player options documented: ?autoplay=1&t={startSeconds}
  return `<!doctype html><html><body style="margin:0;background:#000">
<iframe src="${src}" allow="autoplay; fullscreen" allowfullscreen
 style="width:100vw;height:100vh;border:0"></iframe></body></html>`;
}

export default router;
