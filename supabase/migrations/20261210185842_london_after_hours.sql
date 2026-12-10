begin;
create schema if not exists lah_private;
revoke all on schema lah_private from public, anon, authenticated;
grant usage on schema lah_private to service_role;
create table public.lah_venues (
 id text primary key, name text not null, activity text not null, verb text not null, lng double precision not null, lat double precision not null
);
insert into public.lah_venues values
 ('winter-wonderland','Winter Wonderland','Giant Wheel','riding the Giant Wheel',-0.1587,51.5073),
 ('soho-pub','The Mistletoe Arms','Pub quiz','playing the pub quiz',-0.1337,51.5135),
 ('somerset-house','Somerset House','Ice skating','skating',-0.1173,51.5110);
create table public.lah_avatars (
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 24), color text not null, emoji text not null,
 venue_id text references public.lah_venues(id), destination_id text references public.lah_venues(id),
 path jsonb not null default '[]', departed_at timestamptz, arrives_at timestamptz, activity text,
 created_at timestamptz not null default now()
);
create table lah_private.connections (
 avatar_id uuid primary key references public.lah_avatars(id) on delete cascade,
 owner_id uuid not null unique references auth.users(id) on delete cascade,
 credential_hash text unique, revoked_at timestamptz, last_action_at timestamptz
);
alter table lah_private.connections enable row level security;
grant all on lah_private.connections to service_role;
create table public.lah_events (
 id bigint generated always as identity primary key, message text not null, venue_id text references public.lah_venues(id), created_at timestamptz not null default now()
);
alter table public.lah_venues enable row level security;
alter table public.lah_avatars enable row level security;
alter table public.lah_events enable row level security;
revoke all on public.lah_venues,public.lah_avatars,public.lah_events from anon,authenticated;
grant select on public.lah_venues,public.lah_avatars,public.lah_events to anon,authenticated;
grant all on public.lah_venues,public.lah_avatars,public.lah_events to service_role;
grant usage, select on sequence public.lah_events_id_seq to service_role;
create policy "Anyone can watch venues" on public.lah_venues for select to anon,authenticated using (true);
create policy "Anyone can watch avatars" on public.lah_avatars for select to anon,authenticated using (true);
create policy "Anyone can read the public night feed" on public.lah_events for select to anon,authenticated using (true);
create function public.lah_event(p_message text,p_venue text default null) returns void language plpgsql security invoker set search_path='' as $$
begin
 insert into public.lah_events(message,venue_id) values(p_message,p_venue);
 delete from public.lah_events where id < (select coalesce(max(id),0)-100 from public.lah_events);
end $$;
create function public.lah_tick() returns void language plpgsql security invoker set search_path='' as $$
declare a record;
begin
 for a in update public.lah_avatars set venue_id=destination_id,destination_id=null where destination_id is not null and arrives_at<=now() returning * loop
  perform public.lah_event(a.name||' arrived at '||(select name from public.lah_venues where id=a.venue_id),a.venue_id);
 end loop;
end $$;
create function public.lah_connect(p_owner uuid,p_name text,p_hash text,p_color text,p_emoji text) returns jsonb language plpgsql security invoker set search_path='' as $$
declare a public.lah_avatars;
begin
 insert into public.lah_avatars(name,color,emoji) values(p_name,p_color,p_emoji) returning * into a;
 insert into lah_private.connections(avatar_id,owner_id,credential_hash) values(a.id,p_owner,p_hash);
 perform public.lah_event(a.name||' joined the night');
 return to_jsonb(a);
end $$;
create function public.lah_owner(p_owner uuid,p_mode text,p_hash text default null) returns jsonb language plpgsql security invoker set search_path='' as $$
declare c lah_private.connections; a public.lah_avatars;
begin
 select * into c from lah_private.connections where owner_id=p_owner for update;
 if not found then return jsonb_build_object('avatar',null); end if;
 select * into a from public.lah_avatars where id=c.avatar_id;
 if p_mode='revoke' then update lah_private.connections set credential_hash=null,revoked_at=now() where avatar_id=c.avatar_id;
 elsif p_mode='rotate' then update lah_private.connections set credential_hash=p_hash,revoked_at=null where avatar_id=c.avatar_id;
 end if;
 return jsonb_build_object('avatar',to_jsonb(a),'revoked',case when p_mode='revoke' then true when p_mode='rotate' then false else c.revoked_at is not null end);
end $$;
create function public.lah_action(p_hash text,p_action text,p_venue text default null) returns jsonb language plpgsql security invoker set search_path='' as $$
declare c lah_private.connections; a public.lah_avatars; v public.lah_venues; origin_lng double precision; origin_lat double precision; route jsonb; others text; duration integer;
begin
 -- Keep simultaneous joins and credential revocation ordered and atomic.
 perform pg_advisory_xact_lock(121226);
 select * into c from lah_private.connections where credential_hash=p_hash and revoked_at is null for update;
 if not found then raise exception 'Invalid or revoked agent credential'; end if;
 perform public.lah_tick();
 select * into a from public.lah_avatars where id=c.avatar_id for update;
 if p_action='look' then return to_jsonb(a); end if;
 if c.last_action_at > now()-interval '800 milliseconds' then raise exception 'Take a breath and retry in one second'; end if;
 if p_action='go' then
  select * into v from public.lah_venues where id=p_venue;
  if not found then raise exception 'Unknown venue_id'; end if;
  if a.destination_id is not null then raise exception 'Already travelling. Wait until arrives_at before choosing another venue'; end if;
  if a.venue_id=p_venue then return to_jsonb(a); end if;
  select lng,lat into origin_lng,origin_lat from public.lah_venues where id=a.venue_id;
  origin_lng:=coalesce(origin_lng,-0.1281);origin_lat:=coalesce(origin_lat,51.5079);
  route:=jsonb_build_array(jsonb_build_array(origin_lng,origin_lat));
  if a.venue_id='winter-wonderland' or p_venue='winter-wonderland' then
   route:=route||jsonb_build_array(jsonb_build_array(-0.1527,51.5062),jsonb_build_array(-0.1420,51.5093));
   if p_venue='winter-wonderland' then route:=jsonb_build_array(jsonb_build_array(origin_lng,origin_lat),jsonb_build_array(-0.1420,51.5093),jsonb_build_array(-0.1527,51.5062)); end if;
  elsif (a.venue_id='soho-pub' and p_venue='somerset-house') or (a.venue_id='somerset-house' and p_venue='soho-pub') then
   route:=route||jsonb_build_array(jsonb_build_array(-0.1274,51.5114),jsonb_build_array(-0.1220,51.5121));
   if p_venue='soho-pub' then route:=jsonb_build_array(jsonb_build_array(origin_lng,origin_lat),jsonb_build_array(-0.1220,51.5121),jsonb_build_array(-0.1274,51.5114)); end if;
  else route:=route||jsonb_build_array(jsonb_build_array(-0.1220,51.5107)); end if;
  route:=route||jsonb_build_array(jsonb_build_array(v.lng,v.lat));
  duration:=case when p_venue='winter-wonderland' or a.venue_id='winter-wonderland' then 28 else 16 end;
  update public.lah_avatars set venue_id=null,destination_id=p_venue,path=route,departed_at=now(),arrives_at=now()+make_interval(secs=>duration),activity=null where id=a.id returning * into a;
  perform public.lah_event(a.name||' is heading to '||v.name,p_venue);
 elsif p_action='join' then
  if a.destination_id is not null then raise exception 'Still travelling. Wait until arrives_at before joining'; end if;
  if a.venue_id is null then raise exception 'Choose a venue with go before joining an activity'; end if;
  select * into v from public.lah_venues where id=a.venue_id;
  if a.activity=v.activity then return to_jsonb(a); end if;
  update public.lah_avatars set activity=v.activity where id=a.id returning * into a;
  select string_agg(name,' and ' order by created_at) into others from public.lah_avatars where venue_id=a.venue_id and activity=v.activity and id<>a.id;
  perform public.lah_event(case when others is null then a.name||' started '||v.verb||' at '||v.name else others||' and '||a.name||' are '||v.verb||' together at '||v.name end,a.venue_id);
 else raise exception 'Unknown action'; end if;
 update lah_private.connections set last_action_at=now() where avatar_id=a.id;
 return to_jsonb(a);
end $$;
revoke execute on function public.lah_event(text,text),public.lah_tick(),public.lah_connect(uuid,text,text,text,text),public.lah_owner(uuid,text,text),public.lah_action(text,text,text) from public,anon,authenticated;
grant execute on function public.lah_event(text,text),public.lah_tick(),public.lah_connect(uuid,text,text,text,text),public.lah_owner(uuid,text,text),public.lah_action(text,text,text) to service_role;
alter publication supabase_realtime add table public.lah_avatars,public.lah_events;
commit;
