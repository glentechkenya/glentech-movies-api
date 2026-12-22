import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import app from "../src/index.js";
import { scena } from "../src/services/scenaClient.js";

describe("GlenTech Movies API", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("health returns ok", async () => {
    const r = await request(app).get("/api/v1/health");
    expect(r.status).toBe(200);
    expect(r.body.status).toBe("ok");
  });

  it("movie/stream requires API key", async () => {
    const r = await request(app).get("/api/v1/movie/stream?id=550");
    expect(r.status).toBe(401);
  });

  it("movie/stream rejects non-numeric id", async () => {
    const r = await request(app)
      .get("/api/v1/movie/stream?id=abc")
      .set("Authorization", "Bearer dev-key");
    expect(r.status).toBe(422);
  });

  it("movie/stream proxies upstream response unchanged", async () => {
    const upstream = {
      status: "ready",
      source_count: 2,
      kind: "master",
      playable: "https://app.scena.eu.cc/proxy?u=signed&s=sig",
      quality: "1080p",
    };
    vi.spyOn(scena, "movieStream").mockResolvedValue(upstream);

    const r = await request(app)
      .get("/api/v1/movie/stream?id=550")
      .set("Authorization", "Bearer dev-key");
    expect(r.status).toBe(200);
    expect(r.body).toEqual(upstream); // passthrough, no rewriting of signed URLs
  });

  it("surfaces upstream 404 with same status", async () => {
    const err: any = new Error("ScenaAPI 404");
    err.status = 404;
    vi.spyOn(scena, "movieStream").mockRejectedValue(err);

    const r = await request(app)
      .get("/api/v1/movie/stream?id=999999999")
      .set("Authorization", "Bearer dev-key");
    expect(r.status).toBe(404);
  });
});
