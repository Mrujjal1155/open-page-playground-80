/*
# Create consume_web_link_code function

1. Plain-English explanation
- Completes the Telegram account-linking flow: a website user generates a
  short code, sends it to the bot, and this function (called only by trusted
  server code) checks the code is valid, unused and unexpired, makes sure the
  Telegram account is not already linked to another website account, then
  connects the two.

2. New function
- `consume_web_link_code(code, telegram_id)` returns a short status word:
  'invalid', 'used', 'expired', 'taken', 'no_profile' or 'ok'.

3. Security changes
- SECURITY DEFINER with a fixed search path.
- Execution revoked from every client role; granted only to `service_role`.

4. Notes
- Idempotent: CREATE OR REPLACE plus explicit grants.
*/

CREATE OR REPLACE FUNCTION public.consume_web_link_code(_code text, _telegram_id bigint)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; other uuid;
BEGIN
  SELECT * INTO r FROM web_link_codes WHERE code = _code FOR UPDATE;
  IF NOT FOUND THEN RETURN 'invalid'; END IF;
  IF r.used_at IS NOT NULL THEN RETURN 'used'; END IF;
  IF r.expires_at < now() THEN RETURN 'expired'; END IF;
  SELECT id INTO other FROM profiles WHERE telegram_id = _telegram_id AND id <> r.user_id;
  IF other IS NOT NULL THEN RETURN 'taken'; END IF;
  UPDATE profiles SET telegram_id = _telegram_id WHERE id = r.user_id;
  IF NOT FOUND THEN RETURN 'no_profile'; END IF;
  UPDATE web_link_codes SET used_at = now(), used_by = _telegram_id WHERE code = _code;
  RETURN 'ok';
END $$;

REVOKE ALL ON FUNCTION public.consume_web_link_code(text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_web_link_code(text, bigint) TO service_role;