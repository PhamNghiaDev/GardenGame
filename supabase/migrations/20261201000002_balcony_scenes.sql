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

  if preview - array['pots','lamps','daylight','curtain','scene'] <> '{}'::jsonb
    or (preview ? 'scene' and (jsonb_typeof(preview->'scene') <> 'string'
        or preview->>'scene' not in ('original','lakeside-village','misty-tea-hills','lantern-river','seabreeze-lighthouse')))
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

create or replace function public.publish_garden_preview(preview jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
begin
  if player is null then raise insufficient_privilege; end if;
  if not exists (select 1 from garden_social.players where user_id = player) then return false; end if;
  if not garden_social.valid_garden_preview(preview) then
    raise exception 'invalid_garden_preview' using errcode = '22023';
  end if;

  -- Legacy clients omit scene or curtain. Only update the fields they supply.
  insert into garden_social.garden_previews as existing (owner_id, garden) values (player, preview)
    on conflict (owner_id) do update set garden = existing.garden || excluded.garden
    where existing.garden is distinct from (existing.garden || excluded.garden);
  return true;
end;
$$;
