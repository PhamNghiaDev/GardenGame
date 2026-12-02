create or replace function garden_social.valid_garden_preview(preview jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  slot text;
  pot jsonb;
  plant text;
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

  if preview - array['pots','lamps','daylight','curtain','scene','stool','teaTable','bench','largePot'] <> '{}'::jsonb
    or (preview ? 'bench') <> (preview ? 'largePot')
    or (preview ? 'bench' and jsonb_typeof(preview->'bench') <> 'boolean')
    or (preview ? 'largePot' and jsonb_typeof(preview->'largePot') <> 'boolean')
    or (preview->'bench' = 'true'::jsonb and pots->'left' is distinct from 'null'::jsonb)
    or (preview ? 'teaTable' and jsonb_typeof(preview->'teaTable') <> 'boolean')
    or (preview ? 'stool' and jsonb_typeof(preview->'stool') <> 'boolean')
    or (preview ? 'scene' and (jsonb_typeof(preview->'scene') <> 'string'
        or preview->>'scene' not in ('original','lakeside-village','misty-tea-hills','lantern-river','seabreeze-lighthouse')))
    or (preview ? 'curtain' and preview->'curtain' not in ('"sage-linen"'::jsonb, 'null'::jsonb))
    or not (pots ?& array['left','center','right'])
    or pots - array['left','center','right','hanging','hangingLeft','hangingRight','hydroponic'] <> '{}'::jsonb
    or (pots ? 'hydroponic' and not (preview ? 'bench'))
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
    plant := pot->>'plantId';
    if pot - array['plantId','plantedAt','wetUntil','growthCheckpoint'] <> '{}'::jsonb
      or jsonb_typeof(pot->'plantId') is distinct from 'string'
      or plant not in ('rosie', 'pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine', 'plant-2', 'plant-3', 'plant-4', 'plant-5', 'dwarf-orange', 'lettuce')
      or (plant in ('pothos', 'string-of-pearls', 'string-of-hearts', 'bougainvillea', 'purple-bell-vine') and slot in ('left','center','right'))
      or (plant = 'dwarf-orange' and (slot <> 'center' or preview->'largePot' is distinct from 'true'::jsonb))
      or ((plant = 'lettuce') <> (slot = 'hydroponic'))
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

create function garden_social.merge_garden_preview(previous jsonb, incoming jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  pots jsonb := incoming->'pots';
begin
  if incoming ? 'bench' then
    return previous || incoming;
  end if;

  -- Older builds cannot represent the new layout. Keep its special slots while
  -- accepting changes to the fields and ordinary pots those builds understand.
  if previous->'bench' = 'true'::jsonb then
    pots := jsonb_set(pots, '{left}', 'null'::jsonb);
  end if;
  if previous#>>'{pots,center,plantId}' = 'dwarf-orange' then
    pots := jsonb_set(pots, '{center}', previous#>'{pots,center}');
  end if;
  if (previous->'pots') ? 'hydroponic' then
    pots := jsonb_set(pots, '{hydroponic}', previous#>'{pots,hydroponic}');
  end if;
  return previous || incoming || jsonb_build_object('pots', pots);
end;
$$;
revoke all on function garden_social.merge_garden_preview(jsonb, jsonb) from public, anon, authenticated;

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

  insert into garden_social.garden_previews as existing (owner_id, garden) values (player, preview)
    on conflict (owner_id) do update
      set garden = garden_social.merge_garden_preview(existing.garden, excluded.garden)
      where existing.garden is distinct from garden_social.merge_garden_preview(existing.garden, excluded.garden);
  return true;
end;
$$;

create function public.visit_friend_garden_v2(friendship_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
  preview jsonb;
begin
  if player is null then raise insufficient_privilege; end if;

  select g.garden into preview
    from garden_social.friendships f
    left join garden_social.garden_previews g
      on g.owner_id = case when f.sender_id = player then f.recipient_id else f.sender_id end
    where f.id = friendship_id and f.accepted
      and (f.sender_id = player or f.recipient_id = player);

  if not found then return jsonb_build_object('status', 'unavailable'); end if;
  if preview is null then return jsonb_build_object('status', 'not-shared'); end if;
  return jsonb_build_object('status', 'ready', 'garden', preview);
end;
$$;
revoke all on function public.visit_friend_garden_v2(uuid) from public, anon, authenticated;
grant execute on function public.visit_friend_garden_v2(uuid) to authenticated;

create or replace function public.visit_friend_garden(friendship_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  visit jsonb := public.visit_friend_garden_v2(friendship_id);
  preview jsonb := visit->'garden';
begin
  if visit->>'status' <> 'ready' then return visit; end if;

  -- The older renderer has no artwork for the new plant identifiers.
  preview := (preview - array['bench','largePot']) #- '{pots,hydroponic}';
  if preview#>>'{pots,center,plantId}' = 'dwarf-orange' then
    preview := jsonb_set(preview, '{pots,center}', 'null'::jsonb);
  end if;
  return jsonb_set(visit, '{garden}', preview);
end;
$$;
