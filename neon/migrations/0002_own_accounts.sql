-- PilotPip runs Google sign-in itself (src/lib/server/auth.js), so accounts live here and no longer in neon_auth, which
-- Neon manages. Anyone who already had an account keeps the same ID, so their progress stays attached.
--
-- There are deliberately no columns for Google's tokens, a password, an IP address or the type of browser: what has no
-- place can't be stored by mistake. The Privacy Policy lists what is here.

create table public.learners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique check (email = lower(email)),
  email_verified boolean not null check (email_verified),
  image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.learners is 'One row for each account. Deleting it deletes its progress, sign-ins and link to Google.';

create table public.google_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.learners (id) on delete cascade,
  provider_id text not null check (provider_id = 'google'),
  account_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, account_id)
);
comment on table public.google_accounts is 'Which Google account opens which learner''s account.';
create index google_accounts_user on public.google_accounts (user_id);

create table public.sign_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.learners (id) on delete cascade,
  token text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.sign_ins is 'One row for each browser that is signed in. A cookie works only with its row here and SIGN_IN_SECRET.';
create index sign_ins_user on public.sign_ins (user_id);
create index sign_ins_expires on public.sign_ins (expires_at);

alter table public.learners enable row level security;
alter table public.google_accounts enable row level security;
alter table public.sign_ins enable row level security;

-- Move everyone over. They sign in once more, because the old sign-ins were Neon's.
insert into public.learners (id, name, email, email_verified, image, created_at, updated_at)
  select id, name, lower(email), true, image, "createdAt", "updatedAt" from neon_auth."user" where "emailVerified";
insert into public.google_accounts (user_id, provider_id, account_id, created_at, updated_at)
  select a."userId", a."providerId", a."accountId", a."createdAt", a."updatedAt"
  from neon_auth.account a join public.learners l on l.id = a."userId" where a."providerId" = 'google';

-- This fails, and changes nothing, if any progress belongs to an account that didn't move.
alter table public.profiles drop constraint profiles_user_id_fkey,
  add constraint profiles_user_id_fkey foreign key (user_id) references public.learners (id) on delete cascade;
alter table public.progress_events drop constraint progress_events_user_id_fkey,
  add constraint progress_events_user_id_fkey foreign key (user_id) references public.learners (id) on delete cascade;
alter table public.lesson_drafts drop constraint lesson_drafts_user_id_fkey,
  add constraint lesson_drafts_user_id_fkey foreign key (user_id) references public.learners (id) on delete cascade;
