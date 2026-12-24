create or replace function public.is_allowed_user()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    lower('1310631602@qq.com'),
    lower('3302014086@qq.com')
  );
$$;

revoke all on function public.is_allowed_user() from public;
grant execute on function public.is_allowed_user() to authenticated;

create table if not exists public.satisfaction_records (
  record_date date primary key,
  score integer not null check (score between 0 and 100),
  reason text not null default '' check (char_length(reason) <= 300),
  heartbeats integer not null default 0 check (heartbeats >= 0),
  updated_by uuid not null references auth.users(id),
  updated_at timestamptz not null default now()
);

alter table public.satisfaction_records
  add column if not exists heartbeats integer not null default 0 check (heartbeats >= 0);

alter table public.satisfaction_records enable row level security;
revoke all on public.satisfaction_records from anon;
grant select, insert, update on public.satisfaction_records to authenticated;

drop policy if exists "two invited users can read records" on public.satisfaction_records;
create policy "two invited users can read records"
on public.satisfaction_records for select to authenticated
using (public.is_allowed_user());

drop policy if exists "two invited users can create records" on public.satisfaction_records;
create policy "two invited users can create records"
on public.satisfaction_records for insert to authenticated
with check (public.is_allowed_user() and updated_by = auth.uid());

drop policy if exists "two invited users can update records" on public.satisfaction_records;
create policy "two invited users can update records"
on public.satisfaction_records for update to authenticated
using (public.is_allowed_user())
with check (public.is_allowed_user() and updated_by = auth.uid());

-- 两人共享同一份记录：允许任一受邀用户把记录的最新修改人改成自己
-- （否则 update 的 WITH CHECK 会要求 updated_by 保持为原所有者，第二个人无法覆盖写入）
drop policy if exists "two invited users can transfer records" on public.satisfaction_records;
create policy "two invited users can transfer records"
on public.satisfaction_records for update to authenticated
using (public.is_allowed_user())
with check (public.is_allowed_user());

do $$
begin
  alter publication supabase_realtime add table public.satisfaction_records;
exception
  when duplicate_object then null;
end
$$;
