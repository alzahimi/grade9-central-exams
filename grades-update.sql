-- تحديث قاعدة البيانات لإضافة الصف الرابع الابتدائي (g4) والصف الثاني المتوسط (m2)
-- آمن للتشغيل أكثر من مرة (Idempotent)

do $$
declare
  c_name text;
begin
  for c_name in
    select conname
    from pg_constraint
    where conrelid = 'public.profiles'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%grade%'
  loop
    execute format('alter table public.profiles drop constraint %I', c_name);
  end loop;
end $$;

alter table public.profiles
  add constraint profiles_grade_check
  check (grade in ('g3', 'g4', 'g6', 'm2', 'm3'));

create or replace function public.admin_get_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.is_current_user_admin() then
    raise exception 'Forbidden';
  end if;

  select jsonb_build_object(
    'total_users', (select count(*) from public.profiles),
    'premium_active', (
      select count(*) from public.profiles p
      where p.is_premium and (p.premium_until is null or p.premium_until > now())
    ),
    'grades', jsonb_build_object(
      'g3', (select count(*) from public.profiles where grade = 'g3'),
      'g4', (select count(*) from public.profiles where grade = 'g4'),
      'g6', (select count(*) from public.profiles where grade = 'g6'),
      'm2', (select count(*) from public.profiles where grade = 'm2'),
      'm3', (select count(*) from public.profiles where grade = 'm3')
    ),
    'completed_lessons', (select coalesce(sum(completed_lessons), 0) from public.profiles),
    'codes_available', (select count(*) from public.activation_codes where used_by is null),
    'codes_used', (select count(*) from public.activation_codes where used_by is not null),
    'admins', (select count(*) from public.profiles where is_admin = true)
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.admin_get_stats() from public, anon;
grant execute on function public.admin_get_stats() to authenticated;
