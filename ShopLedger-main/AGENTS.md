# Repository Guidelines

## Project Structure & Module Organization

The application lives in `ShopLedger-main/`. `server.js` creates the Express app and mounts the API routes in `routes/` (`products.js`, `orders.js`, `customers.js`, and `reports.js`). Shared business logic is in `lib/`, including pricing, GST, coupons, inventory, orders, Khata ledger, invoices, and JSON persistence. The browser client is under `public/`; runtime data is stored in `data/db.json`; architectural documentation belongs in `docs/`.

There is currently no test directory or test framework configured.

## Build, Test, and Development Commands

Run commands from `ShopLedger-main/`:

```powershell
npm install       # Install package.json dependencies
npm start         # Start the Express server on port 3000 by default
npm test          # Currently the placeholder command; no tests are configured
```

Set `PORT` in the environment to use another port. Do not start the server or install dependencies during read-only investigation tasks.

## Coding Style & Naming Conventions

Use the existing CommonJS JavaScript style: two-space indentation, semicolons, single-quoted strings, and `var` for consistency with the current codebase. Use lower-case filenames such as `pricing.js`; use descriptive camelCase function and variable names. Keep route handlers thin and put reusable business rules in `lib/`. Preserve the existing JSON shape when editing `data/db.json`.

All UI work must use Frext Sans as the sole global font. Load `https://cdn.jsdelivr.net/gh/frexttech/frext-sans@main/css/frext-sans.css` and apply `font-family: var(--font-frext)` globally.

## Testing Guidelines

No automated tests or coverage requirements are currently present. For changes affecting checkout, GST, coupons, inventory, Khata, or invoices, manually exercise the relevant API path and verify persisted changes and invoice totals. Add focused tests before relying on behavior changes in production.

## Security & Configuration

Do not commit credentials, admin keys, or production data. Treat `config.js` and `data/db.json` as sensitive; prefer environment variables for secrets and make persistence updates carefully.

## Commits & Pull Requests

No Git history is available in this checkout, so no repository-specific commit convention could be verified. Use concise imperative subjects (for example, `Fix invoice GST calculation`). Pull requests should explain the behavior change, list verification steps, identify data/schema impacts, and include screenshots for UI changes.
