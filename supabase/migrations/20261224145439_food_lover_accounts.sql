-- One row per person. Role and level are set by Islas Market only.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'food_lover' check (role in ('food_lover','creator','organizer','supplier')),
  level text not null default 'free' check (level in ('free','paid')),
  home_city text check (home_city ~ '^[a-z]{2,30}$'),
  created_at timestamptz not null default now()
);

-- Saved events and followed profiles.
create table public.saves (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('event','follow')),
  item_id text not null check (length(item_id) between 1 and 80),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item_id)
);

alter table public.profiles enable row level security;
alter table public.saves enable row level security;

revoke all on public.profiles, public.saves from anon, authenticated;
grant select, update (home_city) on public.profiles to authenticated;
grant select, delete, insert (kind, item_id) on public.saves to authenticated;

create policy "Read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Change own home city" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Read own saves" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own saves" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Remove own saves" on public.saves for delete to authenticated using ((select auth.uid()) = user_id);

-- A profile is made for each new person.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create function private.new_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end $$;
revoke all on function private.new_profile() from public, anon, authenticated;
create trigger new_profile after insert on auth.users for each row execute function private.new_profile();

-- People can delete their own account. Their profile and saves go with it.
create function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not logged in'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
