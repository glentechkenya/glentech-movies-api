import axios, { AxiosInstance } from "axios";
import { config } from "../config.js";

export class ScenaClient {
  private http: AxiosInstance;

  constructor() {
    const headers: Record<string, string> = {};
    if (config.scenaApiKey) {
      // Configurable: only sent if SCENA_API_KEY is set. Docs do not specify a scheme.
      headers["Authorization"] = `Bearer ${config.scenaApiKey}`;
    }
    this.http = axios.create({
      baseURL: config.scenaBaseUrl,
      headers,
      timeout: 30_000,
      validateStatus: () => true, // we inspect status ourselves
    });
  }

  async movieStream(tmdbId: number) {
    return this.get(`/movie/stream`, { id: tmdbId });
  }
  async movieDownload(tmdbId: number) {
    return this.get(`/movie/download`, { id: tmdbId });
  }
  async movieAll(tmdbId: number) {
    return this.get(`/movie/all`, { id: tmdbId });
  }
  async tvStream(tmdbId: number, season: number, episode: number) {
    return this.get(`/tv/stream`, { id: tmdbId, season, episode });
  }
  async tvDownload(tmdbId: number, season: number, episode: number) {
    return this.get(`/tv/download`, { id: tmdbId, season, episode });
  }
  async tvAll(tmdbId: number, season: number, episode: number) {
    return this.get(`/tv/all`, { id: tmdbId, season, episode });
  }

  private async get(path: string, params: Record<string, number | string>) {
    const resp = await this.http.get(path, { params });
    if (resp.status >= 400) {
      const err = new Error(`ScenaAPI ${resp.status}`) as Error & { status?: number; upstream?: unknown };
      err.status = resp.status;
      err.upstream = resp.data;
      throw err;
    }
    return resp.data;
  }
}

export const scena = new ScenaClient();
