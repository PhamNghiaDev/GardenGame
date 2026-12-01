begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(32);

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

set local role anon;
select throws_ok(
  $$select public.visit_friend_garden('72000000-0000-4000-8000-000000000001')$$,
  '42501', null, 'a visit requires authentication'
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
do $$ begin perform public.remove_garden_friend('72000000-0000-4000-8000-000000000001'); end $$;
select is(public.visit_friend_garden('72000000-0000-4000-8000-000000000001')->>'status', 'unavailable', 'unfriending revokes future reads');

select * from finish();
rollback;
