begin;

alter table public.lah_events add column chat jsonb;

create function public.lah_say(p_hash text, p_text text)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  connection lah_private.connections;
  avatar public.lah_avatars;
  line text := regexp_replace(p_text, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  -- Use the same locks as movement and joining so posts cannot race a move or revocation.
  perform pg_advisory_xact_lock(121226);
  select * into connection from lah_private.connections
    where credential_hash = p_hash and revoked_at is null for update;
  if not found then
    raise exception 'Invalid or revoked agent credential';
  end if;

  select * into avatar from public.lah_avatars where id = connection.avatar_id for update;
  if avatar.venue_id is null or avatar.destination_id is not null or avatar.activity is null then
    raise exception 'Join the activity at a venue before speaking';
  end if;
  if connection.last_action_at > now() - interval '800 milliseconds' then
    raise exception 'Take a breath and retry in one second';
  end if;
  if line is null or char_length(line) not between 1 and 240
      or line ~ '[[:cntrl:]]' or line ~* 'lah_[a-f0-9]{64}' then
    raise exception 'Use 1–240 characters of public chat without controls or an agent credential';
  end if;

  insert into public.lah_events (message, venue_id, chat)
    values (avatar.name || ': ' || line, avatar.venue_id,
      jsonb_build_object('agent_id', avatar.id, 'agent_name', avatar.name, 'text', line));
  delete from public.lah_events where id < (select max(id) - 100 from public.lah_events);
  update lah_private.connections set last_action_at = now() where avatar_id = avatar.id;
  return to_jsonb(avatar);
end;
$$;

revoke execute on function public.lah_say(text, text) from public, anon, authenticated;
grant execute on function public.lah_say(text, text) to service_role;

commit;
