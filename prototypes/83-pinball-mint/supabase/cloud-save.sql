-- 昭和遊技場：單機進度雲端備份（Supabase SQL Editor 執行，可重複執行）
-- 綁定 Google 帳號後自動備份單機進度（30 關、彈珠、研磨、魂匣、齒輪、遊技券、金錠等），換手機可一鍵還原。

create table if not exists public.sp_saves (
  uid        uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  cleared    int not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.sp_saves enable row level security;

drop policy if exists sp_saves_own on public.sp_saves;
create policy sp_saves_own on public.sp_saves
  for all using (auth.uid() = uid) with check (auth.uid() = uid);

create or replace function public.sp_save_put(p_data jsonb, p_cleared int default 0)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'bad save data'; end if;
  if octet_length(p_data::text) > 200000 then raise exception 'save too large'; end if;

  insert into public.sp_saves (uid, data, cleared, updated_at)
  values (v_uid, p_data, greatest(0, coalesce(p_cleared, 0)), now())
  on conflict (uid) do update set
    data = excluded.data,
    cleared = excluded.cleared,
    updated_at = now();

  return jsonb_build_object('ok', true, 'updated_at', now());
end;
$$;

create or replace function public.sp_save_get()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row public.sp_saves;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  select * into v_row from public.sp_saves where uid = v_uid;
  if not found then
    return jsonb_build_object('found', false);
  end if;
  return jsonb_build_object(
    'found', true,
    'data', v_row.data,
    'cleared', v_row.cleared,
    'updated_at', v_row.updated_at
  );
end;
$$;

create or replace function public.sp_save_delete()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  delete from public.sp_saves where uid = v_uid;
  return jsonb_build_object('ok', true);
end;
$$;

revoke execute on function public.sp_save_put(jsonb, int) from public, anon;
revoke execute on function public.sp_save_get() from public, anon;
revoke execute on function public.sp_save_delete() from public, anon;
grant execute on function public.sp_save_put(jsonb, int) to authenticated;
grant execute on function public.sp_save_get() to authenticated;
grant execute on function public.sp_save_delete() to authenticated;
