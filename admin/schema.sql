-- Apply to a dedicated Seoul Wine project. Run as the migration owner.
begin;

create table public.wine_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','editor'))
);
create table public.wine_draft (
  id boolean primary key default true check (id),
  version bigint not null default 0,
  content jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
create table public.wine_published (
  id boolean primary key default true check (id),
  version bigint not null,
  content jsonb not null,
  updated_at timestamptz not null default now()
);
create table public.wine_revisions (
  id bigint primary key,
  content jsonb not null,
  created_at timestamptz not null default now(),
  actor uuid references auth.users(id) on delete set null,
  action text not null check (action in ('publish','restore'))
);
insert into public.wine_draft (id) values (true);

create function public.wine_staff_role() returns text
language sql stable security definer set search_path = ''
as $$ select role from public.wine_staff where user_id = auth.uid() $$;
revoke all on function public.wine_staff_role() from public, anon;
grant execute on function public.wine_staff_role() to authenticated;

alter table public.wine_staff enable row level security;
alter table public.wine_draft enable row level security;
alter table public.wine_published enable row level security;
alter table public.wine_revisions enable row level security;
revoke all on public.wine_staff, public.wine_draft, public.wine_published, public.wine_revisions from anon, authenticated;
grant select on public.wine_draft, public.wine_revisions to authenticated;
grant select on public.wine_published to anon, authenticated;
create policy draft_read on public.wine_draft for select to authenticated
  using ((select public.wine_staff_role()) in ('owner','editor'));
create policy published_read on public.wine_published for select to anon, authenticated using (true);
create policy revisions_read on public.wine_revisions for select to authenticated
  using ((select public.wine_staff_role()) = 'owner');

create function public.wine_write(operation text, expected_version bigint, new_content jsonb, restore_id bigint default null)
returns bigint language plpgsql security definer set search_path = ''
as $$
declare
  staff_role text := public.wine_staff_role();
  current_version bigint;
  next_version bigint;
  payload jsonb := new_content;
begin
  if staff_role is null or operation is null or operation not in ('save','publish','restore')
    or (operation <> 'save' and staff_role <> 'owner') then
    raise exception '작업 권한이 없습니다.' using errcode = '42501';
  end if;
  select version into current_version from public.wine_draft where id for update;
  if current_version is distinct from expected_version then
    raise exception '다른 담당자가 먼저 수정했습니다. 화면을 새로 열어 확인해 주세요.' using errcode = '40001';
  end if;
  if operation = 'restore' then
    select content into payload from public.wine_revisions where id = restore_id;
    if not found then raise exception '복원할 버전을 찾을 수 없습니다.'; end if;
  end if;
  if payload is null or jsonb_typeof(payload) <> 'object' or pg_column_size(payload) > 4000000 then
    raise exception '저장할 데이터의 형식 또는 용량이 올바르지 않습니다.';
  end if;
  next_version := current_version + 1;
  update public.wine_draft set version = next_version, content = payload, updated_at = now() where id;
  if operation in ('publish','restore') then
    insert into public.wine_revisions (id, content, actor, action) values (next_version, payload, auth.uid(), operation);
    insert into public.wine_published (id, version, content, updated_at) values (true, next_version, payload, now())
      on conflict (id) do update set version = excluded.version, content = excluded.content, updated_at = excluded.updated_at;
  end if;
  return next_version;
end;
$$;
revoke all on function public.wine_write(text,bigint,jsonb,bigint) from public, anon;
grant execute on function public.wine_write(text,bigint,jsonb,bigint) to authenticated;

-- Objects are public marketing images. Uploads use unique names so revisions keep their original photos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wine-media','wine-media',true,8388608,array['image/png','image/jpeg','image/webp']);
create policy wine_media_upload on storage.objects for insert to authenticated with check (
  bucket_id = 'wine-media' and (select public.wine_staff_role()) in ('owner','editor')
);
commit;
