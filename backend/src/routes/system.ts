import { Router } from "express";
import { config } from "../config.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({
    name: "GlenTech Movies API",
    version: "1.0.0",
    upstream: "scenaAPI",
    docs: "/docs",
  });
});

router.get("/api/v1/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.get("/api/v1/info", (_req, res) => {
  res.json({
    api: "GlenTech Movies API",
    upstream: "scenaAPI",
    upstream_base: config.scenaBaseUrl,
    endpoints: {
      movie: ["/api/v1/movie/stream?id=TMDB_ID", "/api/v1/movie/download?id=TMDB_ID", "/api/v1/movie/all?id=TMDB_ID"],
      tv: [
        "/api/v1/tv/stream?id=TMDB_ID&season=1&episode=1",
        "/api/v1/tv/download?id=TMDB_ID&season=1&episode=1",
        "/api/v1/tv/all?id=TMDB_ID&season=1&episode=1",
      ],
      embed: ["/api/v1/embed/movie/{tmdbId}", "/api/v1/embed/tv/{tmdbId}/{season}/{episode}"],
    },
  });
});

export default router;
