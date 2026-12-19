# ShopLedger

ShopLedger is a Node/Express point-of-sale application for retail and wholesale billing. It manages products and inventory, customer Khata credit accounts, GST calculations, coupons, order history, reports, and printable tax invoices.

## Run locally

From `ShopLedger-main/`:

```powershell
npm install
npm start
```

The server listens on port `3000` by default. Set the `PORT` environment variable to use another port, then open `http://localhost:3000`.

## Architecture

The browser UI is served from `public/`. Requests flow through the Express entry point and API routers:

```text
server.js -> routes/ -> lib/ -> data/db.json
```

`server.js` serves the UI and mounts the routers in `routes/`. Business logic is organized in `lib/` for orders, inventory, pricing, coupons, GST, invoices, Khata, reports, and persistence. `lib/store.js` reads and writes the JSON database at `data/db.json`.

## Tests

Run the full test suite with:

```powershell
node --test
```

## Bugs fixed in this session

- Corrected chronological order sorting and date-range filtering for `DD/MM/YYYY` dates.
- Fixed exact-stock ordering and cancellation inventory restoration.
- Validated numeric Khata settlements and rejected overpayments.
- Added GST rate validation and HSN prefix matching.
- Excluded pending orders from revenue metrics and expanded GST reconciliation checks.
- Hardened coupon discount validation for invalid amounts and configuration values.
- Aligned printable invoice totals with checkout pricing, GST slabs, and coupon caps.
