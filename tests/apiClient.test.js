import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import axios, { AxiosError } from "axios";
import { normalizeApiError } from "../src/services/apiError.js";

const storage = new Map();
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  },
});

let respond;
axios.defaults.adapter = (config) => respond(config);
const { default: apiClient } = await import("../src/services/apiClient.js");

beforeEach(() => {
  storage.clear();
  storage.set("quickfood_session", "example-session");
  storage.set("accessToken", "expired");
  storage.set("refreshToken", "refresh");
});

function reject(config, status, data) {
  throw new AxiosError("Request failed", "ERR_BAD_REQUEST", config, undefined, { status, data });
}

test("preserves several violations on the same field and a nested field", () => {
  const fields = [
    { field: "password", code: "NOT_BLANK", message: "Password is required" },
    { field: "password", code: "SIZE", message: "Password is too short" },
    { field: "items[0].quantity", code: "POSITIVE", message: "Quantity must be positive" },
  ];
  const failure = normalizeApiError({ response: {
    status: 400,
    data: { detail: "Invalid input", code: "SYS_400", errors: fields },
  } });
  assert.deepEqual(failure.errors, fields);
  assert.equal(failure.message, "Invalid input");
});

test("reports a problem without field errors and falls back to the trace header", () => {
  const failure = normalizeApiError({ response: {
    status: 409,
    data: { code: "ORDER_ITEM_UNAVAILABLE", detail: "A menu item is no longer available", errors: [] },
    headers: { "x-trace-id": "example-trace" },
  } });
  assert.deepEqual(failure.errors, []);
  assert.equal(failure.code, "ORDER_ITEM_UNAVAILABLE");
  assert.equal(failure.message, "A menu item is no longer available");
  assert.equal(failure.traceId, "example-trace");
});

test("incorrect credentials do not attach an existing token or trigger refresh", async () => {
  const calls = [];
  respond = (config) => {
    calls.push(config.url);
    assert.ok(!config.headers.get("Authorization"));
    return reject(config, 401, { code: "AUTH_004", detail: "Invalid username, email or password" });
  };
  await assert.rejects(apiClient.post("/auth/login", {}), { status: 401, code: "AUTH_004" });
  assert.deepEqual(calls, ["/auth/login"]);
});

test("parallel expired requests share one refresh before retrying", async () => {
  let refreshCount = 0;
  let attempts = 0;
  respond = async (config) => {
    if (config.url === "/auth/refresh") {
      refreshCount++;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return { data: { success: true, data: { token: "new-token", refreshToken: "new-refresh" } } };
    }
    attempts++;
    if (config.headers.get("Authorization") === "Bearer expired") {
      return reject(config, 401, { code: "AUTH_006" });
    }
    assert.equal(config.headers.get("Authorization"), "Bearer new-token");
    return { data: { success: true, data: config.url } };
  };
  const results = await Promise.all([apiClient.get("/auth/me"), apiClient.get("/users/me")]);
  assert.deepEqual(results.map((result) => result.data), ["/auth/me", "/users/me"]);
  assert.equal(refreshCount, 1);
  assert.equal(attempts, 4);
});
