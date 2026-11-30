create schema garden_social;
revoke all on schema garden_social from public;

create table garden_social.players (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
);

create table garden_social.friendships (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references garden_social.players (user_id) on delete cascade,
  recipient_id uuid not null references garden_social.players (user_id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  check (sender_id <> recipient_id)
);

create unique index friendship_pair on garden_social.friendships (
  least(sender_id, recipient_id), greatest(sender_id, recipient_id)
);
create index friendship_sender on garden_social.friendships (sender_id);
create index friendship_recipient on garden_social.friendships (recipient_id);

alter table garden_social.players enable row level security;
alter table garden_social.friendships enable row level security;
revoke all on all tables in schema garden_social from public, anon, authenticated;

create function public.garden_mailbox()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
  own_code text;
  entries jsonb;
begin
  if player is null then
    raise insufficient_privilege;
  end if;

  insert into garden_social.players (user_id) values (player)
    on conflict (user_id) do nothing;
  select code into own_code from garden_social.players where user_id = player;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', f.id,
    'code', other.code,
    'kind', case when f.accepted then 'friend'
                 when f.sender_id = player then 'outgoing' else 'incoming' end
  ) order by f.created_at desc, f.id), '[]'::jsonb)
  into entries
  from garden_social.friendships f
  join garden_social.players other on other.user_id =
    case when f.sender_id = player then f.recipient_id else f.sender_id end
  where f.sender_id = player or f.recipient_id = player;

  return jsonb_build_object('code', own_code, 'entries', entries);
end;
$$;

create function public.find_garden_player(friend_code text)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
  target uuid;
begin
  if player is null then
    raise insufficient_privilege;
  end if;
  select user_id into target
    from garden_social.players where code = upper(btrim(friend_code));
  if target is null then return 'not-found'; end if;
  if target = player then return 'self'; end if;

  return coalesce((
    select case when accepted then 'friend'
                when sender_id = player then 'outgoing' else 'incoming' end
    from garden_social.friendships
    where least(sender_id, recipient_id) = least(player, target)
      and greatest(sender_id, recipient_id) = greatest(player, target)
  ), 'available');
end;
$$;

create function public.send_garden_invite(friend_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
  target uuid;
begin
  if player is null then
    raise insufficient_privilege;
  end if;
  select user_id into target
    from garden_social.players where code = upper(btrim(friend_code));
  if target is null or target = player then
    raise exception 'invalid_friend_target';
  end if;
  insert into garden_social.players (user_id) values (player)
    on conflict (user_id) do nothing;
  insert into garden_social.friendships (sender_id, recipient_id) values (player, target)
    on conflict do nothing;
end;
$$;

create function public.respond_garden_invite(invite_id uuid, accept_invite boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
begin
  if player is null then
    raise insufficient_privilege;
  end if;
  if accept_invite then
    update garden_social.friendships set accepted = true
      where id = invite_id and recipient_id = player and not accepted;
  else
    delete from garden_social.friendships
      where id = invite_id and recipient_id = player and not accepted;
  end if;
  if not found then
    raise exception 'invite_unavailable';
  end if;
end;
$$;

revoke all on function public.garden_mailbox(),
  public.find_garden_player(text), public.send_garden_invite(text),
  public.respond_garden_invite(uuid, boolean) from public, anon, authenticated;
grant execute on function public.garden_mailbox(),
  public.find_garden_player(text), public.send_garden_invite(text),
  public.respond_garden_invite(uuid, boolean) to authenticated;
