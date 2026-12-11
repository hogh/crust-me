import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { AppData } from "../src/types";
import {
  clearSessionCookieOptions,
  cookieSecureFromRequest,
  createSessionToken,
  devViewer,
  isAuthConfigured,
  isDevAuthOpen,
  readSessionToken,
  sessionCookieName,
  sessionCookieOptions,
  verifyPassword,
  type SessionViewer,
} from "./session";
import {
  deletePhoto,
  ensureSeeded,
  getPhoto,
  loadAppData,
  resetToSeed,
  saveAppData,
  savePhoto,
  type PhotoKind,
} from "./store";

const app = new Hono();
const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function noStore() {
  return { "cache-control": "private, no-store" };
}

async function getViewer(c: { req: { raw: Request } }): Promise<SessionViewer | null> {
  const token = getCookie(c as never, sessionCookieName());
  const session = await readSessionToken(token);
  if (session) return session;
  if (isDevAuthOpen()) return devViewer();
  return null;
}

async function requireViewer(c: {
  req: { raw: Request };
}): Promise<SessionViewer> {
  const viewer = await getViewer(c);
  if (viewer) return viewer;
  throw new HTTPException(401, { message: "unauthorized" });
}

function parsePhotoKind(value: string): PhotoKind {
  if (value === "crust" || value === "crumb") return value;
  throw new HTTPException(400, { message: "invalid_kind" });
}

app.get("/api/health", (c) => c.json({ ok: true }));

app.get("/api/me", async (c) => {
  const viewer = await getViewer(c);
  if (!viewer) {
    return c.json(
      { authenticated: false, authConfigured: isAuthConfigured() },
      200,
      noStore(),
    );
  }
  return c.json(
    {
      authenticated: true,
      authConfigured: isAuthConfigured(),
      name: viewer.name,
      simulated: viewer.simulated,
    },
    200,
    noStore(),
  );
});

app.post("/api/auth/login", async (c) => {
  if (!isAuthConfigured()) {
    return c.json({ error: "auth_not_configured" }, 503, noStore());
  }
  let password = "";
  try {
    const body = (await c.req.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return c.json({ error: "invalid_body" }, 400, noStore());
  }
  if (!verifyPassword(password)) {
    return c.json({ error: "invalid_credentials" }, 401, noStore());
  }
  const token = await createSessionToken();
  const options = sessionCookieOptions(token, cookieSecureFromRequest(c.req.raw));
  setCookie(c, options.name, options.value, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
    maxAge: options.maxAge,
  });
  return c.json({ ok: true }, 200, noStore());
});

app.post("/api/auth/logout", async (c) => {
  const options = clearSessionCookieOptions(cookieSecureFromRequest(c.req.raw));
  deleteCookie(c, options.name, {
    path: options.path,
    secure: options.secure,
    sameSite: options.sameSite,
  });
  return c.json({ ok: true }, 200, noStore());
});

app.get("/api/data", async (c) => {
  await requireViewer(c);
  await ensureSeeded();
  const data = await loadAppData();
  return c.json(data, 200, noStore());
});

app.put("/api/data", async (c) => {
  await requireViewer(c);
  let body: AppData;
  try {
    body = (await c.req.json()) as AppData;
  } catch {
    return c.json({ error: "invalid_body" }, 400, noStore());
  }
  if (!body || !Array.isArray(body.breads) || !Array.isArray(body.formulas) || !Array.isArray(body.bakes)) {
    return c.json({ error: "invalid_body" }, 400, noStore());
  }
  const saved = await saveAppData(body);
  return c.json(saved, 200, noStore());
});

app.post("/api/data/reset", async (c) => {
  await requireViewer(c);
  const saved = await resetToSeed();
  return c.json(saved, 200, noStore());
});

app.get("/api/breads/:breadId/photos/:kind", async (c) => {
  await requireViewer(c);
  const kind = parsePhotoKind(c.req.param("kind"));
  const photo = await getPhoto(c.req.param("breadId"), kind);
  if (!photo) return c.body(null, 404);
  return new Response(new Uint8Array(photo.bytes), {
    status: 200,
    headers: {
      "content-type": photo.mime,
      "cache-control": "private, max-age=3600",
    },
  });
});

app.put("/api/breads/:breadId/photos/:kind", async (c) => {
  await requireViewer(c);
  const kind = parsePhotoKind(c.req.param("kind"));
  const breadId = c.req.param("breadId");
  const contentType = c.req.header("content-type") ?? "";

  let bytes: Buffer;
  let mime: string;

  if (contentType.includes("multipart/form-data")) {
    const form = await c.req.parseBody();
    const file = form.file;
    if (!(file instanceof File)) {
      return c.json({ error: "missing_file" }, 400, noStore());
    }
    mime = file.type || "application/octet-stream";
    if (!ALLOWED_MIME.has(mime)) {
      return c.json({ error: "unsupported_type" }, 400, noStore());
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_BYTES) {
      return c.json({ error: "invalid_size" }, 400, noStore());
    }
    bytes = buffer;
  } else {
    let body: { dataUrl?: unknown };
    try {
      body = (await c.req.json()) as { dataUrl?: unknown };
    } catch {
      return c.json({ error: "invalid_body" }, 400, noStore());
    }
    if (typeof body.dataUrl !== "string") {
      return c.json({ error: "invalid_body" }, 400, noStore());
    }
    const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(body.dataUrl);
    if (!match) return c.json({ error: "invalid_data_url" }, 400, noStore());
    mime = match[1];
    if (!ALLOWED_MIME.has(mime)) {
      return c.json({ error: "unsupported_type" }, 400, noStore());
    }
    bytes = Buffer.from(match[2].replace(/\s+/g, ""), "base64");
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
      return c.json({ error: "invalid_size" }, 400, noStore());
    }
  }

  const ok = await savePhoto(breadId, kind, bytes, mime);
  if (!ok) return c.json({ error: "not_found" }, 404, noStore());
  return c.json({ ok: true, kind }, 200, noStore());
});

app.delete("/api/breads/:breadId/photos/:kind", async (c) => {
  await requireViewer(c);
  const kind = parsePhotoKind(c.req.param("kind"));
  const ok = await deletePhoto(c.req.param("breadId"), kind);
  if (!ok) return c.json({ error: "not_found" }, 404, noStore());
  return c.json({ ok: true }, 200, noStore());
});

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ error: err.message }, err.status, noStore());
  }
  console.error(err);
  return c.json({ error: "internal_error" }, 500, noStore());
});

const distDir = join(process.cwd(), "dist");
if (existsSync(distDir)) {
  app.use("/assets/*", serveStatic({ root: "./dist" }));
  app.use("/icons/*", serveStatic({ root: "./dist" }));
  app.use("/favicon.svg", serveStatic({ root: "./dist" }));
  app.use("/apple-touch-icon.png", serveStatic({ root: "./dist" }));
  app.use("/manifest.webmanifest", serveStatic({ root: "./dist" }));
  app.use("/sw.js", serveStatic({ root: "./dist" }));
  app.use("/workbox-*.js", serveStatic({ root: "./dist" }));
  app.get("*", serveStatic({ root: "./dist", path: "index.html" }));
}

const port = Number(process.env.PORT ?? 3000);

async function boot() {
  // Migrations are also run from the container CMD; this is a safety net for local starts.
  if ((process.env.DATABASE_URL?.trim() ?? "") !== "") {
    try {
      await ensureSeeded();
    } catch (error) {
      console.error("startup seed check failed:", error);
    }
  }
  serve({ fetch: app.fetch, port, hostname: "0.0.0.0" }, () => {
    console.log(`crust-me listening on :${port}`);
  });
}

boot().catch((error) => {
  console.error("fatal startup error:", error);
  process.exit(1);
});
