-- lovable-cron-fallback-reviewed: supplier catalogues and payment checks have no push events; status badge expects sync within 2 minutes
DO $$ BEGIN
  PERFORM cron.unschedule(jobname) FROM cron.job WHERE jobname = 'resellio-supplier-tick';
END $$;
SELECT cron.schedule('resellio-supplier-tick', '* * * * *', $c$
  SELECT net.http_post(
    url := 'https://open-page-playground-80.lovable.app/api/public/suppliers/' || p,
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(SELECT value FROM public.bot_settings WHERE key='cron_secret')),
    body := '{}'::jsonb, timeout_milliseconds := 55000)
  FROM unnest(ARRAY['sync','notify']) AS p;
$c$);