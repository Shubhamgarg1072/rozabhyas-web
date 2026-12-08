import { z } from "zod";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type AuthHooks = {
  getToken: () => string | null;
  onUnauthorized: () => void;
};

// set from main.tsx so the client doesn't depend on the auth store
let auth: AuthHooks = { getToken: () => null, onUnauthorized: () => {} };

export function configureAuth(hooks: AuthHooks) {
  auth = hooks;
}

const errorEnvelope = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  { method = "GET", body, signal }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = auth.getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    // let react-query see its own cancellations
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the server. Check your connection and try again.",
    );
  }

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401) auth.onUnauthorized();
    const parsed = errorEnvelope.safeParse(json);
    if (parsed.success) {
      throw new ApiError(
        res.status,
        parsed.data.error.code,
        parsed.data.error.message,
      );
    }
    throw new ApiError(
      res.status,
      "HTTP_ERROR",
      `Request failed with status ${res.status}.`,
    );
  }

  const data =
    json !== null && typeof json === "object" && "data" in json
      ? json.data
      : undefined;
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    if (import.meta.env.DEV) console.error(path, parsed.error.issues);
    throw new ApiError(
      res.status,
      "INVALID_RESPONSE",
      "The server sent an unexpected response.",
    );
  }
  return parsed.data;
}

export function toErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  return "Something went wrong. Please try again.";
}
