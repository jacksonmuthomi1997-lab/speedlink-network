async function request(path, options) {
  const res = await fetch(`/api${path}`, {
    headers: { "content-type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  stats: () => request("/stats"),
  plans: () => request("/plans"),
  subscribers: () => request("/subscribers"),
  addSubscriber: (payload) =>
    request("/subscribers", { method: "POST", body: JSON.stringify(payload) }),
  setSubscriberStatus: (id, status) =>
    request(`/subscribers/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  removeSubscriber: (id) => request(`/subscribers/${id}`, { method: "DELETE" }),
};
