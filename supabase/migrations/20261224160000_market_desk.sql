-- Business pages, calls for vendors, stall applications and quote requests.
-- Pages and calls stay hidden until Islas Market approves them.
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('vendor','organizer','supplier')),
  name text not null check (length(trim(name)) between 2 and 60),
  about text not null check (length(trim(about)) between 2 and 300),
  city text not null check (city ~ '^[a-z]{2,30}$'),
  status text not null default 'pending' check (status in ('pending','live','declined')),
  created_at timestamptz not null default now(),
  unique (owner, kind)
);

create table public.calls (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  title text not null check (length(trim(title)) between 2 and 80),
  place text not null check (length(trim(place)) between 2 and 120),
  city text not null check (city ~ '^[a-z]{2,30}$'),
  starts date not null,
  apply_by date not null,
  stalls int check (stalls between 1 and 2000),
  fee text not null check (length(trim(fee)) between 1 and 80),
  wants text not null check (length(trim(wants)) between 2 and 300),
  status text not null default 'pending' check (status in ('pending','live','declined')),
  closed boolean not null default false,
  created_at timestamptz not null default now(),
  check (apply_by <= starts)
);
create index on public.calls (page_id);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  call_id uuid not null references public.calls (id) on delete cascade,
  applicant uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) between 2 and 60),
  sells text not null check (length(trim(sells)) between 2 and 300),
  contact text not null check (length(trim(contact)) between 5 and 120),
  answer text not null default 'waiting' check (answer in ('waiting','yes','no')),
  created_at timestamptz not null default now(),
  unique (call_id, applicant)
);
create index on public.applications (applicant);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  asker uuid not null default auth.uid() references auth.users (id) on delete cascade,
  need text not null check (length(trim(need)) between 5 and 500),
  contact text not null check (length(trim(contact)) between 5 and 120),
  reply text check (length(trim(reply)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.quotes (page_id);
create index on public.quotes (asker);

-- People who approve pages and calls. Added by hand, never from the app.
create table private.admins (user_id uuid primary key references auth.users (id) on delete cascade);

-- Small yes/no questions the rules below ask. They live outside the public API.
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from private.admins where user_id = auth.uid()) $$;
create function private.owns_page(p uuid, k text) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.pages where id = p and owner = auth.uid() and kind = k) $$;
create function private.supplier_live(p uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.pages where id = p and kind = 'supplier' and status = 'live') $$;
create function private.owns_call(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.calls x join public.pages p on p.id = x.page_id where x.id = c and p.owner = auth.uid()) $$;
create function private.call_open(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.calls where id = c and status = 'live' and not closed and apply_by >= current_date - 1) $$;
create function private.applied(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.applications where call_id = c and applicant = auth.uid()) $$;
create function private.asked(p uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.quotes where page_id = p and asker = auth.uid()) $$;
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin(), private.owns_page(uuid, text), private.supplier_live(uuid), private.owns_call(uuid), private.call_open(uuid), private.applied(uuid), private.asked(uuid) to anon, authenticated;

alter table public.pages enable row level security;
alter table public.calls enable row level security;
alter table public.applications enable row level security;
alter table public.quotes enable row level security;
alter table private.admins enable row level security;

revoke all on public.pages, public.calls, public.applications, public.quotes from anon, authenticated;
grant select (id, kind, name, about, city, status) on public.pages to anon;
grant select on public.calls to anon;
grant select, delete, insert (kind, name, about, city), update (name, about, city) on public.pages to authenticated;
grant select, insert (page_id, title, place, city, starts, apply_by, stalls, fee, wants), update (closed) on public.calls to authenticated;
grant select, delete, insert (call_id, name, sells, contact), update (answer) on public.applications to authenticated;
grant select, delete, insert (page_id, need, contact), update (reply) on public.quotes to authenticated;

create policy "Everyone sees live pages" on public.pages for select to anon using (status = 'live');
create policy "See live pages, own pages, and all when reviewing" on public.pages for select to authenticated
  using (status = 'live' or owner = (select auth.uid()) or (select private.is_admin()) or private.asked(id));
create policy "Add own page" on public.pages for insert to authenticated with check (owner = (select auth.uid()));
create policy "Change own page" on public.pages for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
create policy "Remove own page" on public.pages for delete to authenticated using (owner = (select auth.uid()));

create policy "Everyone sees open calls" on public.calls for select to anon using (status = 'live' and not closed and apply_by >= current_date - 1);
create policy "See open, own, applied, or all when reviewing" on public.calls for select to authenticated
  using ((status = 'live' and not closed and apply_by >= current_date - 1) or private.owns_page(page_id, 'organizer') or private.applied(id) or (select private.is_admin()));
create policy "Organizers add calls" on public.calls for insert to authenticated with check (private.owns_page(page_id, 'organizer') and apply_by >= current_date - 1);
create policy "Organizers close their calls" on public.calls for update to authenticated using (private.owns_page(page_id, 'organizer')) with check (private.owns_page(page_id, 'organizer'));

create policy "Applicant and organizer see an application" on public.applications for select to authenticated using (applicant = (select auth.uid()) or private.owns_call(call_id));
create policy "Apply to an open call" on public.applications for insert to authenticated with check (applicant = (select auth.uid()) and private.call_open(call_id));
create policy "Organizer answers" on public.applications for update to authenticated using (private.owns_call(call_id)) with check (private.owns_call(call_id));
create policy "Applicant takes it back" on public.applications for delete to authenticated using (applicant = (select auth.uid()));

create policy "Asker and supplier see a quote request" on public.quotes for select to authenticated using (asker = (select auth.uid()) or private.owns_page(page_id, 'supplier'));
create policy "Ask a live supplier" on public.quotes for insert to authenticated with check (asker = (select auth.uid()) and private.supplier_live(page_id));
create policy "Supplier replies" on public.quotes for update to authenticated using (private.owns_page(page_id, 'supplier')) with check (private.owns_page(page_id, 'supplier'));
create policy "Asker takes it back" on public.quotes for delete to authenticated using (asker = (select auth.uid()));

-- A changed page goes back to review.
create function private.page_changed() returns trigger language plpgsql set search_path = '' as $$
begin
  if (new.name, new.about, new.city) is distinct from (old.name, old.about, old.city) then new.status := 'pending'; end if;
  return new;
end $$;
revoke all on function private.page_changed() from public, anon, authenticated;
create trigger page_changed before update on public.pages for each row execute function private.page_changed();

-- Who am I, and the review button. Only people in private.admins can use review.
create function public.am_i_reviewer() returns boolean language sql stable security invoker set search_path = '' as $$ select private.is_admin() $$;
create function public.review(what text, item uuid, ok boolean) returns void language plpgsql security definer set search_path = '' as $$
declare s text := case when ok then 'live' else 'declined' end;
begin
  if not private.is_admin() then raise exception 'Not allowed' using errcode = '42501'; end if;
  if what = 'page' then update public.pages set status = s where id = item;
  elsif what = 'call' then update public.calls set status = s where id = item;
  else raise exception 'Unknown item'; end if;
end $$;
revoke all on function public.am_i_reviewer(), public.review(text, uuid, boolean) from public, anon;
grant execute on function public.am_i_reviewer(), public.review(text, uuid, boolean) to authenticated;
