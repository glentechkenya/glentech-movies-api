"use client";
import { useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export default function Dashboard() {
  const [apiKey, setApiKey] = useState("");
  const [tmdbId, setTmdbId] = useState("550");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function callStream() {
    setError(null);
    const r = await fetch(`${API_BASE}/api/v1/movie/stream?id=${tmdbId}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!r.ok) {
      setError(`HTTP ${r.status}: ${await r.text()}`);
      setResult(null);
      return;
    }
    setResult(await r.json());
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold text-emerald-600">GlenTech Movies API</h1>
      <p className="text-sm text-gray-500">Developer dashboard</p>

      <label className="mt-6 block text-sm font-medium">GlenTech API Key</label>
      <input value={apiKey} onChange={(e) => setApiKey(e.target.value)}
        className="mt-1 w-full rounded border p-2" placeholder="glentech_xxx" />

      <label className="mt-4 block text-sm font-medium">TMDB ID</label>
      <input value={tmdbId} onChange={(e) => setTmdbId(e.target.value)}
        className="mt-1 w-full rounded border p-2" />

      <button onClick={callStream}
        className="mt-4 rounded bg-emerald-600 px-4 py-2 text-white">
        Call /movie/stream
      </button>

      {error && <pre className="mt-4 rounded bg-red-50 p-3 text-red-700">{error}</pre>}
      {result && <pre className="mt-4 overflow-auto rounded bg-gray-50 p-3 text-xs">
        {JSON.stringify(result, null, 2)}
      </pre>}
    </main>
  );
}
