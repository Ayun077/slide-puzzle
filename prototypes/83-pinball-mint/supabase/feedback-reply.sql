-- 回信給寄回饋的玩家（2026-12-25）。先跑過 feedback.sql、feedback-notify.sql 才能跑這份；整份貼上按 Run，什麼都不用改，重跑沒關係。
-- 玩家的手機記得自己寄出那張的隨機編號，開遊戲時拿編號來領回信；不用帳號，沒有編號的人領不到也列不出來。
--
-- 回信：在 Discord 長按通知 → 應用程式 → 回信（裝法見 discord-reply.ts）。Discord 不能用時，在 SQL Editor 跑下面這行也行。寫錯了再回一次會蓋掉（玩家已經領走的不會變）。
--   select private.reply('1a2b3c4d', $$謝謝你，第七關下週會改簡單一點。$$);

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
alter table public.feedback add column if not exists reply text not null default '' check (char_length(reply) <= 200);
alter table public.feedback add column if not exists replied_at timestamptz;

-- 只有後台能用
create or replace function private.reply(code text, msg text) returns text
language plpgsql set search_path = '' as $$
declare
  hit uuid[];
  g text;
begin
  msg := btrim(msg, E' \n\r\t');
  if msg in ('', '在這裡寫回信') then raise exception '還沒寫回信：把兩個 $ $ 中間的字換掉'; end if;
  if char_length(msg) > 200 then raise exception '回信最多 200 字，現在 % 字', char_length(msg); end if;
  if code !~ '^[0-9a-f-]{8,36}$' then raise exception '編號不對：照抄通知裡的那 8 碼'; end if;
  select array_agg(id) into hit from public.feedback where left(id::text, char_length(code)) = code;
  if hit is null then raise exception '找不到編號 %', code; end if;
  if cardinality(hit) > 1 then raise exception '有 % 張編號開頭一樣，請用完整編號：%', cardinality(hit), hit; end if;
  update public.feedback set reply = msg, replied_at = now() where id = hit[1] returning game into g;
  return '回好了（' || g || '）：' || msg;
end;
$$;
revoke all on function private.reply(text, text) from public, anon, authenticated;

-- 給 discord-reply.ts 用的入口，只有後台金鑰叫得動
create or replace function public.feedback_reply(code text, msg text) returns text
language sql security definer set search_path = '' as $$ select private.reply(code, msg); $$;
revoke all on function public.feedback_reply(text, text) from public, anon, authenticated;
grant execute on function public.feedback_reply(text, text) to service_role;

-- 遊戲用：拿自己的編號領回信，一次最多 20 張。回傳 {編號: 回信}，沒回的不列
create or replace function public.feedback_replies(p_ids uuid[]) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(id, reply), '{}'::jsonb) from public.feedback where id = any (p_ids[1:20]) and reply <> '';
$$;
revoke all on function public.feedback_replies(uuid[]) from public;
grant execute on function public.feedback_replies(uuid[]) to anon, authenticated;

-- 通知最後附編號，Discord 的「回信」靠它認人（跟 feedback-notify.sql 裡的同一份，改了要兩邊一起改）
create or replace function private.feedback_to_discord() returns trigger
language plpgsql security definer set search_path = '' as $fn$
declare
  hook text;
  msg text;
begin
  select url into hook from private.feedback_notify;
  if hook is null then return new; end if;
  msg := '**' || case new.game when 'showa' then '昭和遊技場' when 'shimenawa' then '百鬼注連' when 'monster' then '魔物保險'
      when 'darwin' then '達爾文牌冊' when 'camp' then '方塊露營' else new.game end || '**｜' || coalesce(new.progress, '')
    || coalesce(E'\n' || (select string_agg(a.key || '：' || a.value, '／') from jsonb_each_text(new.answers) a), '')
    || case when new.stuck <> '' then E'\n卡在：' || new.stuck else '' end
    || case when new.wish <> '' then E'\n想要：' || new.wish else '' end
    || E'\n語言：' || new.lang
    || E'\n編號：' || left(new.id::text, 8);
  -- allowed_mentions 留空：玩家打 @everyone 也不會真的叫人
  perform net.http_post(url := hook, body := jsonb_build_object('content', left(msg, 1900), 'allowed_mentions', jsonb_build_object('parse', '[]'::jsonb)));
  return new;
exception when others then
  return new;  -- 通知失敗也要讓回饋照樣存進去
end;
$fn$;
revoke all on function private.feedback_to_discord() from public, anon, authenticated;

select '回信功能裝好了' as 結果;

-- 還沒回的，新的在前：
-- select left(id::text, 8) as 編號, created_at at time zone 'Asia/Taipei' as 時間, game, lang, progress as 玩到, stuck as 卡在, wish as 想要
-- from public.feedback where reply = '' order by created_at desc limit 100;
