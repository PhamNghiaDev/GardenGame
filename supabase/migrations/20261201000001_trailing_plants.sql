alter table garden_social.plant_gifts
  drop constraint plant_gifts_plant_id_check,
  add constraint plant_gifts_plant_id_check check (plant_id in ('rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5'));

create or replace function garden_social.valid_garden_preview(preview jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  slot text;
  pot jsonb;
  checkpoint jsonb;
  pots jsonb := preview->'pots';
  daylight jsonb := preview->'daylight';
  lamps jsonb := preview->'lamps';
begin
  if jsonb_typeof(preview) is distinct from 'object' or octet_length(preview::text) > 4096
    or jsonb_typeof(pots) is distinct from 'object'
    or jsonb_typeof(daylight) is distinct from 'object'
    or jsonb_typeof(lamps) is distinct from 'array' then
    return false;
  end if;

  if preview - array['pots','lamps','daylight','curtain'] <> '{}'::jsonb
    or (preview ? 'curtain' and preview->'curtain' not in ('"sage-linen"'::jsonb, 'null'::jsonb))
    or not (pots ?& array['left','center','right'])
    or pots - array['left','center','right','hanging','hangingLeft','hangingRight'] <> '{}'::jsonb
    or daylight - array['enabled','dayMinutes','nightMinutes'] <> '{}'::jsonb
    or jsonb_typeof(daylight->'enabled') is distinct from 'boolean'
    or jsonb_typeof(daylight->'dayMinutes') is distinct from 'number'
    or jsonb_typeof(daylight->'nightMinutes') is distinct from 'number'
    or exists (select 1 from jsonb_array_elements(lamps) as item where item not in ('"left"'::jsonb, '"center"'::jsonb, '"right"'::jsonb))
    or (select count(distinct item) from jsonb_array_elements(lamps) as item) <> jsonb_array_length(lamps) then
    return false;
  end if;

  if (daylight->>'dayMinutes')::numeric not between 1 and 1440
    or (daylight->>'nightMinutes')::numeric not between 1 and 1440
    or (daylight->>'dayMinutes') !~ '^[0-9]+$'
    or (daylight->>'nightMinutes') !~ '^[0-9]+$' then
    return false;
  end if;

  for slot, pot in select key, value from jsonb_each(pots) loop
    if pot = 'null'::jsonb then continue; end if;
    if jsonb_typeof(pot) <> 'object' then return false; end if;
    if pot - array['plantId','plantedAt','wetUntil','growthCheckpoint'] <> '{}'::jsonb
      or jsonb_typeof(pot->'plantId') is distinct from 'string'
      or pot->>'plantId' not in ('rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5')
      or (pot->>'plantId' in ('pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine') and slot in ('left','center','right'))
      or jsonb_typeof(pot->'plantedAt') is distinct from 'number'
      or pot->>'plantedAt' !~ '^[0-9]{1,16}$'
      or (pot ? 'wetUntil' and (
        jsonb_typeof(pot->'wetUntil') <> 'number' or pot->>'wetUntil' !~ '^[0-9]{1,16}$'
      )) then
      return false;
    end if;

    if pot ? 'growthCheckpoint' then
      checkpoint := pot->'growthCheckpoint';
      if jsonb_typeof(checkpoint) <> 'object' then return false; end if;
      if checkpoint - array['at','elapsedMs'] <> '{}'::jsonb
        or jsonb_typeof(checkpoint->'at') is distinct from 'number'
        or checkpoint->>'at' !~ '^[0-9]{1,16}$'
        or jsonb_typeof(checkpoint->'elapsedMs') is distinct from 'number' then
        return false;
      end if;
      if (checkpoint->>'at')::numeric < (pot->>'plantedAt')::numeric
        or (checkpoint->>'elapsedMs')::numeric < 0 then
        return false;
      end if;
    end if;
  end loop;
  return true;
end;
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
  if request_id is null or gift_plant is null or
      gift_plant not in ('rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5') then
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
