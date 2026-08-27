import express from "express";
import cors from "cors";
import { db, initSchema, seedIfEmpty } from "./db.js";

initSchema();
seedIfEmpty();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = Number(process.env.PORT ?? 4000);

function planRow(row) {
  return {
    id: row.id,
    name: row.name,
    speedMbps: row.speed_mbps,
    priceUsd: row.price_usd,
    active: Boolean(row.active),
  };
}

function subscriberRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    planId: row.plan_id,
    planName: row.plan_name,
    speedMbps: row.speed_mbps,
    status: row.status,
    createdAt: row.created_at,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "speedlink-network", time: new Date().toISOString() });
});

app.get("/api/stats", (_req, res) => {
  const subscribers = db.prepare("SELECT COUNT(*) AS n FROM subscribers").get().n;
  const activeSubscribers = db
    .prepare("SELECT COUNT(*) AS n FROM subscribers WHERE status = 'active'")
    .get().n;
  const plans = db.prepare("SELECT COUNT(*) AS n FROM plans WHERE active = 1").get().n;
  const mrr = db
    .prepare(
      `SELECT COALESCE(SUM(p.price_usd), 0) AS total
       FROM subscribers s JOIN plans p ON p.id = s.plan_id
       WHERE s.status = 'active'`
    )
    .get().total;
  res.json({ subscribers, activeSubscribers, plans, monthlyRevenueUsd: Number(mrr.toFixed(2)) });
});

app.get("/api/plans", (_req, res) => {
  const rows = db.prepare("SELECT * FROM plans ORDER BY speed_mbps ASC").all();
  res.json(rows.map(planRow));
});

app.post("/api/plans", (req, res) => {
  const { name, speedMbps, priceUsd } = req.body ?? {};
  if (!name || typeof speedMbps !== "number" || typeof priceUsd !== "number") {
    return res
      .status(400)
      .json({ error: "name (string), speedMbps (number) and priceUsd (number) are required" });
  }
  try {
    const info = db
      .prepare("INSERT INTO plans (name, speed_mbps, price_usd, active) VALUES (?, ?, ?, 1)")
      .run(name, speedMbps, priceUsd);
    const row = db.prepare("SELECT * FROM plans WHERE id = ?").get(info.lastInsertRowid);
    res.status(201).json(planRow(row));
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "A plan with that name already exists" });
    }
    throw err;
  }
});

const subscriberSelect = `
  SELECT s.*, p.name AS plan_name, p.speed_mbps AS speed_mbps
  FROM subscribers s JOIN plans p ON p.id = s.plan_id
`;

app.get("/api/subscribers", (_req, res) => {
  const rows = db.prepare(`${subscriberSelect} ORDER BY s.created_at DESC, s.id DESC`).all();
  res.json(rows.map(subscriberRow));
});

app.post("/api/subscribers", (req, res) => {
  const { name, email, planId } = req.body ?? {};
  if (!name || !email || typeof planId !== "number") {
    return res
      .status(400)
      .json({ error: "name (string), email (string) and planId (number) are required" });
  }
  const plan = db.prepare("SELECT id FROM plans WHERE id = ? AND active = 1").get(planId);
  if (!plan) {
    return res.status(400).json({ error: "planId does not reference an active plan" });
  }
  try {
    const info = db
      .prepare("INSERT INTO subscribers (name, email, plan_id, status) VALUES (?, ?, ?, 'active')")
      .run(name, email, planId);
    const row = db.prepare(`${subscriberSelect} WHERE s.id = ?`).get(info.lastInsertRowid);
    res.status(201).json(subscriberRow(row));
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "A subscriber with that email already exists" });
    }
    throw err;
  }
});

app.patch("/api/subscribers/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body ?? {};
  const allowed = ["active", "suspended", "cancelled"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${allowed.join(", ")}` });
  }
  const info = db.prepare("UPDATE subscribers SET status = ? WHERE id = ?").run(status, id);
  if (info.changes === 0) return res.status(404).json({ error: "subscriber not found" });
  const row = db.prepare(`${subscriberSelect} WHERE s.id = ?`).get(id);
  res.json(subscriberRow(row));
});

app.delete("/api/subscribers/:id", (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare("DELETE FROM subscribers WHERE id = ?").run(id);
  if (info.changes === 0) return res.status(404).json({ error: "subscriber not found" });
  res.status(204).end();
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`SpeedLink API listening on http://localhost:${PORT}`);
  });
}

export { app };
