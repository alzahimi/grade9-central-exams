-- ============================================================================
-- لوحة الإدارة الآمنة — تطبيق الاختبارات المركزية ونافس (Admin Schema)
-- الصق هذا الملف كاملًا في Supabase > SQL Editor ثم اضغط Run
-- (يُشغَّل بعد supabase-schema.sql، وقابل لإعادة التشغيل بأمان بدون أخطاء)
--
-- بعد التشغيل: فعّل صلاحية الأدمن لحسابك أنت فقط بالسطر التالي (غيّر البريد):
--   update public.profiles set is_admin = true where lower(email) = lower('ضع_بريدك_هنا');
-- ============================================================================

-- 1. عمود صلاحية الأدمن (false تلقائيًا لكل المستخدمين)
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

-- 2. حماية الصلاحيات: منع أي مستخدم من تغيير is_admin أو is_premium أو premium_until
--    مباشرة من المتصفح (سواء بالتحديث أو بالإضافة/upsert).
--    الآلية المضمونة: الطلبات القادمة من المتصفح عبر Supabase API تعمل دائمًا
--    بالدور 'authenticated' أو 'anon'، ويكون current_user داخل هذا الحارس هو ذلك الدور.
--    أما الدوال الموثوقة (security definer المملوكة لـ postgres) مثل
--    redeem_activation_code و admin_set_premium فيكون current_user داخل الحارس هو
--    مالك الدالة (postgres) فتُسمح تعديلاتها. ومحرر SQL في Supabase يعمل بدور postgres.
--    (لا نعتمد على أي متغيّر جلسة يمكن للمستخدم ضبطه بنفسه مثل set_config)
create or replace function public.protect_profile_privileges()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_client boolean := current_user in ('authenticated', 'anon');
begin
  if tg_op = 'INSERT' then
    -- مستخدم جديد لا يمكنه منح نفسه صلاحية أدمن أو اشتراكًا عند إنشاء ملفه
    if v_client then
      new.is_admin := false;
      new.is_premium := false;
      new.premium_until := null;
    end if;
    return new;
  end if;

  -- UPDATE: صلاحية الأدمن والاشتراك لا تُغيَّر أبدًا من المتصفح مباشرة
  if v_client then
    new.is_admin := old.is_admin;
    new.is_premium := old.is_premium;
    new.premium_until := old.premium_until;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileges on public.profiles;
create trigger trg_protect_profile_privileges
  before insert or update on public.profiles
  for each row
  execute procedure public.protect_profile_privileges();

-- 3. دالة تفعيل كود الاشتراك (security definer) مع السماح الموثوق بتحديث الاشتراك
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

revoke all on function public.redeem_activation_code(text) from public, anon;
grant execute on function public.redeem_activation_code(text) to authenticated;

-- 4. دالة مساعدة: هل المستخدم الحالي أدمن؟
create or replace function public.is_current_user_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_admin = true
  );
$$;

revoke all on function public.is_current_user_admin() from public;
grant execute on function public.is_current_user_admin() to anon, authenticated;

-- 5. إحصاءات لوحة الإدارة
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
      'g6', (select count(*) from public.profiles where grade = 'g6'),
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

-- 6. قائمة الطلاب (بحث بالاسم أو الإيميل + فلتر الصف)
create or replace function public.admin_list_users(p_search text default '', p_grade text default 'all')
returns table (
  id uuid,
  username text,
  email text,
  grade text,
  gender text,
  avatar text,
  completed_lessons int,
  quiz_points int,
  total_score int,
  is_premium boolean,
  premium_until timestamptz,
  is_admin boolean,
  updated_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_search text := trim(coalesce(p_search, ''));
  v_grade text := coalesce(nullif(trim(p_grade), ''), 'all');
begin
  if not public.is_current_user_admin() then
    raise exception 'Forbidden';
  end if;

  return query
    select
      p.id, p.username, p.email, p.grade, p.gender, p.avatar,
      p.completed_lessons, p.quiz_points, p.total_score,
      (p.is_premium and (p.premium_until is null or p.premium_until > now())) as is_premium,
      p.premium_until, p.is_admin, p.updated_at
    from public.profiles p
    where (v_grade = 'all' or p.grade = v_grade)
      and (
        v_search = ''
        or p.username ilike '%' || v_search || '%'
        or coalesce(p.email, '') ilike '%' || v_search || '%'
      )
    order by p.updated_at desc, p.total_score desc
    limit 200;
end;
$$;

revoke all on function public.admin_list_users(text, text) from public, anon;
grant execute on function public.admin_list_users(text, text) to authenticated;

-- 7. تفعيل أو إلغاء اشتراك طالب يدويًا
create or replace function public.admin_set_premium(p_user_id uuid, p_enable boolean, p_days int default 120)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_days int := greatest(1, least(coalesce(p_days, 120), 3650));
  v_until timestamptz;
  v_name text;
begin
  if not public.is_current_user_admin() then
    raise exception 'Forbidden';
  end if;

  if p_user_id is null then
    return jsonb_build_object('ok', false, 'error', 'لم يتم تحديد الطالب.');
  end if;


  if coalesce(p_enable, false) then
    update public.profiles
    set is_premium = true,
        premium_until = greatest(coalesce(premium_until, now()), now()) + make_interval(days => v_days),
        updated_at = now()
    where id = p_user_id
    returning premium_until, username into v_until, v_name;
  else
    update public.profiles
    set is_premium = false,
        premium_until = null,
        updated_at = now()
    where id = p_user_id
    returning premium_until, username into v_until, v_name;
  end if;


  if not found then
    return jsonb_build_object('ok', false, 'error', 'لم يتم العثور على هذا الطالب.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'enabled', coalesce(p_enable, false),
    'username', v_name,
    'premium_until', v_until
  );
end;
$$;

revoke all on function public.admin_set_premium(uuid, boolean, int) from public, anon;
grant execute on function public.admin_set_premium(uuid, boolean, int) to authenticated;

-- 8. قائمة أكواد الاشتراك مع اسم وإيميل من استخدم كل كود
create or replace function public.admin_list_codes()
returns table (
  code text,
  plan_label text,
  duration_days int,
  used_by uuid,
  used_at timestamptz,
  created_at timestamptz,
  used_by_name text,
  used_by_email text
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_current_user_admin() then
    raise exception 'Forbidden';
  end if;

  return query
    select
      c.code, c.plan_label, c.duration_days, c.used_by, c.used_at, c.created_at,
      p.username as used_by_name,
      coalesce(p.email, u.email::text) as used_by_email
    from public.activation_codes c
    left join public.profiles p on p.id = c.used_by
    left join auth.users u on u.id = c.used_by
    order by (c.used_by is not null) asc, c.created_at desc, c.code asc
    limit 500;
end;
$$;

revoke all on function public.admin_list_codes() from public, anon;
grant execute on function public.admin_list_codes() to authenticated;

-- 9. توليد أكواد اشتراك جديدة وفريدة وسهلة القراءة (مثل VIP-4K8M-9P2Q)
create or replace function public.admin_generate_codes(
  p_count int default 5,
  p_plan_label text default 'اشتراك فصل دراسي',
  p_duration_days int default 120,
  p_prefix text default 'VIP'
)
returns table (
  code text,
  plan_label text,
  duration_days int,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int := greatest(1, least(coalesce(p_count, 5), 50));
  v_days int := greatest(1, least(coalesce(p_duration_days, 120), 3650));
  v_label text := coalesce(nullif(trim(p_plan_label), ''), 'اشتراك فصل دراسي');
  v_prefix text := upper(regexp_replace(coalesce(p_prefix, 'VIP'), '[^A-Za-z0-9]', '', 'g'));
  -- حروف وأرقام بلا التباس (بدون 0/O و 1/I/L)
  v_alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_made int := 0;
  v_tries int := 0;
  v_code text;
  v_part text;
  v_codes text[] := '{}';
  i int;
begin
  if not public.is_current_user_admin() then
    raise exception 'Forbidden';
  end if;

  if v_prefix = '' then
    v_prefix := 'VIP';
  end if;
  v_prefix := left(v_prefix, 10);

  while v_made < v_count and v_tries < v_count * 50 loop
    v_tries := v_tries + 1;
    v_code := v_prefix;
    for g in 1..2 loop
      v_part := '';
      for i in 1..4 loop
        v_part := v_part || substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1);
      end loop;
      v_code := v_code || '-' || v_part;
    end loop;

    begin
      insert into public.activation_codes (code, plan_label, duration_days)
      values (v_code, v_label, v_days);
      v_codes := array_append(v_codes, v_code);
      v_made := v_made + 1;
    exception when unique_violation then
      -- تصادم نادر: أعد المحاولة بكود آخر
      null;
    end;
  end loop;

  return query
    select c.code, c.plan_label, c.duration_days, c.created_at
    from public.activation_codes c
    where c.code = any (v_codes)
    order by c.code;
end;
$$;

revoke all on function public.admin_generate_codes(int, text, int, text) from public, anon;
grant execute on function public.admin_generate_codes(int, text, int, text) to authenticated;
