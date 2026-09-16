# Speedlink Network

Fiber and wireless internet site for Speedlink Network, including a public marketing site, support form, customer login, billing (invoices + M-Pesa), and JSON APIs.

## What was broken

Unmatched API routes and domain errors were coming back as **HTTP 500 Internal Server Error**.

The typical Express-style handler did this:

```js
const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
```

A `notFound` middleware set `err.status = 404` but never called `res.status(404)`. Because `res.statusCode` was still 200, every missing route was rewritten to 500. Invalid JSON and validation failures could follow the same path.

## What changed

- HTTP status is taken from `err.status` / `err.statusCode` first (`lib/http.ts`).
- Missing plans and unknown API paths return **404**.
- Bad request bodies return **400**.
- Failed logins return **401**.
- Unexpected exceptions still return 500, with a generic message in production.
- Pages have a real 404 screen instead of a blank server error.

## Run locally

```bash
npm install
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Demo login: `customer@speedlink.network` / `speedlink`.

Customer billing lives at `/billing`. The demo account (`SL-20418`, Home 100) has an open September invoice of **KES 3,499**, payable with a simulated M-Pesa STK push.

## API

| Method | Path | Expected success | Expected failure |
| --- | --- | --- | --- |
| GET | `/api/health` | 200 | — |
| GET | `/api/plans` | 200 | — |
| GET | `/api/plans/:id` | 200 | 404 if the plan does not exist |
| POST | `/api/contact` | 201 | 400 if the body is invalid |
| POST | `/api/auth/login` | 200 | 400/401 |
| GET | `/api/billing` | 200 | 404 if the account does not exist |
| POST | `/api/billing/pay` | 200 | 400 invalid body, 404 missing invoice, 409 already paid |
| * | `/api/*` unknown | — | 404 |
