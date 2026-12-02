begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(49);

insert into auth.users (id) values
  ('71000000-0000-4000-8000-000000000001'),
  ('71000000-0000-4000-8000-000000000002'),
  ('71000000-0000-4000-8000-000000000003');
insert into garden_social.players (user_id, code) values
  ('71000000-0000-4000-8000-000000000001', 'DDDEEEEEEEEE'),
  ('71000000-0000-4000-8000-000000000002', 'EEEFFFFFFFFF'),
  ('71000000-0000-4000-8000-000000000003', 'FFF000000000');
insert into garden_social.friendships (id, sender_id, recipient_id, accepted) values
  ('72000000-0000-4000-8000-000000000001', '71000000-0000-4000-8000-000000000001', '71000000-0000-4000-8000-000000000002', true),
  ('72000000-0000-4000-8000-000000000002', '71000000-0000-4000-8000-000000000001', '71000000-0000-4000-8000-000000000003', false);

do $$ begin perform set_config('test.preview',
  '{"pots":{"left":{"plantId":"rosie","plantedAt":1000},"center":null,"right":null,"hanging":null},"lamps":["right"],"daylight":{"enabled":false,"dayMinutes":15,"nightMinutes":10}}', true);
end $$;

do $$ begin perform set_config('test.special_preview',
  '{"bench":true,"largePot":true,"pots":{"left":null,"center":{"plantId":"dwarf-orange","plantedAt":1000,"growthCheckpoint":{"at":81000,"elapsedMs":80000}},"right":null,"hydroponic":{"plantId":"lettuce","plantedAt":2000}},"lamps":[],"daylight":{"enabled":false,"dayMinutes":15,"nightMinutes":10}}', true);
end $$;

set local role anon;
select throws_ok(
  $$select public.visit_friend_garden('72000000-0000-4000-8000-000000000001')$$,
  '42501', null, 'a visit requires authentication'
);
select throws_ok(
  $$select public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')$$,
  '42501', null, 'the current visit also requires authentication'
);
reset role;
set local role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true); end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->>'status', 'not-shared', 'a friend can distinguish a garden that has not synced');
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"coins":100,"owner_id":"71000000-0000-4000-8000-000000000001"}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'publishing cannot add private fields or select another owner'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.preview')::jsonb, '{pots,left,plantId}', '"pothos"'))$$,
  '22023', 'invalid_garden_preview', 'a trailing plant must be in a hanging slot'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.preview')::jsonb, '{pots,left,extra}', '"private"'))$$,
  '22023', 'invalid_garden_preview', 'nested fields are restricted'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.preview')::jsonb, '{pots,left}', '123'))$$,
  '22023', 'invalid_garden_preview', 'malformed pots are rejected'
);
select throws_ok('select * from garden_social.garden_previews', '42501', null, 'preview table is private');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select ok(public.publish_garden_preview(current_setting('test.preview')::jsonb), 'owner can publish a view');
select ok(public.publish_garden_preview(jsonb_set(current_setting('test.preview')::jsonb, '{lamps}', '["left","right"]')), 'owner can update decorations');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000003', true); end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->>'status', 'unavailable', 'outsiders cannot visit an accepted friendship');
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000002')->>'status', 'unavailable', 'pending friends cannot visit');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true); end $$;
select is(
  public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden',
  jsonb_set(current_setting('test.preview')::jsonb, '{lamps}', '["left","right"]'),
  'friend reads the updated view'
);

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select ok(public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"curtain":"sage-linen"}'::jsonb), 'owner can publish the installed curtain');
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"curtain":{"owned":true}}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'the preview cannot include private decoration ownership'
);
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"curtain":"unrecognized-asset"}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'only the supported curtain art is allowed'
);
do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true); end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->>'curtain', 'sage-linen', 'friend sees the installed curtain');
do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(jsonb_set(current_setting('test.preview')::jsonb, '{lamps}', '["left"]'));
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->>'curtain', 'sage-linen', 'an older client cannot erase the installed curtain');
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->'lamps', '["left"]'::jsonb, 'older clients can still update the rest of the preview');
do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"curtain":null}'::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->>'curtain', null::text, 'a stored curtain disappears');
do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select ok(public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"scene":"lantern-river"}'::jsonb), 'owner can equip a known scene');
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"scene":"unknown"}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'unknown scene is rejected'
);
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"ownedScenes":["original"]}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'private scene ownership cannot be published'
);
do $$ begin
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->>'scene', 'lantern-river', 'a legacy publish preserves the scene seen by a friend');
do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select ok(public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"stool":true}'::jsonb), 'owner can place the stool');
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"stool":"stored"}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'the preview only accepts the placement flag'
);
do $$ begin
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->'stool', 'true'::jsonb, 'a legacy publish preserves the stool seen by a friend');
do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"stool":false}'::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->'stool', 'false'::jsonb, 'storing the stool hides it from friends');
do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select ok(public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"teaTable":true}'::jsonb), 'owner can place the tea table');
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"teaTable":"installed"}'::jsonb)$$,
  '22023', 'invalid_garden_preview', 'only the tea table placement flag can be shared'
);
do $$ begin
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"stool":true}'::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->'teaTable', 'true'::jsonb, 'an older client cannot erase the tea table');
do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"teaTable":false}'::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden'->'teaTable', 'false'::jsonb, 'storing the tea table hides it from friends');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true); end $$;
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{bench}', '"installed"'))$$,
  '22023', 'invalid_garden_preview', 'the bench exposes only its placement flag'
);
select throws_ok(
  $$select public.publish_garden_preview(current_setting('test.special_preview')::jsonb - 'bench')$$,
  '22023', 'invalid_garden_preview', 'a current layout must specify both flags'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{pots,left}', '{"plantId":"rosie","plantedAt":1000}'))$$,
  '22023', 'invalid_garden_preview', 'a placed bench requires an empty left pot'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{largePot}', 'false'))$$,
  '22023', 'invalid_garden_preview', 'dwarf orange requires a large pot'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{pots,right}', '{"plantId":"dwarf-orange","plantedAt":1000}'))$$,
  '22023', 'invalid_garden_preview', 'dwarf orange can only be shared in the middle pot'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{pots,right}', '{"plantId":"lettuce","plantedAt":1000}'))$$,
  '22023', 'invalid_garden_preview', 'lettuce must be in the hydroponic tube'
);
select throws_ok(
  $$select public.publish_garden_preview(jsonb_set(current_setting('test.special_preview')::jsonb, '{pots,hydroponic,plantId}', '"rosie"'))$$,
  '22023', 'invalid_garden_preview', 'ordinary plants cannot occupy the tube'
);
select ok(public.publish_garden_preview(current_setting('test.special_preview')::jsonb), 'owner can publish the special garden');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000003', true); end $$;
select is(public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->>'status', 'unavailable', 'outsiders cannot visit with the current RPC');
select is(public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000002')->>'status', 'unavailable', 'pending invitations cannot visit with the current RPC');

do $$ begin perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true); end $$;
select is(
  public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->'garden'->'pots',
  current_setting('test.special_preview')::jsonb->'pots',
  'accepted friend sees both plants and their timestamps'
);
select is(
  (public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->'garden') - array['scene','stool','curtain','teaTable'],
  '{"pots":{"left":null,"center":null,"right":null},"lamps":[],"daylight":{"enabled":false,"dayMinutes":15,"nightMinutes":10}}'::jsonb,
  'older visitors receive only plants and layout features their renderer supports'
);

do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select ok(
  public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->'garden' @>
  (current_setting('test.special_preview')::jsonb - array['lamps','daylight']),
  'an older publisher preserves the special layout even if it sends a left plant'
);

do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(
    jsonb_set(current_setting('test.preview')::jsonb, '{pots,hydroponic}', 'null') || '{"bench":false,"largePot":true}'::jsonb
  );
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select ok(
  public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->'garden'
    @> '{"bench":false,"largePot":true,"pots":{"left":{"plantId":"rosie"},"hydroponic":null,"center":null}}'::jsonb,
  'storing the bench restores the left pot and harvest leaves an empty tube'
);
do $$ begin
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000001', true);
  perform public.publish_garden_preview(current_setting('test.preview')::jsonb || '{"bench":false,"largePot":false}'::jsonb);
  perform set_config('request.jwt.claim.sub', '71000000-0000-4000-8000-000000000002', true);
end $$;
select is(
  public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->'garden'#>'{pots,hydroponic}',
  null::jsonb, 'a new garden can erase a previously installed tube'
);
do $$ begin perform public.remove_garden_friend('72000000-0000-4000-8000-000000000001'); end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->>'status', 'unavailable', 'unfriending revokes future reads');
select is(public.visit_friend_garden_v2('72000000-0000-4000-8000-000000000001')->>'status', 'unavailable', 'unfriending revokes the current visit');

select * from finish();
rollback;
