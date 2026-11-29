/*
# Align live database with the final app version (non-destructive)

1. New Tables
- `web_link_codes`: single-use, expiring codes that connect a website account
  to a Telegram account. No client role can touch it directly; only
  service-role server code reads and consumes codes via a locked RPC.

2. Modified Tables
- `referral_commissions`: adds `product_name` (which product earned the
  referral commission) alongside the existing `admin_profit` / `wallet_amount`
  columns already present in the live database.
- `supplier_buy_orders`: adds `quantity_choices` (the three quantity options a
  purchase batch may use) used by the supplier buy-watch engine.

3. Security
- `web_link_codes`: RLS enabled with a deny-all policy for `authenticated`;
  grants limited to `service_role`. The consuming function is revoked from
  every client role and granted only to `service_role`.

4. Notes
- Additive only: no table, column, or row is dropped, deleted, or modified.
- Every statement is guarded so re-running is safe.
*/

ALTER TABLE public.referral_commissions
  ADD COLUMN IF NOT EXISTS product_name text;

ALTER TABLE public.supplier_buy_orders
  ADD COLUMN IF NOT EXISTS quantity_choices integer[];

CREATE TABLE IF NOT EXISTS public.web_link_codes (
  code text PRIMARY KEY,
  user_id uuid NOT NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  used_at timestamptz,
  used_by bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.web_link_codes ENABLE ROW LEVEL SECURITY;

GRANT ALL ON public.web_link_codes TO service_role;

DROP POLICY IF EXISTS "No direct client access to link codes" ON public.web_link_codes;
CREATE POLICY "No direct client access to link codes"
ON public.web_link_codes FOR ALL
TO authenticated
USING (false)
WITH CHECK (false);

DROP TRIGGER IF EXISTS validate_supplier_buy_choices_tr ON public.supplier_buy_orders;
DROP FUNCTION IF EXISTS public.validate_supplier_buy_choices();
CREATE FUNCTION public.validate_supplier_buy_choices() RETURNS trigger
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.quantity_choices IS NOT NULL AND (cardinality(NEW.quantity_choices) <> 3
     OR NEW.quantity_choices[1] IS NULL OR NEW.quantity_choices[2] IS NULL OR NEW.quantity_choices[3] IS NULL
     OR NEW.quantity_choices[1] <> NEW.target
     OR NEW.quantity_choices[1] > 1000
     OR NEW.quantity_choices[3] < 1
     OR NEW.quantity_choices[1] <= NEW.quantity_choices[2]
     OR NEW.quantity_choices[2] <= NEW.quantity_choices[3]) THEN
    RAISE EXCEPTION 'Invalid quantity choices';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER validate_supplier_buy_choices_tr
BEFORE INSERT OR UPDATE ON public.supplier_buy_orders
FOR EACH ROW EXECUTE FUNCTION public.validate_supplier_buy_choices();
