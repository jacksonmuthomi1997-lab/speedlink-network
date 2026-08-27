import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError, notFound, statusFromError } from "../lib/http.ts";
import { authenticate } from "../lib/auth.ts";
import { getPlan, PLANS } from "../lib/plans.ts";

describe("statusFromError", () => {
  it("uses err.status so a 404 is not promoted to 500", () => {
    const error = notFound("Plan");
    assert.equal(error.status, 404);
    assert.equal(statusFromError(error), 404);
  });

  it("accepts Express-style statusCode", () => {
    const error = Object.assign(new Error("nope"), { statusCode: 401 });
    assert.equal(statusFromError(error), 401);
  });

  it("defaults unknown failures to 500", () => {
    assert.equal(statusFromError(new Error("boom")), 500);
    assert.equal(statusFromError("boom"), 500);
  });

  it("ignores invalid status values", () => {
    const error = new HttpError(200, "should not leak a success code as an error");
    error.status = 200;
    assert.equal(statusFromError(error), 500);
  });
});

describe("domain helpers", () => {
  it("finds a real plan and not a missing one", () => {
    assert.equal(PLANS.length, 4);
    assert.equal(getPlan("home-100")?.name, "Home 100");
    assert.equal(getPlan("missing"), undefined);
  });

  it("authenticates only the demo customer", () => {
    assert.ok(authenticate("customer@speedlink.network", "speedlink"));
    assert.equal(authenticate("nobody@example.com", "speedlink"), null);
  });
});
