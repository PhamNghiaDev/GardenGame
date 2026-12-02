alter table garden_social.plant_gifts
  drop constraint plant_gifts_plant_id_check,
  add constraint plant_gifts_plant_id_check check (plant_id in (
    'rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea',
    'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5', 'dwarf-orange', 'lettuce'
  ));

create function public.garden_plant_gifts_v2()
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
revoke all on function public.garden_plant_gifts_v2() from public, anon, authenticated;
grant execute on function public.garden_plant_gifts_v2() to authenticated;

create or replace function public.garden_plant_gifts()
returns jsonb language sql stable security definer set search_path = '' as $$
  -- Older inboxes cannot render these two species. The gifts remain unclaimed.
  select coalesce(jsonb_agg(gift order by position), '[]'::jsonb)
  from jsonb_array_elements(public.garden_plant_gifts_v2()) with ordinality as inbox(gift, position)
  where gift->>'plantId' not in ('dwarf-orange', 'lettuce');
$$;

create or replace function public.send_garden_plant_gift(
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
  if request_id is null or gift_plant is null or gift_plant not in (
    'rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea',
    'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5', 'dwarf-orange', 'lettuce'
  ) then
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
