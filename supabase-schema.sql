-- ============================================================================
-- إعداد قاعدة بيانات تطبيق الاختبارات المركزية ونافس (Supabase Schema)
-- الصق هذا الملف كاملًا في Supabase > SQL Editor ثم اضغط Run مرة واحدة
-- (قابل لإعادة التشغيل بأمان بدون أخطاء)
-- ============================================================================

-- 1. جدول الملفات الشخصية وتقدم الطلاب
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null,
  email text,
  grade text not null default 'm3' check (grade in ('g3', 'g6', 'm3')),
  gender text not null default 'female' check (gender in ('female', 'male')),
  avatar text not null default 'star',
  completed_lessons int not null default 0,
  quiz_points int not null default 0,
  total_score int generated always as (completed_lessons * 10 + quiz_points) stored,
  is_premium boolean not null default false,
  premium_until timestamptz,
  progress_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_leaderboard
  on public.profiles (grade, total_score desc, completed_lessons desc);

-- 2. جدول أكواد تفعيل الاشتراكات
create table if not exists public.activation_codes (
  code text primary key,
  plan_label text not null default 'اشتراك فصل دراسي',
  duration_days int not null default 120,
  used_by uuid references auth.users(id),
  used_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. تفعيل حماية الصفوف (Row Level Security)
alter table public.profiles enable row level security;
alter table public.activation_codes enable row level security;

-- سياسات جدول profiles: كل مستخدم يقرأ ويدرج ويحدّث صفّه فقط (حماية تامة للإيميلات)
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- سياسة جدول activation_codes: منع القراءة المباشرة من الواجهة تمامًا
drop policy if exists "activation_codes_no_direct_select" on public.activation_codes;
create policy "activation_codes_no_direct_select"
  on public.activation_codes
  for select
  using (false);

-- 4. دالة لوحة الشرف (الترتيب) — تعيد الأعمدة العامة الآمنة فقط بدون البريد الإلكتروني
create or replace function public.get_leaderboard(p_grade text default 'all')
returns table (
  id uuid,
  username text,
  grade text,
  gender text,
  avatar text,
  completed_lessons int,
  quiz_points int,
  total_score int,
  is_premium boolean
)
language sql
security definer
set search_path = public
as $$
  select
    p.id,
    p.username,
    p.grade,
    p.gender,
    p.avatar,
    p.completed_lessons,
    p.quiz_points,
    p.total_score,
    (p.is_premium and (p.premium_until is null or p.premium_until > now())) as is_premium
  from public.profiles p
  where (p_grade is null or p_grade = 'all' or p.grade = p_grade)
  order by p.total_score desc, p.completed_lessons desc, p.updated_at asc
  limit 50;
$$;

grant execute on function public.get_leaderboard(text) to anon, authenticated;

-- 5. دالة تفعيل كود الاشتراك بأمان على الخادم
create or replace function public.redeem_activation_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  v_rec public.activation_codes%rowtype;
  v_until timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'يجب تسجيل الدخول أولًا لتفعيل كود الاشتراك.');
  end if;

  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'يرجى إدخال كود التفعيل أولًا.');
  end if;

  select * into v_rec
  from public.activation_codes
  where code = v_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'كود التفعيل غير صحيح. تأكد من كتابته بشكل سليم.');
  end if;

  if v_rec.used_by is not null then
    return jsonb_build_object('ok', false, 'error', 'عذرًا، تم استخدام هذا الكود مسبقًا.');
  end if;

  update public.activation_codes
  set used_by = v_uid,
      used_at = now()
  where code = v_code;

  update public.profiles
  set is_premium = true,
      premium_until = greatest(coalesce(premium_until, now()), now()) + make_interval(days => v_rec.duration_days),
      updated_at = now()
  where id = v_uid
  returning premium_until into v_until;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'لم يتم العثور على ملفك الشخصي. أعد تسجيل الدخول وحاول مجددًا.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'plan_label', v_rec.plan_label,
    'premium_until', v_until
  );
end;
$$;

grant execute on function public.redeem_activation_code(text) to authenticated;

-- 6. إدراج 5 أكواد تفعيل اختبارية جاهزة للتجربة الفورية
insert into public.activation_codes (code, plan_label, duration_days) values
  ('TEST-2026-01', 'اشتراك فصل دراسي (تجريبي)', 120),
  ('TEST-2026-02', 'اشتراك فصل دراسي (تجريبي)', 120),
  ('TEST-2026-03', 'اشتراك فصل دراسي (تجريبي)', 120),
  ('TEST-2026-04', 'اشتراك عام دراسي (تجريبي)', 365),
  ('TEST-2026-05', 'اشتراك عام دراسي (تجريبي)', 365)
on conflict (code) do nothing;
