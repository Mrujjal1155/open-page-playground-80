INSERT INTO public.suppliers (key, name, base_url, is_enabled, markup_percent, markup_fixed)
VALUES ('qorixlab', 'Qorix', 'https://qorixlab.com/api/public/reseller/v1', false, 20, 0)
ON CONFLICT (key) DO NOTHING;