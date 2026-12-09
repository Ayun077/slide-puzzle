-- 方塊露營：玩家自己刪除線上紀錄（2026-12-09，Google Play 要求遊戲內要能刪除帳號與資料）
-- 在 Supabase「SQL Editor」貼上整份按 Run（要先跑過 schema.sql、player_names.sql、events.sql）。重複執行也不會出錯。
--
-- 遊戲：設定 → 更多設定 → 刪除線上紀錄 → 呼叫 bf_delete_account()
-- 刪掉呼叫者自己的：每關排行成績、自訂名字、遊玩統計、訪客登入帳號本身。
-- 三張表都設了 on delete cascade，刪 auth.users 就會跟著刪；這裡仍逐張刪，日後新增的表沒設 cascade 也不會漏。
-- 只刪自己的：沒有參數，一律用 auth.uid()。

create or replace function public.bf_delete_account()
returns json
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not signed in';
  end if;
  delete from public.level_times where user_id = v_uid;
  delete from public.player_names where user_id = v_uid;
  delete from public.events where user_id = v_uid;
  delete from auth.users where id = v_uid;
  return json_build_object('ok', true);
end $$;

revoke execute on function public.bf_delete_account() from public, anon;
grant execute on function public.bf_delete_account() to authenticated;

-- 隱私權政策寫「匿名遊玩統計最多保存 2 年」。每隔幾個月在 SQL Editor 手動跑一次：
--   delete from public.events where created_at < now() - interval '2 years';
-- 或在 Supabase 後台 Database → Extensions 開 pg_cron 後排程（每月 1 號清一次）：
--   select cron.schedule('bf-events-retention', '0 3 1 * *', $$delete from public.events where created_at < now() - interval '2 years'$$);
