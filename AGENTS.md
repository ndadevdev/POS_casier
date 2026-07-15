# AGENTS.md

## Project

Node.js/Express app integrating **Xendit payment gateway** (Indonesian payment processor).  
Supports Virtual Account (BCA, BNI, BRI, Mandiri, etc.), QRIS, and E-Wallet (OVO, DANA, ShopeePay, GoPay, LinkAja).

## Setup

- Runtime: Node.js v24. Package manager: npm.
- Install: `npm install`
- Start: `npm start` or `npm run dev` (with `--watch`)
- No linter, formatter, typechecker, or test framework.
- No CI / pre-commit hooks.
- `.env` is required (not committed). API key from `secret_api_key.csv`.

## Xendit integration

- Auth: Basic auth — `base64(API_KEY + ':')` in `Authorization` header.
- Base URL: `https://api.xendit.co` (production). Sandbox uses same URL with test API key (`xnd_development_...`).
- VA: `POST /virtual_accounts` — channel codes like `BCA_VIRTUAL_ACCOUNT`, `BNI_VIRTUAL_ACCOUNT`, etc.
- QRIS: `POST /qr_codes` — dynamic QR with amount.
- E-Wallet: `POST /ewallets` — returns checkout URL in `actions.desktop_web_checkout_url`.
- Debug endpoint: `GET /api/debug/ping` — tests API key connectivity.
- API key in `.env`: `XENDIT_API_KEY`. Starts with `xnd_development_` for sandbox.

## Architecture

- `server.js` — Single-file Express server. Routes, Xendit API calls, in-memory order store (`orders` object). No DB.
- `views/index.html` — Product listing + customer form + checkout flow.
- `views/payment.html` — Payment method selection + VA/QRIS/redirect display.
- `views/success.html` — Post-payment callback target.
- Orders stored in memory only — lost on restart.

## Key gotchas

- Xendit channel codes use full format: `BCA_VIRTUAL_ACCOUNT` (not just `BCA`).
- Express v5 is used (`express@5.2.1`) — route error handling differs from v4.
- `PORT` defaults to `3000`. `BASE_URL` must match for callbacks.
- QRIS shows inline QR image. E-Wallet redirects to checkout page. VA shows account number.
- `XENDIT_API_KEY` must start with `xnd_development_` for sandbox testing.

## To test

1. API key is in `secret_api_key.csv` (already in `.env`)
2. Run `npm start`
3. Open `http://localhost:3000`, fill form, select payment method, click "Bayar"
4. Debug: `http://localhost:3000/api/debug/ping` to verify API key works
