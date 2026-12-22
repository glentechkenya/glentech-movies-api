import axios from "axios";

export interface HlsDiagnosis {
  ok: boolean;
  reason?: string;
  statusCode?: number;
  contentType?: string;
  bodyPreview?: string;
  hint?: string;
}

/**
 * Inspect a signed playback URL WITHOUT modifying it (signatures must stay intact).
 * Used to explain 3002 errors before handing URLs to clients.
 */
export async function diagnoseHls(url: string): Promise<HlsDiagnosis> {
  let resp;
  try {
    resp = await axios.get(url, {
      responseType: "text",
      timeout: 15_000,
      maxRedirects: 5,
      validateStatus: () => true,
      headers: { Range: "bytes=0-2047" },
    });
  } catch (e) {
    return { ok: false, reason: "network_error", hint: String(e) };
  }

  const ct = String(resp.headers["content-type"] ?? "").toLowerCase();
  const body = typeof resp.data === "string" ? resp.data.slice(0, 500) : "";

  if (resp.status !== 200 && resp.status !== 206) {
    return { ok: false, reason: `http_${resp.status}`, statusCode: resp.status, contentType: ct };
  }
  if (ct.includes("text/html") || body.trimStart().startsWith("<")) {
    return {
      ok: false,
      reason: "html_instead_of_manifest",
      statusCode: resp.status,
      contentType: ct,
      bodyPreview: body.slice(0, 200),
      hint: "Signed URL likely expired or upstream returned an error page (common cause of error 3002)",
    };
  }
  if (!body.startsWith("#EXTM3U")) {
    return {
      ok: false,
      reason: "not_hls_manifest",
      statusCode: resp.status,
      contentType: ct,
      bodyPreview: body.slice(0, 200),
      hint: "First byte is not #EXTM3U — Media3 rejects this with 3002",
    };
  }
  return { ok: true, statusCode: resp.status, contentType: ct };
}
