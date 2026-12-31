-- Floor plans: organizers draw a grid, price each kind of spot, and vendors they said yes to pick a booth.
-- cells: "x,y" -> 0 prime, 1 corner, 2 standard, 3 value (a booth), or 'entrance', 'stage', 'seating', 'toilets', 'power'.
-- prices: whole money amounts for prime, corner, standard and value.
create table public.floor_plans (
  call_id uuid primary key references public.calls (id) on delete cascade,
  cols int not null check (cols between 3 and 20),
  rows int not null check (rows between 3 and 26),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  prices int[] not null check (array_ndims(prices) = 1 and cardinality(prices) = 4 and array_position(prices, null) is null and 0 <= all (prices) and 1000000 >= all (prices)),
  cells jsonb not null,
  open boolean not null default false,
  updated_at timestamptz not null default now()
);

-- The booth sits on the application, so one vendor has one booth, and one booth has one vendor.
-- The price is kept from the moment they picked, even if the organizer changes prices later.
alter table public.applications add column booth text check (booth ~ '^\d{1,2},\d{1,2}$'), add column booth_price int, add column booth_currency text;
create unique index one_vendor_per_booth on public.applications (call_id, booth);

alter table public.floor_plans enable row level security;
revoke all on public.floor_plans from anon, authenticated;
grant select on public.floor_plans to authenticated;
-- The look-up in calls follows the caller's own rules, so a hidden call keeps its floor plan hidden too.
create policy "See own plan, or an open plan of a call you can see" on public.floor_plans for select to authenticated
  using (private.owns_call(call_id) or (open and exists (select 1 from public.calls c where c.id = call_id)));

-- Which booths are gone. Only the organizer sees who has them.
create function public.booths_taken(c uuid) returns table (booth text, who text, mine boolean) language plpgsql stable security definer set search_path = '' as $$
declare boss boolean := private.owns_call(c);
begin
  if not boss and not exists (select 1 from public.floor_plans f where f.call_id = c and f.open and (private.call_open(c) or private.applied(c))) then
    raise exception 'Not allowed' using errcode = '42501'; end if;
  return query select a.booth, case when boss then a.name end, a.applicant = auth.uid() from public.applications a where a.call_id = c and a.booth is not null;
end $$;

create function public.save_floor_plan(c uuid, plan jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare w int := (plan->>'cols')::int; h int := (plan->>'rows')::int; k text; v jsonb; n int := 0; p int[]; old jsonb;
begin
  if not private.owns_call(c) then raise exception 'Not allowed' using errcode = '42501'; end if;
  if jsonb_typeof(plan->'cells') is distinct from 'object' or jsonb_typeof(plan->'prices') is distinct from 'array' then raise exception 'Bad plan' using errcode = '22023'; end if;
  for k, v in select * from jsonb_each(plan->'cells') loop
    if k !~ '^(0|[1-9]\d?),(0|[1-9]\d?)$' or split_part(k, ',', 1)::int >= w or split_part(k, ',', 2)::int >= h then raise exception 'Bad square' using errcode = '22023'; end if;
    if v in ('0', '1', '2', '3') then n := n + 1;
    elsif v not in ('"entrance"', '"stage"', '"seating"', '"toilets"', '"power"') then raise exception 'Bad square' using errcode = '22023'; end if;
  end loop;
  if n = 0 then raise exception 'No booths' using errcode = '22023'; end if;
  select array_agg(x::int order by i) into p from jsonb_array_elements_text(plan->'prices') with ordinality as t (x, i);

  -- Wait for anyone picking right now, then keep every booth that is taken exactly where it is.
  select cells into old from public.floor_plans where call_id = c for update;
  if exists (select 1 from public.applications a where a.call_id = c and a.booth is not null and (plan->'cells'->a.booth) is distinct from (old->a.booth)) then
    raise exception 'A taken booth was changed' using errcode = 'P0001', hint = 'taken'; end if;

  insert into public.floor_plans (call_id, cols, rows, currency, prices, cells, open)
    values (c, w, h, plan->>'currency', p, plan->'cells', coalesce((plan->>'open')::boolean, false))
    on conflict (call_id) do update set cols = excluded.cols, rows = excluded.rows, currency = excluded.currency, prices = excluded.prices, cells = excluded.cells, open = excluded.open, updated_at = now();
end $$;

-- A vendor with a yes takes a booth, or swaps to another. `price` and `money` are what they saw on screen.
create function public.pick_booth(c uuid, spot text, price int, money text) returns void language plpgsql security definer set search_path = '' as $$
declare f public.floor_plans; z jsonb;
begin
  select * into f from public.floor_plans where call_id = c for share;
  if f.call_id is null or not f.open or not exists (select 1 from public.calls where id = c and status = 'live' and starts >= current_date - 1) then
    raise exception 'Not open' using errcode = '42501'; end if;
  z := f.cells->spot;
  if z is null or z not in ('0', '1', '2', '3') then raise exception 'Not a booth' using errcode = '22023'; end if;
  if (f.prices[z::int + 1], f.currency) is distinct from (price, money) then raise exception 'The price changed' using errcode = 'P0001', hint = 'price'; end if;
  update public.applications set booth = spot, booth_price = price, booth_currency = money where call_id = c and applicant = auth.uid() and answer = 'yes';
  if not found then raise exception 'Not joining' using errcode = '42501'; end if;
end $$;

create function public.leave_booth(c uuid) returns void language sql security definer set search_path = '' as
  $$ update public.applications set booth = null, booth_price = null, booth_currency = null where call_id = c and applicant = auth.uid() $$;

-- When a yes becomes a no, the booth is free again.
create function private.booth_freed() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.answer <> 'yes' then new.booth := null; new.booth_price := null; new.booth_currency := null; end if;
  return new;
end $$;
create trigger booth_freed before update on public.applications for each row execute function private.booth_freed();

revoke all on function private.booth_freed() from public, anon, authenticated;
revoke all on function public.booths_taken(uuid), public.save_floor_plan(uuid, jsonb), public.pick_booth(uuid, text, int, text), public.leave_booth(uuid) from public, anon;
grant execute on function public.booths_taken(uuid), public.save_floor_plan(uuid, jsonb), public.pick_booth(uuid, text, int, text), public.leave_booth(uuid) to authenticated;
