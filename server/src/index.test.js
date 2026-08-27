import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

process.env.NODE_ENV = "test";
const tmp = mkdtempSync(join(tmpdir(), "speedlink-test-"));
process.env.DATABASE_PATH = join(tmp, "test.db");

const { app } = await import("./index.js");

let server;
let base;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      base = `http://localhost:${server.address().port}`;
      resolve();
    });
  });
});

after(() => {
  server?.close();
  rmSync(tmp, { recursive: true, force: true });
});

test("health endpoint reports ok", async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("plans are seeded", async () => {
  const res = await fetch(`${base}/api/plans`);
  const plans = await res.json();
  assert.ok(plans.length >= 3);
  assert.ok(plans.every((p) => typeof p.speedMbps === "number"));
});

test("can create a subscriber and see it in stats", async () => {
  const plans = await (await fetch(`${base}/api/plans`)).json();
  const plan = plans[0];

  const before = await (await fetch(`${base}/api/stats`)).json();

  const res = await fetch(`${base}/api/subscribers`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Test User", email: "test.user@example.com", planId: plan.id }),
  });
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.email, "test.user@example.com");
  assert.equal(created.planName, plan.name);

  const after = await (await fetch(`${base}/api/stats`)).json();
  assert.equal(after.subscribers, before.subscribers + 1);
});

test("duplicate subscriber email is rejected", async () => {
  const plans = await (await fetch(`${base}/api/plans`)).json();
  const res = await fetch(`${base}/api/subscribers`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: "Dup", email: "test.user@example.com", planId: plans[0].id }),
  });
  assert.equal(res.status, 409);
});
