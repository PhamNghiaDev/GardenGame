begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(25);

insert into auth.users (id) values
  ('30000000-0000-4000-8000-000000000001'),
  ('30000000-0000-4000-8000-000000000002'),
  ('30000000-0000-4000-8000-000000000003');
insert into garden_social.players (user_id, code) values
  ('30000000-0000-4000-8000-000000000001', 'AAABBBBBBBBB'),
  ('30000000-0000-4000-8000-000000000002', 'BBBCCCCCCCCC'),
  ('30000000-0000-4000-8000-000000000003', 'CCCDDDDDDDDD');
insert into garden_social.friendships (id, sender_id, recipient_id, accepted) values
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000002', true),
  ('40000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', false);

set local role anon;
select throws_ok('select public.garden_plant_gifts()', '42501', null, 'inbox requires authentication');
select throws_ok('select public.garden_plant_gifts_v2()', '42501', null, 'the new inbox requires authentication');
reset role;
set local role authenticated;

do $$ begin perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true); end $$;
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000001', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000002', 'rosie'),
  'unavailable', 'a pending friendship cannot send gifts');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000001', 'BBBCCCCCCCCC', '40000000-0000-4000-8000-000000000001', 'rosie'),
  'wrong-account', 'a saved operation cannot be replayed under another account');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000001', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'unknown-plant'),
  'unavailable', 'gift uses a known plant species');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000001', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'pothos'),
  'done', 'a friend can send a plant');
select is(jsonb_array_length(public.garden_plant_gifts()), 0, 'sender does not receive the gift');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000003', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'dwarf-orange'),
  'done', 'a friend can send dwarf orange');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000004', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'lettuce'),
  'done', 'a friend can send lettuce');
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000004', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'lettuce'),
  'done', 'retry acknowledges the original lettuce');

do $$ begin perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000003', true); end $$;
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000002', 'CCCDDDDDDDDD', '40000000-0000-4000-8000-000000000001', 'rosie'),
  'unavailable', 'only members of a friendship can send gifts through it');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000001', 'CCCDDDDDDDDD', '50000000-0000-4000-8000-000000000001', 'pothos'),
  'unavailable', 'other players cannot claim the gift');
select is(public.garden_plant_gifts_v2(), '[]'::jsonb, 'an outsider cannot read the special gifts');

do $$ begin
  perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000001', true);
  perform public.remove_garden_friend('40000000-0000-4000-8000-000000000001');
end $$;
select is(public.send_garden_plant_gift('50000000-0000-4000-8000-000000000001', 'AAABBBBBBBBB', '40000000-0000-4000-8000-000000000001', 'pothos'),
  'done', 'retry acknowledges the original gift after a friendship is removed');

do $$ begin perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000002', true); end $$;
select is(public.garden_plant_gifts(), '[{"id":"50000000-0000-4000-8000-000000000001","plantId":"pothos","senderCode":"AAABBBBBBBBB"}]'::jsonb,
  'the older inbox receives the compatible gift only');
select is(jsonb_array_length(public.garden_plant_gifts_v2()), 3, 'the new inbox sees the original gift and exactly one of each special gift');
select ok(public.garden_plant_gifts_v2() @> '[{"plantId":"dwarf-orange"},{"plantId":"lettuce"}]'::jsonb, 'the inbox returns both special plant identifiers');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000003', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000003', 'lettuce'),
  'unavailable', 'the recipient cannot change a gift species when claiming');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000003', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000003', 'dwarf-orange'),
  'done', 'the recipient can claim a dwarf orange');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000004', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000004', 'lettuce'),
  'done', 'the recipient can claim lettuce');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000004', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000004', 'lettuce'),
  'done', 'retry returns the same lettuce claim receipt');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000001', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000001', 'pothos'),
  'done', 'the recipient can claim');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000001', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000001', 'pothos'),
  'done', 'retry returns the same claim receipt');
select is(public.claim_garden_plant_gift('60000000-0000-4000-8000-000000000002', 'BBBCCCCCCCCC', '50000000-0000-4000-8000-000000000001', 'pothos'),
  'unavailable', 'a second operation cannot claim the gift again');
select is(jsonb_array_length(public.garden_plant_gifts()), 0, 'claimed gifts leave the inbox');

select * from finish();
rollback;
