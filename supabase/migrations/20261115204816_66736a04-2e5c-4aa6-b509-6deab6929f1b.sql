INSERT INTO public.suppliers (key, name, base_url, is_enabled, markup_percent, markup_fixed)
VALUES ('routeis', 'Routeis', 'https://api.cmpdr.dev', false, 20, 0)
ON CONFLICT (key) DO NOTHING;