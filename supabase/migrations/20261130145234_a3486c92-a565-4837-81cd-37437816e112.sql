DO $$
DECLARE j record;
BEGIN
  FOR j IN SELECT jobid, command FROM cron.job WHERE command LIKE '%qorixlab.com/api/public/%' LOOP
    PERFORM cron.alter_job(job_id := j.jobid, command := replace(replace(j.command, 'https://www.qorixlab.com/api/public/', 'https://resellio.store/api/public/'), 'https://qorixlab.com/api/public/', 'https://resellio.store/api/public/'));
  END LOOP;
END $$;