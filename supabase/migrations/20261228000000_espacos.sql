create table public.espacos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null
);

alter table public.espacos enable row level security;

grant select, insert, update on public.espacos to authenticated;

create policy "ler o proprio" on public.espacos for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "criar o proprio" on public.espacos for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "alterar o proprio" on public.espacos for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
