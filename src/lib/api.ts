import type { AppData } from "../types";

export type MeResponse =
  | {
      authenticated: true;
      authConfigured: boolean;
      name: string;
      simulated: boolean;
    }
  | {
      authenticated: false;
      authConfigured: boolean;
    };

async function parseJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `request_failed_${res.status}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchMe(): Promise<MeResponse> {
  const res = await fetch("/api/me", { credentials: "same-origin" });
  return parseJson<MeResponse>(res);
}

export async function login(password: string): Promise<void> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password }),
  });
  await parseJson<{ ok: true }>(res);
}

export async function logout(): Promise<void> {
  const res = await fetch("/api/auth/logout", {
    method: "POST",
    credentials: "same-origin",
  });
  await parseJson<{ ok: true }>(res);
}

export async function fetchData(): Promise<AppData> {
  const res = await fetch("/api/data", { credentials: "same-origin" });
  return parseJson<AppData>(res);
}

export async function saveData(data: AppData): Promise<AppData> {
  const res = await fetch("/api/data", {
    method: "PUT",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  return parseJson<AppData>(res);
}

export async function resetSampleData(): Promise<AppData> {
  const res = await fetch("/api/data/reset", {
    method: "POST",
    credentials: "same-origin",
  });
  return parseJson<AppData>(res);
}

export function photoUrl(breadId: string, kind: "crust" | "crumb", cacheKey?: string | number): string {
  const bust = cacheKey != null ? `?v=${encodeURIComponent(String(cacheKey))}` : "";
  return `/api/breads/${encodeURIComponent(breadId)}/photos/${kind}${bust}`;
}

export async function uploadPhoto(
  breadId: string,
  kind: "crust" | "crumb",
  file: File,
): Promise<void> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(`/api/breads/${encodeURIComponent(breadId)}/photos/${kind}`, {
    method: "PUT",
    credentials: "same-origin",
    body,
  });
  await parseJson<{ ok: true }>(res);
}

export async function removePhoto(breadId: string, kind: "crust" | "crumb"): Promise<void> {
  const res = await fetch(`/api/breads/${encodeURIComponent(breadId)}/photos/${kind}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  await parseJson<{ ok: true }>(res);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("read_failed"));
    reader.readAsDataURL(file);
  });
}
