-- Pip calls: browsers that asked for a notification on days without study. Works without an account, so there is
-- deliberately no name, email or account here, and nothing that links a row to one.

create table public.pip_calls (
  endpoint text primary key check (char_length(endpoint) between 1 and 1000),
  p256dh text not null check (char_length(p256dh) <= 100),
  auth text not null check (char_length(auth) <= 40),
  hour smallint not null check (hour in (16, 19)),
  time_zone text not null check (char_length(time_zone) <= 64),
  last_day date not null,
  called_on date,
  added_at timestamptz not null default now()
);
comment on table public.pip_calls is 'Browsers Pip may call. A row goes when calls are turned off, after the last call, or two weeks after last_day.';
comment on column public.pip_calls.endpoint is 'Address at the push service of that browser. Works like a password: whoever has it and our key can reach that browser.';
comment on column public.pip_calls.last_day is 'Last day of study, or the day calls were turned on if that is later. In the time zone of the learner.';
comment on column public.pip_calls.called_on is 'Day of the latest call, so nobody is called twice in one day.';

alter table public.pip_calls enable row level security;

-- Adds or updates one browser. Returns 'saved', 'refused' for a time zone Postgres doesn't know, or 'busy' once the
-- limits for new browsers are reached, so a flood can't fill the database.
create function public.save_calls(
  p_endpoint text, p_p256dh text, p_auth text, p_hour smallint, p_time_zone text, p_last_day date, p_now timestamptz
) returns text
language plpgsql set search_path = '' as $$
declare
  today date;
begin
  begin
    today := (p_now at time zone p_time_zone)::date;
  exception when invalid_parameter_value then
    return 'refused';
  end;

  update public.pip_calls
    set p256dh = p_p256dh, auth = p_auth, hour = p_hour, time_zone = p_time_zone,
      last_day = greatest(last_day, least(p_last_day, today))
    where endpoint = p_endpoint;
  if found then
    return 'saved';
  end if;

  perform pg_advisory_xact_lock(20261226);
  if (select count(*) >= 20000 or count(*) filter (where added_at > now() - interval '10 minutes') >= 200 from public.pip_calls) then
    return 'busy';
  end if;
  insert into public.pip_calls (endpoint, p256dh, auth, hour, time_zone, last_day)
    values (p_endpoint, p_p256dh, p_auth, p_hour, p_time_zone, least(p_last_day, today))
    on conflict (endpoint) do nothing;
  return 'saved';
end;
$$;
revoke execute on function public.save_calls(text, text, text, smallint, text, date, timestamptz) from public;
