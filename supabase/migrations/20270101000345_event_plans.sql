-- Event plans: the organizer's own checklist and people lists, what each vendor still owes, and notes for joining vendors.

-- Only the organizer sees this: ticks, artists, suppliers, press contacts and guest numbers.
create table public.event_plans (
  call_id uuid primary key references public.calls (id) on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and length(data::text) <= 200000)
);
-- Vendors with a yes see this.
create table public.event_notes (
  call_id uuid primary key references public.calls (id) on delete cascade,
  setup text check (length(setup) <= 1000),
  teardown text check (length(teardown) <= 1000),
  guests int check (guests between 0 and 1000000)
);
-- What the organizer has received from a vendor. The vendor can read it, not change it.
alter table public.applications add column ready jsonb not null default '{}' check (jsonb_typeof(ready) = 'object' and ready <@ '{"health":true,"insurance":true,"paid":true}');
grant update (ready) on public.applications to authenticated;

create function private.joining(c uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.applications where call_id = c and applicant = auth.uid() and answer = 'yes') $$;
revoke all on function private.joining(uuid) from public, anon;
grant execute on function private.joining(uuid) to authenticated;

alter table public.event_plans enable row level security;
alter table public.event_notes enable row level security;
revoke all on public.event_plans, public.event_notes from anon, authenticated;
grant select, insert, update, delete on public.event_plans, public.event_notes to authenticated;
create policy "Organizer keeps own plan" on public.event_plans for all to authenticated using (private.owns_call(call_id)) with check (private.owns_call(call_id));
create policy "Organizer and joining vendors see notes" on public.event_notes for select to authenticated using (private.owns_call(call_id) or private.joining(call_id));
create policy "Organizer adds notes" on public.event_notes for insert to authenticated with check (private.owns_call(call_id));
create policy "Organizer changes notes" on public.event_notes for update to authenticated using (private.owns_call(call_id)) with check (private.owns_call(call_id));
create policy "Organizer removes notes" on public.event_notes for delete to authenticated using (private.owns_call(call_id));
