create table garden_social.plant_gifts (
  id uuid primary key,
  sender_id uuid not null references garden_social.players (user_id) on delete cascade,
  recipient_id uuid not null references garden_social.players (user_id) on delete cascade,
  plant_id text not null check (plant_id in ('rosie', 'pothos', 'plant-2', 'plant-3', 'plant-4', 'plant-5')),
  created_at timestamptz not null default now(),
  claim_id uuid unique,
  check (sender_id <> recipient_id)
);

create index plant_gifts_unclaimed on garden_social.plant_gifts (recipient_id, created_at)
  where claim_id is null;
alter table garden_social.plant_gifts enable row level security;
revoke all on garden_social.plant_gifts from public, anon, authenticated;

create function public.garden_plant_gifts()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
begin
  if player is null then raise insufficient_privilege; end if;

  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id, 'plantId', g.plant_id, 'senderCode', sender.code
    ) order by g.created_at desc, g.id), '[]'::jsonb)
    from garden_social.plant_gifts g
    join garden_social.players sender on sender.user_id = g.sender_id
    where g.recipient_id = player and g.claim_id is null
  );
end;
$$;

create function public.send_garden_plant_gift(
  request_id uuid, account_code text, target_friendship_id uuid, gift_plant text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
  recipient uuid;
begin
  if player is null then raise insufficient_privilege; end if;
  if not exists (select 1 from garden_social.players where user_id = player and code = account_code) then
    return 'wrong-account';
  end if;
  if request_id is null or gift_plant is null or
      gift_plant not in ('rosie', 'pothos', 'plant-2', 'plant-3', 'plant-4', 'plant-5') then
    return 'unavailable';
  end if;

  -- Serialize retries so a committed gift remains acknowledged even after unfriending.
  perform pg_advisory_xact_lock(hashtextextended(request_id::text, 0));
  if exists (select 1 from garden_social.plant_gifts where id = request_id) then
    return case when exists (
      select 1 from garden_social.plant_gifts
      where id = request_id and sender_id = player and plant_id = gift_plant
    ) then 'done' else 'unavailable' end;
  end if;

  select case when sender_id = player then recipient_id else sender_id end
    into recipient
    from garden_social.friendships
    where id = target_friendship_id and accepted
      and (sender_id = player or recipient_id = player)
    for share;
  if recipient is null then return 'unavailable'; end if;

  insert into garden_social.plant_gifts (id, sender_id, recipient_id, plant_id)
    values (request_id, player, recipient, gift_plant);
  return 'done';
end;
$$;

create function public.claim_garden_plant_gift(
  request_id uuid, account_code text, target_gift_id uuid, gift_plant text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
begin
  if player is null then raise insufficient_privilege; end if;
  if not exists (select 1 from garden_social.players where user_id = player and code = account_code) then
    return 'wrong-account';
  end if;
  if request_id is null then return 'unavailable'; end if;

  update garden_social.plant_gifts set claim_id = request_id
    where id = target_gift_id and recipient_id = player and plant_id = gift_plant
      and claim_id is null;
  return case when found or exists (
    select 1 from garden_social.plant_gifts
    where id = target_gift_id and recipient_id = player and plant_id = gift_plant
      and claim_id = request_id
  ) then 'done' else 'unavailable' end;
end;
$$;

revoke all on function public.garden_plant_gifts(),
  public.send_garden_plant_gift(uuid, text, uuid, text),
  public.claim_garden_plant_gift(uuid, text, uuid, text) from public, anon, authenticated;
grant execute on function public.garden_plant_gifts(),
  public.send_garden_plant_gift(uuid, text, uuid, text),
  public.claim_garden_plant_gift(uuid, text, uuid, text) to authenticated;
