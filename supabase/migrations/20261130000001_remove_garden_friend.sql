create function public.remove_garden_friend(friendship_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  player uuid := auth.uid();
begin
  if player is null then
    raise insufficient_privilege;
  end if;

  delete from garden_social.friendships
  where id = friendship_id and accepted
    and (sender_id = player or recipient_id = player);
end;
$$;

revoke all on function public.remove_garden_friend(uuid) from public, anon, authenticated;
grant execute on function public.remove_garden_friend(uuid) to authenticated;
