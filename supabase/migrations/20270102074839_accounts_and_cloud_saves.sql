-- 每个账号一行云存档，只有本人能读写自己的那一行
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  save jsonb not null default '{}'::jsonb,
  wallet jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  constraint saves_shape check (jsonb_typeof(save) = 'object' and jsonb_typeof(wallet) = 'object'),
  constraint saves_size check (octet_length(save::text) < 200000 and octet_length(wallet::text) < 200000)
);
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select on public.saves to authenticated;
grant insert (user_id, save, wallet), update (save, wallet) on public.saves to authenticated;
create policy "own save: read" on public.saves for select to authenticated using ((select auth.uid()) = user_id);
create policy "own save: create" on public.saves for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own save: update" on public.saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- 版本号和时间由数据库自己加，两台设备同时写时用它判断谁旧了
create function public.saves_bump() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.rev := old.rev + 1;
  new.updated_at := now();
  return new;
end $$;
revoke execute on function public.saves_bump() from public, anon, authenticated;
create trigger saves_bump before update on public.saves for each row execute function public.saves_bump();

-- 注册限流：只记加密后的来源和时间，网页端完全不能访问
create table public.reg_log (
  id bigint generated always as identity primary key,
  src text not null,
  at timestamptz not null default now()
);
create index reg_log_src_at on public.reg_log (src, at);
create index reg_log_at on public.reg_log (at);
alter table public.reg_log enable row level security;
revoke all on public.reg_log from anon, authenticated;
grant select, insert, delete on public.reg_log to service_role;
grant select, insert, update, delete on public.saves to service_role;
