-- 五款遊戲共用的玩家回饋單（2026-12-25）
-- 在昭和那個 Supabase 專案的「SQL Editor」貼上整份按 Run。重複執行也不會出錯，不會刪掉已經收到的回饋。
--
-- 遊戲只能「投進來」，讀不到任何人的回饋；看的人只有後台（Table Editor → feedback）。
-- 不記帳號、裝置代碼、IP。題目和答案一律存繁體中文，打開表格就看得懂。

create table if not exists public.feedback (
  id uuid primary key,
  created_at timestamptz not null default now(),
  game text not null check (game in ('showa', 'shimenawa', 'monster', 'darwin', 'camp')),
  lang text not null default '' check (char_length(lang) <= 8),
  ver text not null default '' check (char_length(ver) <= 16),
  progress text not null default '' check (char_length(progress) <= 40),
  answers jsonb not null default '{}' check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) <= 1000),
  stuck text not null default '' check (char_length(stuck) <= 60),
  wish text not null default '' check (char_length(wish) <= 60)
);
create index if not exists feedback_game_time on public.feedback (game, created_at desc);
create index if not exists feedback_time on public.feedback (created_at);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

-- 回傳 'ok' 收到（同一張重送也算收到）、'busy' 收太多了請遊戲晚點再送
create or replace function public.submit_feedback(
  p_id uuid, p_game text, p_lang text default '', p_ver text default '', p_progress text default '',
  p_answers jsonb default '{}', p_stuck text default '', p_wish text default ''
) returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.feedback where id = p_id) then
    return 'ok';
  end if;
  -- 防灌水：全部加起來一小時 300 張、一天 2000 張
  if (select count(*) from public.feedback where created_at > now() - interval '1 hour') >= 300
     or (select count(*) from public.feedback where created_at > now() - interval '1 day') >= 2000 then
    return 'busy';
  end if;
  insert into public.feedback (id, game, lang, ver, progress, answers, stuck, wish)
  values (p_id, p_game, coalesce(p_lang, ''), coalesce(p_ver, ''), coalesce(p_progress, ''), coalesce(p_answers, '{}'), coalesce(p_stuck, ''), coalesce(p_wish, ''))
  on conflict (id) do nothing;
  return 'ok';
end;
$$;
revoke all on function public.submit_feedback(uuid, text, text, text, text, jsonb, text, text) from public;
grant execute on function public.submit_feedback(uuid, text, text, text, text, jsonb, text, text) to anon, authenticated;

-- ===================== 看結果用（要看時再貼，不用跟著上面一起跑） =====================
-- 1) 每款每題各答案幾票
-- select game, a.key as 題目, a.value as 答案, count(*) as 票數
-- from public.feedback, jsonb_each_text(answers) a group by 1, 2, 3 order by 1, 2, 4 desc;
--
-- 2) 有寫字的，新的在前
-- select created_at at time zone 'Asia/Taipei' as 時間, game, progress as 玩到, stuck as 卡在, wish as 想要, answers
-- from public.feedback where stuck <> '' or wish <> '' order by created_at desc limit 100;
