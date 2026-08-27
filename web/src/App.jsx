import { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";

const STATUS_STYLES = {
  active: "badge badge--active",
  suspended: "badge badge--suspended",
  cancelled: "badge badge--cancelled",
};

function StatCard({ label, value, hint }) {
  return (
    <div className="stat-card">
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
      {hint ? <span className="stat-card__hint">{hint}</span> : null}
    </div>
  );
}

export default function App() {
  const [stats, setStats] = useState(null);
  const [plans, setPlans] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", planId: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const [s, p, subs] = await Promise.all([
      api.stats(),
      api.plans(),
      api.subscribers(),
    ]);
    setStats(s);
    setPlans(p);
    setSubscribers(subs);
    setForm((f) => ({ ...f, planId: f.planId || String(p[0]?.id ?? "") }));
  }

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);

  const planById = useMemo(
    () => Object.fromEntries(plans.map((p) => [p.id, p])),
    [plans]
  );

  async function handleAdd(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.addSubscriber({
        name: form.name.trim(),
        email: form.email.trim(),
        planId: Number(form.planId),
      });
      setForm({ name: "", email: "", planId: String(plans[0]?.id ?? "") });
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function cycleStatus(sub) {
    const next =
      sub.status === "active"
        ? "suspended"
        : sub.status === "suspended"
        ? "cancelled"
        : "active";
    setError("");
    try {
      await api.setSubscriberStatus(sub.id, next);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(sub) {
    setError("");
    try {
      await api.removeSubscriber(sub.id);
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="page">
      <header className="page__header">
        <div className="brand">
          <span className="brand__mark">◎</span>
          <div>
            <h1>SpeedLink Network</h1>
            <p>Fiber plan &amp; subscriber operations</p>
          </div>
        </div>
      </header>

      {error ? <div className="alert">{error}</div> : null}

      <section className="stats">
        <StatCard label="Active subscribers" value={stats?.activeSubscribers ?? "—"} />
        <StatCard label="Total subscribers" value={stats?.subscribers ?? "—"} />
        <StatCard label="Active plans" value={stats?.plans ?? "—"} />
        <StatCard
          label="Monthly revenue"
          value={stats ? `$${stats.monthlyRevenueUsd.toFixed(2)}` : "—"}
          hint="From active subscriptions"
        />
      </section>

      <div className="grid">
        <section className="card">
          <h2>Provision a subscriber</h2>
          <form className="form" onSubmit={handleAdd}>
            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Jane Wanjiru"
              />
            </label>
            <label>
              Email
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </label>
            <label>
              Plan
              <select
                value={form.planId}
                onChange={(e) => setForm({ ...form, planId: e.target.value })}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.speedMbps} Mbps (${p.priceUsd.toFixed(2)})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={busy}>
              {busy ? "Provisioning…" : "Provision subscriber"}
            </button>
          </form>
        </section>

        <section className="card card--wide">
          <h2>Subscribers</h2>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Plan</th>
                <th>Status</th>
                <th className="table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table__empty">
                    No subscribers yet.
                  </td>
                </tr>
              ) : (
                subscribers.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.name}</td>
                    <td>{sub.email}</td>
                    <td>
                      {sub.planName}
                      <span className="muted"> · {planById[sub.planId]?.speedMbps ?? sub.speedMbps} Mbps</span>
                    </td>
                    <td>
                      <span className={STATUS_STYLES[sub.status]}>{sub.status}</span>
                    </td>
                    <td className="table__actions">
                      <button className="link" onClick={() => cycleStatus(sub)}>
                        Cycle status
                      </button>
                      <button className="link link--danger" onClick={() => remove(sub)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>

      <footer className="page__footer">
        <span>SpeedLink Network dashboard</span>
        <span className="muted">API proxied at /api</span>
      </footer>
    </div>
  );
}
