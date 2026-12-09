import { describe, expect, it } from "vitest";
import { ApiError } from "@/api/client";
import { createQueryClient } from "./queryClient";

const retry = createQueryClient().getDefaultOptions().queries?.retry as (
  failureCount: number,
  error: unknown,
) => boolean;

describe("query retry rule", () => {
  it("does not retry client errors", () => {
    expect(retry(0, new ApiError(400, "BAD_REQUEST", "x"))).toBe(false);
    expect(retry(0, new ApiError(404, "NOT_FOUND", "x"))).toBe(false);
  });

  it("retries server and network errors twice", () => {
    const serverError = new ApiError(503, "UNAVAILABLE", "x");
    expect(retry(0, serverError)).toBe(true);
    expect(retry(1, serverError)).toBe(true);
    expect(retry(2, serverError)).toBe(false);
    expect(retry(0, new TypeError("Failed to fetch"))).toBe(true);
  });

  it("never retries mutations", () => {
    expect(createQueryClient().getDefaultOptions().mutations?.retry).toBe(
      false,
    );
  });
});
