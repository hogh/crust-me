const COOKIE_NAME = "crust_session";
const DEFAULT_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

export type SessionViewer = {
  verified: true;
  simulated: boolean;
  name: string;
  kind: "person";
};

type SessionPayload = {
  name: string;
  exp: number;
};

function readEnv(name: string): string {
  return String(process.env[name] ?? "").trim();
}

function sessionSecret(): string {
  return readEnv("SESSION_SECRET");
}

function authPassword(): string {
  return readEnv("AUTH_PASSWORD");
}

function displayName(): string {
  return readEnv("AUTH_DISPLAY_NAME") || "Baker";
}

export function isAuthConfigured(): boolean {
  return authPassword() !== "" && sessionSecret() !== "";
}

export function isDevAuthOpen(): boolean {
  return process.env.NODE_ENV !== "production" && !isAuthConfigured();
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signPayload(payload: string, secret: string): Promise<string> {
  const key = await hmacKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return base64UrlEncode(new Uint8Array(signature));
}

async function verifyPayload(payload: string, signature: string, secret: string): Promise<boolean> {
  const key = await hmacKey(secret);
  const sigBytes = base64UrlDecode(signature);
  if (!sigBytes) return false;
  return crypto.subtle.verify("HMAC", key, sigBytes, new TextEncoder().encode(payload));
}

function timingSafeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  const len = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < len; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

export async function createSessionToken(name = displayName()): Promise<string> {
  const secret = sessionSecret();
  if (secret === "") throw new Error("SESSION_SECRET is not set");
  const payload: SessionPayload = {
    name,
    exp: Math.floor(Date.now() / 1000) + DEFAULT_TTL_SECONDS,
  };
  const body = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await signPayload(body, secret);
  return `${body}.${signature}`;
}

export async function readSessionToken(token: string | undefined | null): Promise<SessionViewer | null> {
  if (!token || !token.includes(".")) return null;
  const secret = sessionSecret();
  if (secret === "") return null;
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  if (!(await verifyPayload(body, signature, secret))) return null;
  const bytes = base64UrlDecode(body);
  if (!bytes) return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(bytes)) as SessionPayload;
    if (
      typeof payload.name !== "string" ||
      payload.name === "" ||
      typeof payload.exp !== "number" ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return {
      verified: true,
      simulated: false,
      name: payload.name,
      kind: "person",
    };
  } catch {
    return null;
  }
}

export function verifyPassword(password: string): boolean {
  const expected = authPassword();
  if (expected === "") return false;
  return timingSafeEqual(password, expected);
}

export function sessionCookieName(): string {
  return COOKIE_NAME;
}

export function cookieSecureFromRequest(request?: Request): boolean {
  const proto = request?.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (proto === "https") return true;
  if (proto === "http") return false;
  return process.env.NODE_ENV === "production";
}

export function sessionCookieOptions(
  token: string,
  secure = cookieSecureFromRequest(),
): {
  name: string;
  value: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
} {
  return {
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: DEFAULT_TTL_SECONDS,
  };
}

export function clearSessionCookieOptions(
  secure = cookieSecureFromRequest(),
): {
  name: string;
  value: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
} {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
}

export function devViewer(): SessionViewer {
  return {
    verified: true,
    simulated: true,
    name: "Dev Baker",
    kind: "person",
  };
}
