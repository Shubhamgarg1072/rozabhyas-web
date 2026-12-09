import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { server, TEST_API_BASE } from "@/mocks/server";
import { ApiError, configureAuth, request, toErrorMessage } from "./client";

const schema = z.object({ value: z.number() });
const url = `${TEST_API_BASE}/thing`;

afterEach(() =>
  configureAuth({ getToken: () => null, onUnauthorized: () => {} }),
);

describe("request", () => {
  it("unwraps the data envelope", async () => {
    server.use(http.get(url, () => HttpResponse.json({ data: { value: 1 } })));
    await expect(request("/thing", schema)).resolves.toEqual({ value: 1 });
  });

  it("sends the bearer token and json body", async () => {
    configureAuth({ getToken: () => "abc", onUnauthorized: () => {} });
    let auth: string | null = null;
    let body: unknown;
    server.use(
      http.post(url, async ({ request }) => {
        auth = request.headers.get("Authorization");
        body = await request.json();
        return HttpResponse.json({ data: { value: 2 } });
      }),
    );
    await request("/thing", schema, { method: "POST", body: { a: 1 } });
    expect(auth).toBe("Bearer abc");
    expect(body).toEqual({ a: 1 });
  });

  it("turns an error envelope into ApiError", async () => {
    server.use(
      http.get(url, () =>
        HttpResponse.json(
          { error: { code: "NOPE", message: "Not allowed" } },
          { status: 403 },
        ),
      ),
    );
    const err = await request("/thing", schema).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 403,
      code: "NOPE",
      message: "Not allowed",
    });
  });

  it("handles an http error without an envelope", async () => {
    server.use(http.get(url, () => new HttpResponse("oops", { status: 502 })));
    await expect(request("/thing", schema)).rejects.toMatchObject({
      status: 502,
      code: "HTTP_ERROR",
    });
  });

  it("rejects a response that breaks the contract", async () => {
    server.use(
      http.get(url, () => HttpResponse.json({ data: { value: "1" } })),
    );
    await expect(request("/thing", schema)).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("calls onUnauthorized on 401", async () => {
    const onUnauthorized = vi.fn();
    configureAuth({ getToken: () => "old", onUnauthorized });
    server.use(
      http.get(url, () =>
        HttpResponse.json(
          { error: { code: "UNAUTHORIZED", message: "Expired" } },
          { status: 401 },
        ),
      ),
    );
    await expect(request("/thing", schema)).rejects.toMatchObject({
      status: 401,
    });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("maps a network failure to NETWORK_ERROR", async () => {
    server.use(http.get(url, () => HttpResponse.error()));
    await expect(request("/thing", schema)).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
  });
});

describe("toErrorMessage", () => {
  it("uses the ApiError message, generic text otherwise", () => {
    expect(toErrorMessage(new ApiError(400, "X", "Bad input"))).toBe(
      "Bad input",
    );
    expect(toErrorMessage(new Error("internal detail"))).toBe(
      "Something went wrong. Please try again.",
    );
  });
});
