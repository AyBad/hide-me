-- Only pseudonyms and aggregate scores are returned by the leaderboard.
create schema if not exists hide_me;
revoke all on schema hide_me from public, anon, authenticated;
create table hide_me.players (
 owner uuid primary key references auth.users(id) on delete cascade,
 nick text not null check (nick ~ '^[A-Za-z0-9_]{3,18}$'),
 snapshot jsonb not null default '{}',
 revision integer not null default 0,
 cleared integer not null default 0,
 stars integer not null default 0,
 week date,
 gained integer not null default 0,
 changed timestamptz not null default now()
);
create unique index hide_me_nick on hide_me.players (lower(nick));
create index hide_me_top on hide_me.players (cleared desc, stars desc);
create index hide_me_week on hide_me.players (week,gained desc);
alter table hide_me.players enable row level security;
revoke all on hide_me.players from public,anon,authenticated;

create function hide_me.hm_profile(p_name text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p hide_me.players;
begin
 if uid is null then raise exception 'login_required'; end if;
 if p_name is not null then
  insert into hide_me.players(owner,nick) values(uid,trim(p_name)) on conflict(owner) do nothing;
 end if;
 select * into p from hide_me.players where owner=uid;
 if not found then return null; end if;
 return jsonb_build_object('name',p.nick,'rev',p.revision,'game',p.snapshot);
end
$$;

create function hide_me.hm_sync(p_game jsonb,p_rev integer)
returns integer language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p hide_me.players; item record;
 total integer:=0; best integer:=0; num integer; points integer;
 this_week date:=date_trunc('week',now() at time zone 'UTC')::date;
begin
 if uid is null then raise exception 'login_required'; end if;
 select * into strict p from hide_me.players where owner=uid for update;
 if p_rev is distinct from p.revision then raise exception 'stale_save'; end if;
 if p_game is null or octet_length(p_game::text)>40000 or
  jsonb_typeof(p_game->'records') is distinct from 'object' or
  (p_game - array['records','lives','nextAt','hints','ice','fur','hat','bonuses','streak','rare','hatched','flowers','items','until','daily','dayCount','spin','wheelKeys','wedge','garden','quest']) <> '{}'::jsonb then
  raise exception 'invalid_save';
 end if;
 for item in select key,value from jsonb_each(p_game->'records') loop
  if item.key !~ '^(0|[1-9][0-9]{0,2})$' or item.value::text !~ '^[1-3]$' then raise exception 'invalid_score'; end if;
  num:=item.key::integer;points:=item.value::integer;
  total:=total+points;
 end loop;
 for item in select key,value from jsonb_each(p.snapshot->'records') loop
  if coalesce((p_game->'records'->>item.key)::integer,0)<item.value::integer then raise exception 'score_regression'; end if;
 end loop;
 while best<1000 and (p_game->'records') ? best::text loop best:=best+1;end loop;
 if p_game->>'daily' is null and p.snapshot->>'daily' is not null then raise exception 'calendar_regression'; end if;
 update hide_me.players set revision=p.revision+1,snapshot=p_game,changed=now(),
 cleared=best,stars=total,week=this_week,
 gained=(case when p.week=this_week then p.gained else 0 end)+(case when p.revision=0 then 0 else total-p.stars end)
 where owner=uid;
 return p.revision+1;
end
$$;

create function hide_me.hm_board(p_weekly boolean default false)
returns jsonb language sql stable security definer set search_path='' as $$
 with scores as (
  select nick,cleared,stars,owner=auth.uid() as mine,
    case when week=date_trunc('week',now() at time zone 'UTC')::date then gained else 0 end as delta
  from hide_me.players where auth.uid() is not null
 ), ranked as (
  select *,rank() over (order by (case when p_weekly then delta else cleared end) desc,
    (case when p_weekly then 0 else stars end) desc) as pos from scores
 ), leaders as (select * from ranked order by pos,nick limit 100)
 select jsonb_build_object('leaders',coalesce((select jsonb_agg(to_jsonb(l) order by l.pos,l.nick) from leaders l),'[]'::jsonb),
 'mine',(select to_jsonb(m) from ranked m where mine))
$$;
revoke all on all functions in schema hide_me from public,anon;
grant usage on schema hide_me to authenticated;
grant execute on function hide_me.hm_profile(text),hide_me.hm_sync(jsonb,integer),hide_me.hm_board(boolean) to authenticated;
create function public.hm_profile(p_name text default null)
 returns jsonb language sql security invoker set search_path='' as $$select hide_me.hm_profile(p_name)$$;
create function public.hm_sync(p_game jsonb,p_rev integer)
 returns integer language sql security invoker set search_path='' as $$select hide_me.hm_sync(p_game,p_rev)$$;
create function public.hm_board(p_weekly boolean default false)
 returns jsonb language sql stable security invoker set search_path='' as $$select hide_me.hm_board(p_weekly)$$;
revoke all on function public.hm_profile(text),public.hm_sync(jsonb,integer),public.hm_board(boolean) from public,anon;
grant execute on function public.hm_profile(text),public.hm_sync(jsonb,integer),public.hm_board(boolean) to authenticated;
