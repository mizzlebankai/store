# Paystack checkout setup

## Vercel configuration

1. Push the project to a GitHub repository, then import that repository into Vercel. The static HTML pages and `/api` serverless functions are detected automatically; no `vercel.json` or build command is required.
2. Create a Neon Postgres database, or add one through Vercel's storage integrations.
3. Add these environment variables in the Vercel project settings:
   - `DATABASE_URL`: the Neon Postgres connection string. Use the pooled connection string for the serverless deployment.
   - `PAYSTACK_SECRET_KEY`: a server-side Paystack secret key. Keep checkout disabled until Paystack enables USD transactions for the account.
   - `PUBLIC_SITE_URL`: the canonical HTTPS origin for the storefront, without a path (for example, `https://your-store.vercel.app`).
4. Register `https://<your-domain>/api/paystack/webhook` in Paystack for the `charge.success` event.
5. Redeploy after setting or changing environment variables. The API creates or migrates the order table on its first request.

The repository includes `.env.example` as a template. Copy it to `.env` for local development, fill in the values locally, and never commit `.env`. The `.gitignore` excludes local secrets, `node_modules`, and Vercel's local project directory.

## Database URL

`DATABASE_URL` is the connection string for the app's Neon Postgres database. Find it in the Neon project dashboard under **Connect**; use the pooled connection string for Vercel. The current `.env` has this setting empty, so create or select a Neon database and configure the variable both locally and in Vercel before testing checkout.

## USD checkout

Catalog prices and Paystack transactions are in USD. Paystack must first enable USD payments for the KARAT HAUS merchant account. Once approved, set the appropriate `PAYSTACK_SECRET_KEY` in `.env` and Vercel's environment settings, then test a USD payment before enabling live orders. The checkout endpoint already sends USD amounts in cents and verifies the returned currency and amount.

## Order and delivery handling

The browser redirects to Paystack-hosted checkout. The server recalculates every order from the catalog, records the order and delivery address in Neon, and verifies the Paystack transaction before marking an order paid. The callback URL alone never confirms payment.

Delivery is not included in the Paystack charge. KARAT HAUS quotes and collects delivery separately after the product order. Local orders can ship within Ghana; international checkout currently accepts the United States, United Kingdom, Canada, Australia, Germany, France, and the United Arab Emirates. International high-value shipments use DHL's insured service.

Run `npm test` before pushing. Never put the secret key in browser JavaScript or share it in chat.
