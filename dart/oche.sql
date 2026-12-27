-- Oche: private stores addressed by a secret key. Only the hash of the key is saved.
-- The tables have RLS on and no policy, so the public API key alone reads and writes nothing;
-- the functions below are the only way in and need the secret key.
create table public.oche_space (
  id text primary key, created_at timestamptz not null default now(), seen_at timestamptz not null default now());
create table public.oche_row (
  space text not null references public.oche_space(id) on delete cascade,
  id text not null, body jsonb, deleted boolean not null default false, rev bigint not null,
  primary key (space, id));
create index oche_row_rev on public.oche_row (space, rev);
create table public.oche_ping (id int primary key default 1 check (id = 1), at timestamptz not null default now(), n bigint not null default 0);
insert into public.oche_ping default values;
create sequence public.oche_rev;
alter table public.oche_space enable row level security;
alter table public.oche_row enable row level security;
alter table public.oche_ping enable row level security;
revoke all on public.oche_space, public.oche_row, public.oche_ping from public, anon, authenticated;
revoke all on sequence public.oche_rev from public, anon, authenticated;

create function public.oche_pull(k text, since bigint default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s text := encode(sha256(convert_to(k, 'UTF8')), 'hex');
begin
  if k is null or length(k) < 26 or length(k) > 64 then raise exception 'bad key' using errcode = '22023'; end if;
  return (select jsonb_build_object('rev', coalesce(max(q.rev), since), 'more', count(*) = 500,
      'rows', coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'body', q.body, 'del', q.deleted) order by q.rev), '[]'::jsonb))
    from (select r.* from public.oche_row r where r.space = s and r.rev > since order by r.rev limit 500) q);
end $$;

create function public.oche_push(k text, rows jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare s text := encode(sha256(convert_to(k, 'UTF8')), 'hex'); r jsonb; n int := 0;
begin
  if k is null or length(k) < 26 or length(k) > 64 then raise exception 'bad key' using errcode = '22023'; end if;
  if jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) > 100 then raise exception 'bad rows' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('oche' || s));
  if not exists (select 1 from public.oche_space where id = s) then
    if (select count(*) from public.oche_space) >= 60 then raise exception 'no more stores' using errcode = '53400'; end if;
    insert into public.oche_space(id) values (s);
  end if;
  update public.oche_space set seen_at = now() where id = s;
  for r in select * from jsonb_array_elements(rows) loop
    if coalesce(r->>'id', '') !~ '^[A-Za-z0-9_-]{1,40}$' or length((r->'body')::text) > 60000 then raise exception 'bad row' using errcode = '22023'; end if;
    -- settings: an older copy never overwrites a newer one
    if r->>'id' = 'settings' and exists (select 1 from public.oche_row o where o.space = s and o.id = 'settings'
       and coalesce((o.body->>'upd')::numeric, 0) > coalesce((r->'body'->>'upd')::numeric, 0)) then continue; end if;
    insert into public.oche_row(space, id, body, deleted, rev)
      values (s, r->>'id', case when coalesce((r->>'del')::boolean, false) then null else r->'body' end, coalesce((r->>'del')::boolean, false), nextval('public.oche_rev'))
      on conflict (space, id) do update set body = excluded.body, deleted = excluded.deleted, rev = excluded.rev;
    n := n + 1;
  end loop;
  if (select count(*) from public.oche_row where space = s) > 6000 then raise exception 'store full' using errcode = '53400'; end if;
  return n;
end $$;

-- real database activity for the keep-alive job; reveals nothing but a date
create function public.oche_keepalive() returns timestamptz
language sql security definer set search_path = '' as $$
  update public.oche_ping set at = now(), n = n + 1 where id = 1 returning at $$;

revoke all on function public.oche_pull(text, bigint), public.oche_push(text, jsonb), public.oche_keepalive() from public;
grant execute on function public.oche_pull(text, bigint), public.oche_push(text, jsonb), public.oche_keepalive() to anon, authenticated;
