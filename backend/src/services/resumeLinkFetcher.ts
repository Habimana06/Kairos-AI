import dns from "node:dns/promises";
import net from "node:net";

const DEFAULT_MAX_BYTES = 2_000_000;
const DEFAULT_TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 4;

function envInt(name: string, fallback: number): number {
  const v = process.env[name];
  if (!v) return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function resumeFetchEnabled(): boolean {
  const v = process.env.RESUME_LINK_FETCH_ENABLED?.trim().toLowerCase();
  if (!v) return true;
  return v !== "0" && v !== "false" && v !== "no" && v !== "off";
}

function blockedHost(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (h === "localhost" || h === "metadata.google.internal" || h === "metadata.goog") return true;
  if (h === "0.0.0.0" || h === "127.0.0.1" || h === "::1" || h === "169.254.169.254") return true;
  if (h.endsWith(".localhost")) return true;
  if (h.endsWith(".local")) return true;
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const v = net.isIP(ip);
  if (v === 4) {
    const [a, b] = ip.split(".").map(Number);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }
  if (v === 6) {
    const s = ip.toLowerCase();
    if (s === "::1") return true;
    if (s.startsWith("fe80:")) return true; // link-local
    if (s.startsWith("fc") || s.startsWith("fd")) return true; // ULA
    if (s.startsWith("::ffff:")) {
      const v4 = s.slice(7);
      if (net.isIP(v4) === 4) return isPrivateOrReservedIp(v4);
    }
    return false;
  }
  return true;
}

async function assertResolvableHostIsPublic(hostname: string): Promise<void> {
  if (blockedHost(hostname)) {
    throw new Error("Host is not allowed for resume fetch");
  }
  const ipVersion = net.isIP(hostname);
  if (ipVersion) {
    if (isPrivateOrReservedIp(hostname)) {
      throw new Error("Private or local IP addresses are not allowed");
    }
    return;
  }
  const v4 = await dns.resolve4(hostname).catch(() => [] as string[]);
  const v6 = await dns.resolve6(hostname).catch(() => [] as string[]);
  const all = [...new Set([...v4, ...v6])];
  if (all.length === 0) {
    throw new Error("Could not resolve host");
  }
  for (const ip of all) {
    if (isPrivateOrReservedIp(ip)) {
      throw new Error("Host resolves to a disallowed address");
    }
  }
}

function assertUrlSafe(u: URL): void {
  if (u.username || u.password) {
    throw new Error("URLs with credentials are not allowed");
  }
  const proto = u.protocol.toLowerCase();
  if (proto !== "http:" && proto !== "https:") {
    throw new Error("Only http and https links are allowed");
  }
  const port = u.port;
  if (proto === "https:" && port && port !== "443") {
    throw new Error("Only default https port (443) is allowed");
  }
  if (proto === "http:" && port && port !== "80") {
    throw new Error("Only default http port (80) is allowed");
  }
  if (blockedHost(u.hostname)) {
    throw new Error("Host is not allowed for resume fetch");
  }
}

async function readBodyWithLimit(res: Response, maxBytes: number): Promise<ArrayBuffer> {
  if (!res.body) {
    return new ArrayBuffer(0);
  }
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new Error(`Response exceeds ${maxBytes} bytes`);
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out.buffer.slice(out.byteOffset, out.byteOffset + out.byteLength);
}

function looksLikePdf(buf: Uint8Array): boolean {
  if (buf.length < 5) return false;
  return buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46 && buf[4] === 0x2d;
}

function htmlToPlainText(html: string): string {
  const noScript = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  const stripped = noScript.replace(/<[^>]+>/g, " ");
  return stripped.replace(/\s+/g, " ").trim();
}

function decodeUtf8(buf: ArrayBuffer): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(buf);
}

/**
 * Fetches resume content from a public URL with SSRF protections.
 * Set RESUME_LINK_FETCH_ENABLED=false to store links only without fetching.
 */
export async function fetchResumeFromLink(resumeUrl: string): Promise<{
  text: string;
  contentType: string;
  bytesRead: number;
}> {
  if (!resumeFetchEnabled()) {
    throw new Error("Remote resume fetch is disabled (RESUME_LINK_FETCH_ENABLED)");
  }
  const maxBytes = envInt("RESUME_FETCH_MAX_BYTES", DEFAULT_MAX_BYTES);
  const timeoutMs = envInt("RESUME_FETCH_TIMEOUT_MS", DEFAULT_TIMEOUT_MS);

  let current = resumeUrl.trim();
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    let u: URL;
    try {
      u = new URL(current);
    } catch {
      throw new Error("Invalid URL");
    }
    assertUrlSafe(u);
    await assertResolvableHostIsPublic(u.hostname);

    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(u.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          Accept: "application/pdf,text/html,text/plain,*/*;q=0.8",
          "User-Agent": "UmuravaTalentScreen/1.0 (+https://umurava.com)",
        },
      });
    } finally {
      clearTimeout(t);
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc || hop === MAX_REDIRECTS) {
        throw new Error("Too many redirects or missing Location");
      }
      current = new URL(loc, u).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const buf = await readBodyWithLimit(res, maxBytes);
    const bytesRead = buf.byteLength;
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const raw = new Uint8Array(buf);

    if (ct.includes("pdf") || looksLikePdf(raw)) {
      const pdfParse = (await import("pdf-parse")).default;
      const parsed = await pdfParse(Buffer.from(buf));
      const text = (parsed.text || "").trim();
      return { text, contentType: "application/pdf", bytesRead };
    }

    if (ct.includes("html")) {
      const html = decodeUtf8(buf);
      const text = htmlToPlainText(html);
      return { text, contentType: "text/html", bytesRead };
    }

    const text = decodeUtf8(buf).trim();
    return { text, contentType: ct || "text/plain", bytesRead };
  }

  throw new Error("Too many redirects");
}
