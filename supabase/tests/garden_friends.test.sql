begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select plan(21);

insert into auth.users (id) values
  ('10000000-0000-4000-8000-000000000001'),
  ('10000000-0000-4000-8000-000000000002'),
  ('10000000-0000-4000-8000-000000000003');

-- Fixed public codes make the role and state transitions easy to verify.
insert into garden_social.players (user_id, code) values
  ('10000000-0000-4000-8000-000000000001', 'AAAAAAAAAAAA'),
  ('10000000-0000-4000-8000-000000000002', 'BBBBBBBBBBBB'),
  ('10000000-0000-4000-8000-000000000003', 'CCCCCCCCCCCC');

set local role anon;
select throws_ok('select public.garden_mailbox()', '42501', null, 'requires an authenticated session');
select throws_ok('select public.remove_garden_friend(null)', '42501', null, 'anonymous users cannot remove friends');
reset role;

set local role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true); end $$;
select is(public.garden_mailbox()->>'code', 'AAAAAAAAAAAA', 'returns own stable code');
select is(public.find_garden_player(' bbbbbbbbbbbb '), 'available', 'finds a player by exact code');
select is(public.find_garden_player('AAAAAAAAAAAA'), 'self', 'recognizes own code');
select throws_ok($$select public.send_garden_invite('AAAAAAAAAAAA')$$, 'P0001', 'invalid_friend_target', 'blocks self-invites');
do $$ begin
  perform public.send_garden_invite('BBBBBBBBBBBB');
  perform public.send_garden_invite('BBBBBBBBBBBB');
end $$;
select is(jsonb_array_length(public.garden_mailbox()->'entries'), 1, 'repeat sends are idempotent');
do $$ begin
  perform public.remove_garden_friend((public.garden_mailbox()->'entries'->0->>'id')::uuid);
end $$;
select is(public.find_garden_player('BBBBBBBBBBBB'), 'outgoing', 'remove friend cannot delete a pending invite');
select throws_ok(
  $$select public.respond_garden_invite((public.garden_mailbox()->'entries'->0->>'id')::uuid, true)$$,
  'P0001', 'invite_unavailable', 'sender cannot accept the invitation'
);

do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true); end $$;
select is(jsonb_array_length(public.garden_mailbox()->'entries'), 0, 'other players cannot see the invitation');

do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true); end $$;
select is(public.find_garden_player('AAAAAAAAAAAA'), 'incoming', 'receiver sees the invitation');
do $$ begin
  perform public.send_garden_invite('AAAAAAAAAAAA');
  perform public.respond_garden_invite((public.garden_mailbox()->'entries'->0->>'id')::uuid, false);
end $$;
select is(jsonb_array_length(public.garden_mailbox()->'entries'), 0, 'decline clears the single invitation');

do $$ begin
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
  perform public.send_garden_invite('BBBBBBBBBBBB');
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
  perform public.respond_garden_invite((public.garden_mailbox()->'entries'->0->>'id')::uuid, true);
end $$;
select is(public.find_garden_player('AAAAAAAAAAAA'), 'friend', 'receiver sees an accepted friend');
do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true); end $$;
select is(public.find_garden_player('BBBBBBBBBBBB'), 'friend', 'sender sees the same accepted friend');
select throws_ok('select * from garden_social.friendships', '42501', null, 'authenticated users cannot read the table directly');

do $$ begin
  perform set_config('test.garden_friendship_id', public.garden_mailbox()->'entries'->0->>'id', true);
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
  perform public.remove_garden_friend(current_setting('test.garden_friendship_id')::uuid);
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
end $$;
select is(public.find_garden_player('BBBBBBBBBBBB'), 'friend', 'a third player cannot delete the friendship');

do $$ begin
  perform public.remove_garden_friend(current_setting('test.garden_friendship_id')::uuid);
  perform public.remove_garden_friend(current_setting('test.garden_friendship_id')::uuid);
end $$;
select is(public.find_garden_player('BBBBBBBBBBBB'), 'available', 'sender can remove the friendship and retry safely');
do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true); end $$;
select is(public.find_garden_player('AAAAAAAAAAAA'), 'available', 'removal is reflected on both sides');
select is(public.garden_mailbox()->>'code', 'BBBBBBBBBBBB', 'removal preserves the player profile');

do $$ begin
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
  perform public.send_garden_invite('BBBBBBBBBBBB');
  perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
end $$;
select is(public.find_garden_player('AAAAAAAAAAAA'), 'incoming', 'former friends can send a new invite');
do $$ declare id uuid := (public.garden_mailbox()->'entries'->0->>'id')::uuid;
begin
  perform public.respond_garden_invite(id, true);
  perform public.remove_garden_friend(id);
end $$;
select is(public.find_garden_player('AAAAAAAAAAAA'), 'available', 'recipient can also remove an accepted friendship');

select * from finish();
rollback;
