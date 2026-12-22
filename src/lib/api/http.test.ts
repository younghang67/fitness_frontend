import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ApiError, requestJson } from "./http.ts";

describe("requestJson HTTP client", () => {
  it("attaches JSON headers, bearer token, and query params", async () => {
    let capturedUrl = "";
    let capturedHeaders: Record<string, string> = {};

    const mockFetch: typeof fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      return new Response(JSON.stringify({ data: { id: 1 } }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const result = await requestJson<{ data: { id: number } }>("/goals", {
      method: "GET",
      token: "test-token",
      query: { type: "weight", status: "active", empty: "" },
      baseUrl: "http://127.0.0.1:8000/api/v1",
      fetchImpl: mockFetch,
    });

    assert.deepEqual(result, { data: { id: 1 } });
    assert.equal(capturedUrl, "http://127.0.0.1:8000/api/v1/goals?type=weight&status=active");
    assert.equal(capturedHeaders.Accept, "application/json");
    assert.equal(capturedHeaders.Authorization, "Bearer test-token");
  });

  it("handles 204 No Content responses", async () => {
    const mockFetch: typeof fetch = async () => new Response(null, { status: 204 });

    const result = await requestJson<void>("/auth/logout", {
      method: "POST",
      token: "test-token",
      baseUrl: "http://127.0.0.1:8000/api/v1",
      fetchImpl: mockFetch,
    });

    assert.equal(result, undefined);
  });

  it("throws ApiError with Laravel 422 field validation errors", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify({
          message: "The email has already been taken.",
          errors: { email: ["The email has already been taken."] },
        }),
        { status: 422, headers: { "content-type": "application/json" } }
      );

    await assert.rejects(
      () =>
        requestJson("/auth/register", {
          method: "POST",
          body: { email: "alex@example.com" },
          baseUrl: "http://127.0.0.1:8000/api/v1",
          fetchImpl: mockFetch,
        }),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 422);
        assert.equal(error.message, "The email has already been taken.");
        assert.deepEqual(error.errors, { email: ["The email has already been taken."] });
        return true;
      }
    );
  });

  it("sends JSON body on DELETE requests (e.g. OTP deletion confirmation)", async () => {
    let capturedMethod = "";
    let capturedHeaders: Record<string, string> = {};
    let capturedBody = "";

    const mockFetch: typeof fetch = async (_input, init) => {
      capturedMethod = String(init?.method ?? "");
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      capturedBody = String(init?.body ?? "");
      return new Response(null, { status: 204 });
    };

    const result = await requestJson<void>("/users/5", {
      method: "DELETE",
      token: "admin-token",
      body: { otp: "739204" },
      baseUrl: "http://127.0.0.1:8000/api/v1",
      fetchImpl: mockFetch,
    });

    assert.equal(result, undefined);
    assert.equal(capturedMethod, "DELETE");
    assert.equal(capturedHeaders["Content-Type"], "application/json");
    assert.equal(capturedHeaders.Authorization, "Bearer admin-token");
    assert.deepEqual(JSON.parse(capturedBody), { otp: "739204" });
  });

  it("throws friendly 503 ApiError when backend is unreachable", async () => {
    const mockFetch: typeof fetch = async () => {
      throw new TypeError("fetch failed");
    };

    await assert.rejects(
      () =>
        requestJson("/auth/me", {
          token: "abc",
          baseUrl: "http://127.0.0.1:8000/api/v1",
          fetchImpl: mockFetch,
        }),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 503);
        assert.match(error.message, /Unable to connect to the Fitness API/);
        return true;
      }
    );
  });
});
