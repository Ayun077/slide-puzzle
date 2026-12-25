-- 有新回饋就傳到自己的 Discord（2026-12-25）。先跑過 feedback.sql 才能跑這份；重跑沒關係。
-- 只要改一個地方：下面 insert 那段單引號裡的四個字，換成 Discord 的 Webhook 網址（單引號要留著）。
-- 通知最後附一行回信指令，要跑過 feedback-reply.sql 才能用。
-- 網址等於密碼，填好的版本不要存進 repo、不要傳給別人。

create extension if not exists pg_net;
create schema if not exists private;   -- 這個 schema 不對外開放，遊戲讀不到
revoke all on schema private from public, anon, authenticated;
create table if not exists private.feedback_notify (one boolean primary key default true check (one), url text not null);

insert into private.feedback_notify (url) values (
  '貼在這裡'
) on conflict (one) do update set url = excluded.url;

do $$ begin
  if (select url from private.feedback_notify) !~ '^https://(\w+\.)?discord(app)?\.com/api/webhooks/\d+/[\w-]+$' then
    raise exception '還沒貼 Webhook 網址，或網址前後多了字';
  end if;
end $$;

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
    || E'\n```sql\nselect private.reply(''' || left(new.id::text, 8) || E''', $$在這裡寫回信$$);\n```';
  -- allowed_mentions 留空：玩家打 @everyone 也不會真的叫人
  perform net.http_post(url := hook, body := jsonb_build_object('content', left(msg, 1900), 'allowed_mentions', jsonb_build_object('parse', '[]'::jsonb)));
  return new;
exception when others then
  return new;  -- 通知失敗也要讓回饋照樣存進去
end;
$fn$;
revoke all on function private.feedback_to_discord() from public, anon, authenticated;

drop trigger if exists feedback_to_discord on public.feedback;
create trigger feedback_to_discord after insert on public.feedback for each row execute function private.feedback_to_discord();

-- 跑完馬上傳一則測試到 Discord
select net.http_post(url := (select url from private.feedback_notify), body := '{"content":"回饋通知接好了"}'::jsonb) as 已送出測試;

-- 不想再收：drop trigger feedback_to_discord on public.feedback;
