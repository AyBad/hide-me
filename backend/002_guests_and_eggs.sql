-- A guest takes a number, never a row in players. Anonymous calls do not submit any game data.
alter table hide_me.players add constraint reserved_guest_names check (nick !~* '^joueur_[0-9]+$');
create sequence hide_me.guest_numbers start with 65528 no cycle;
grant usage on schema hide_me to anon;
grant usage on sequence hide_me.guest_numbers to anon,authenticated;
create function public.hm_guest()
returns text language sql volatile security invoker set search_path='' as $$
 select 'joueur_' || nextval('hide_me.guest_numbers'::regclass)::text
$$;
revoke all on function public.hm_guest() from public;
grant execute on function public.hm_guest() to anon,authenticated;

create or replace function hide_me.hm_sync(p_game jsonb,p_rev integer)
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
  (p_game - array['records','lives','nextAt','hints','ice','fur','hat','bonuses','streak','rare','hatched','flowers','items','until','daily','dayCount','spin','wheelKeys','wedge','garden','quest','giftEggs']) <> '{}'::jsonb then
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
