import assert from "node:assert/strict";
import { describe, it } from "node:test";

const BASE = process.env.SPEEDLINK_BASE_URL;

describe("live API status codes", { skip: !BASE }, () => {
  async function probe(path: string, init?: RequestInit) {
    const response = await fetch(`${BASE}${path}`, init);
    const body = await response.json().catch(() => ({}));
    return { status: response.status, body };
  }

  it("health is 200", async () => {
    const { status, body } = await probe("/api/health");
    assert.equal(status, 200);
    assert.equal(body.status, "ok");
  });

  it("unknown plan is 404 not 500", async () => {
    const { status } = await probe("/api/plans/does-not-exist");
    assert.equal(status, 404);
  });

  it("unknown API path is 404 not 500", async () => {
    const { status } = await probe("/api/this-route-is-missing");
    assert.equal(status, 404);
  });

  it("invalid contact JSON is 400 not 500", async () => {
    const { status } = await probe("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    });
    assert.equal(status, 400);
  });

  it("bad login is 401 not 500", async () => {
    const { status } = await probe("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "nobody@example.com", password: "wrong" }),
    });
    assert.equal(status, 401);
  });

  it("billing for an unknown account is 404 not 500", async () => {
    const { status } = await probe("/api/billing?account=SL-00000");
    assert.equal(status, 404);
  });

  it("billing pay with invalid JSON is 400 not 500", async () => {
    const { status } = await probe("/api/billing/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "not-json",
    });
    assert.equal(status, 400);
  });
});
