# CAMPO LIGA — Supabase adapter

The storefront runs in **showcase mode** by default (local repositories).
Everything below upgrades it to a real Supabase backend without touching pages.

## 1. Create the project

1. Create a free project at <https://supabase.com>.
2. Copy the project URL, anon key, and service-role key.
3. Fill `.env.local` (never commit it):

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

## 2. Apply schema, RLS and RPCs

```bash
supabase link --project-ref <project-ref>
supabase db push          # applies supabase/migrations/0001_init.sql
psql "$DATABASE_URL" -f supabase/seed.sql
```

Or paste the files in the Supabase SQL editor in order (migration, then seed).

## 3. Auth

- Enable **Email** auth in Authentication → Providers.
- Create two users:
  - `customer@campoliga.demo` — role `customer`
  - `admin@campoliga.demo` — promoted with:
    ```sql
    update public.profiles set role = 'admin'
    where email = 'admin@campoliga.demo';
    ```
- Profiles are created automatically by the `on_auth_user_created` trigger.
- `protect_profile_role()` blocks users from promoting themselves.

## 4. Stripe webhook

Point the Stripe test webhook at `POST /api/webhooks/stripe` and subscribe to
`checkout.session.completed` and `checkout.session.expired`. The handler calls
`confirm_order_payment` / `release_expired_reservations` with the service role.

## 5. Concurrency model

| Concern | Implementation |
| --- | --- |
| Live stock | `get_available_stock(sku)` returns `stock_qty - reserved_qty` |
| 30-min hold | `create_order` sets `reservation_expires_at = now() + 30 min`, matching Stripe Checkout's `expires_at` |
| No oversell | Variants are locked `FOR UPDATE ... ORDER BY sku`, then `reserved_qty` is incremented |
| Last-item race | Loser receives `STOCK_CONFLICT:<sku>` → API returns `409` |
| Negative stock | `CHECK (stock_qty >= 0)` and `CHECK (reserved_qty <= stock_qty)` |
| Idempotency | `orders.idempotency_key` unique + replay response |
| Expiry sweep | `release_expired_reservations()` frees holds; cron every minute |
| Paid-but-expired | `needs_refund` guard instead of silent success |
| Self-cancel | `cancel_order` allowed only in `pending_payment` / `confirmed` (before packing) |
| Admin stock edit | `admin_update_stock` rejects values below active reservations |

## 6. Local showcase engine

`src/lib/services/local/` implements the same contracts with deterministic
catalog data and in-memory orders, so the demo works with zero credentials.
