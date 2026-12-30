-- 昭和遊技場 · 刪除帳號
-- 使用方式：先跑過 ladder.sql、account.sql、wallet.sql（有用無盡榜的話還有 endless.sql），
--           再到 Supabase 後台 → SQL Editor → New query → 貼上全部 → Run。可重複執行。
--
-- Google Play 規定：遊戲能建立帳號，就要讓玩家在遊戲裡自己刪除帳號與相關資料。
-- sp_delete_account() 只刪「呼叫的人自己」的資料：
--   * 排位名札與戰績（vs_players；vs_reports、vs_starts、vs_cards、vs_plates 會跟著一起刪）
--   * 御用金、帳本、擁有物、好友、送禮紀錄、好友碼、房號（sp_*）
--   * 無盡千本紀錄（endless_scores）
--   * 本週名台成績（weekly_scores）、遊玩紀錄（sp_runlog）
--   * 每日番付成績（daily_scores，跟著登入帳號一起刪，這裡不用另外寫）
--   * 登入帳號本身（auth.users；綁定的 Google 資料與登入權杖跟著一起刪）
-- 留下的：vs_matches 裡的對局結果。那是對手的戰績依據，刪掉這邊的名札之後，
--         裡面只剩一個對不到任何人的代碼。
-- 之後接上付款時：購買紀錄要另外放一張表並保留（退款、帳務爭議要查），不要放在會被這裡刪掉的表。

create or replace function public.sp_delete_account()
returns json language plpgsql volatile security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not signed in'; end if;

  delete from public.sp_friends where uid = v_uid or friend = v_uid;
  delete from public.sp_gifts where from_uid = v_uid or to_uid = v_uid;
  delete from public.sp_owned where uid = v_uid;
  delete from public.sp_ledger where uid = v_uid;
  delete from public.sp_wallets where uid = v_uid;
  -- 沒跑過 endless.sql 的伺服器沒有這張表
  if to_regclass('public.endless_scores') is not null then
    execute 'delete from public.endless_scores where auth_uid = $1' using v_uid;
  end if;
  if to_regclass('public.weekly_scores') is not null then
    execute 'delete from public.weekly_scores where auth_uid = $1' using v_uid;
  end if;
  if to_regclass('public.sp_runlog') is not null then
    execute 'delete from public.sp_runlog where uid = $1' using v_uid;
  end if;
  if to_regclass('public.sp_saves') is not null then
    execute 'delete from public.sp_saves where uid = $1' using v_uid;
  end if;
  delete from public.vs_players where auth_uid = v_uid;
  delete from auth.users where id = v_uid;

  return json_build_object('ok', true);
end $$;

revoke execute on function public.sp_delete_account() from public, anon;
grant execute on function public.sp_delete_account() to authenticated;
