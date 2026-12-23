---
id: getting-started
title: Introduction
description: This helpful guide lays out the prerequisites for learning React Native, using these docs, and setting up your environment.
---

import Tabs from '@theme/Tabs'; import TabItem from '@theme/TabItem'; import constants from '@site/core/TabsConstants';

<div className="content-banner">
  Welcome to the very start of your React Native journey! If you're looking for getting started instructions, they've moved to <a href="environment-setup">their own section</a>. Continue reading for an introduction to the documentation, Native Components, React, and more!
  <img className="content-banner-img" src="/docs/assets/p_android-ios-devices.svg" alt=" " />
</div>

Many different kinds of people use React Native: from advanced iOS developers to React beginners, to people getting started programming for the first time in their career. These docs were written for all learners, no matter their experience level or background.

## How to use these docs

You can start here and read through these docs linearly like a book; or you can read the specific sections you need. Already familiar with React? You can skip [that section](intro-react)—or read it for a light refresher.

## Prerequisites

To work with React Native, you will need to have an understanding of JavaScript fundamentals. If you’re new to JavaScript or need a refresher, you can [dive in](https://developer.mozilla.org/en-US/docs/Web/JavaScript) or [brush up](https://developer.mozilla.org/en-US/docs/Web/JavaScript/A_re-introduction_to_JavaScript) at Mozilla Developer Network.

:::info
While we do our best to assume no prior knowledge of React, Android, or iOS development, these are valuable topics of study for the aspiring React Native developer. Where sensible, we have linked to resources and articles that go more in depth.
:::

## Interactive examples

This introduction lets you get started immediately in your browser with interactive examples like this one:

```SnackPlayer name=Hello%20World
import {Text, View} from 'react-native';

const YourApp = () => {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <Text>Try editing me! 🎉</Text>
    </View>
  );
};

export default YourApp;
```

The above is a Snack Player. It’s a handy tool created by Expo to embed and run React Native projects and share how they render in platforms like Android and iOS. The code is live and editable, so you can play directly with it in your browser. Go ahead and try changing the "Try editing me!" text above to "Hello, world!"

:::tip
Optionally, if you want to set up a local development environment, [you can follow our guide to setting up your environment on your local machine](set-up-your-environment) and paste the code examples into your project. (If you are a web developer, you may already have a local environment set up for mobile browser testing!)
:::

## Developer Notes

People from many different development backgrounds are learning React Native. You may have experience with a range of technologies, from web to Android to iOS and more. We try to write for developers from all backgrounds. Sometimes we provide explanations specific to one platform or another like so:

<Tabs groupId="guide" queryString defaultValue="web" values={constants.getDevNotesTabs(["android","ios","web"])}>

<TabItem value="android">

:::info
Android developers may be familiar with this concept.
:::

</TabItem>
<TabItem value="ios">

:::info
iOS developers may be familiar with this concept.
:::

</TabItem>
<TabItem value="web">

:::info
Web developers may be familiar with this concept.
:::

</TabItem>
</Tabs>

## Formatting

Menu paths are written in bold and use carets to navigate submenus. Example: **Android Studio > Preferences**

---

Now that you know how this guide works, it's time to get to know the foundation of React Native: [Native Components](intro-react-native-components.md).
-- =====================================================================
-- SƠ ĐỒ CƠ SỞ DỮ LIỆU: APP HỌC TIẾNG ANH + TOÁN/LÝ/HÓA TRỰC QUAN
-- Cách dùng: Supabase Dashboard > SQL Editor > New query > dán TOÀN BỘ > Run
-- Chạy lại nhiều lần được. Toàn bộ nằm trong 1 transaction: lỗi thì không thay đổi gì.
-- Lưu ý: script tạo lại toàn bộ policy của các bảng bên dưới.
-- =====================================================================
begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. BẢNG
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'student' check (role in ('student','teacher','admin')),
  avatar_url  text,
  coins       integer not null default 0,
  created_at  timestamptz not null default now()
);
-- Phòng trường hợp dự án đã có sẵn bảng profiles (template của Supabase)
alter table public.profiles
  add column if not exists full_name  text,
  add column if not exists role       text not null default 'student',
  add column if not exists avatar_url text,
  add column if not exists coins      integer not null default 0,
  add column if not exists created_at timestamptz not null default now();

create table if not exists public.subjects (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text unique not null,
  icon_url   text,
  is_visual  boolean not null default false
);

create table if not exists public.topics (
  id                     uuid primary key default gen_random_uuid(),
  subject_id             uuid not null references public.subjects(id) on delete cascade,
  name                   text not null,
  description            text,
  order_index            integer not null default 0,
  requires_subscription  boolean not null default true
);

create table if not exists public.lessons (
  id           uuid primary key default gen_random_uuid(),
  topic_id     uuid not null references public.topics(id) on delete cascade,
  title        text not null,
  content      text,
  video_url    text,
  order_index  integer not null default 0
);

create table if not exists public.simulations (
  id                     uuid primary key default gen_random_uuid(),
  topic_id               uuid not null references public.topics(id) on delete cascade,
  lesson_id              uuid references public.lessons(id) on delete set null,
  title                  text not null,
  sim_type               text not null check (sim_type in ('geometry_3d','physics_experiment','chemistry_experiment','drawing_tool')),
  embed_url              text,
  config                 jsonb not null default '{}'::jsonb,
  requires_subscription  boolean not null default true
);

create table if not exists public.groups (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  teacher_id   uuid references public.profiles(id) on delete set null,
  invite_code  text unique not null default substr(md5(random()::text), 1, 8)
);

create table if not exists public.group_members (
  group_id    uuid not null references public.groups(id) on delete cascade,
  student_id  uuid not null references public.profiles(id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (group_id, student_id)
);

create table if not exists public.questions (
  id             uuid primary key default gen_random_uuid(),
  topic_id       uuid not null references public.topics(id) on delete cascade,
  question_text  text not null,
  question_type  text not null check (question_type in ('multiple_choice','true_false','fill_blank','essay')),
  options        jsonb,
  correct_answer text,   -- client không bao giờ đọc được
  difficulty     text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  points         integer not null default 10
);

create table if not exists public.tests (
  id                 uuid primary key default gen_random_uuid(),
  topic_id           uuid references public.topics(id) on delete set null,
  title              text not null,
  test_type          text not null check (test_type in ('periodic','teacher_assigned','practice')),
  created_by         uuid references public.profiles(id) on delete set null,
  duration_minutes   integer not null default 15,
  lockdown_required  boolean not null default false,
  available_from     timestamptz,
  available_until    timestamptz,
  created_at         timestamptz not null default now()
);

create table if not exists public.test_questions (
  test_id      uuid not null references public.tests(id) on delete cascade,
  question_id  uuid not null references public.questions(id) on delete cascade,
  order_index  integer not null default 0,
  primary key (test_id, question_id)
);

create table if not exists public.test_assignments (
  id           uuid primary key default gen_random_uuid(),
  test_id      uuid not null references public.tests(id) on delete cascade,
  group_id     uuid not null references public.groups(id) on delete cascade,
  assigned_at  timestamptz not null default now()
);

create table if not exists public.test_attempts (
  id             uuid primary key default gen_random_uuid(),
  test_id        uuid not null references public.tests(id) on delete cascade,
  student_id     uuid not null references public.profiles(id) on delete cascade,
  started_at     timestamptz not null default now(),
  submitted_at   timestamptz,
  score          numeric not null default 0,
  max_score      numeric not null default 0,
  status         text not null default 'in_progress' check (status in ('in_progress','submitted','flagged_exit')),
  exit_attempts  integer not null default 0
);

create table if not exists public.test_answers (
  id             uuid primary key default gen_random_uuid(),
  attempt_id     uuid not null references public.test_attempts(id) on delete cascade,
  question_id    uuid not null references public.questions(id) on delete cascade,
  student_answer text,
  is_correct     boolean,
  points_earned  numeric not null default 0
);

create table if not exists public.proctoring_events (
  id           uuid primary key default gen_random_uuid(),
  attempt_id   uuid not null references public.test_attempts(id) on delete cascade,
  event_type   text not null check (event_type in ('app_blur','tab_switch','app_background','screen_exit_attempt')),
  occurred_at  timestamptz not null default now()
);

create table if not exists public.coin_transactions (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.profiles(id) on delete cascade,
  amount        integer not null,
  reason        text not null,
  reference_id  uuid,
  created_at    timestamptz not null default now()
);

create table if not exists public.subscription_plans (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  duration_days  integer not null,
  price_vnd      integer not null,
  is_active      boolean not null default true
);

create table if not exists public.subscriptions (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references public.profiles(id) on delete cascade,
  plan_id         uuid not null references public.subscription_plans(id),
  start_date      date not null default current_date,
  end_date        date not null,
  status          text not null default 'trial' check (status in ('trial','active','expired','cancelled')),
  payment_method  text check (payment_method in ('vnpay','momo','trial')),
  transaction_ref text
);

create table if not exists public.payment_transactions (
  id                      uuid primary key default gen_random_uuid(),
  student_id              uuid not null references public.profiles(id) on delete cascade,
  subscription_id         uuid references public.subscriptions(id),
  amount                  integer not null,
  provider                text not null check (provider in ('vnpay','momo')),
  provider_transaction_id text,
  status                  text not null default 'pending' check (status in ('pending','success','failed')),
  created_at              timestamptz not null default now()
);

create table if not exists public.games (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  slug     text unique not null,
  is_free  boolean not null default true
);

create table if not exists public.game_scores (
  id                uuid primary key default gen_random_uuid(),
  game_id           uuid not null references public.games(id) on delete cascade,
  student_id        uuid not null references public.profiles(id) on delete cascade,
  difficulty_level  text not null check (difficulty_level in ('easy','medium','hard','expert')),
  result            text not null check (result in ('win','lose','draw')),
  played_at         timestamptz not null default now()
);

-- Sửa khóa ngoại cũ để xóa được tài khoản giáo viên
alter table public.groups drop constraint if exists groups_teacher_id_fkey;
alter table public.groups add constraint groups_teacher_id_fkey
  foreign key (teacher_id) references public.profiles(id) on delete set null;
alter table public.tests drop constraint if exists tests_created_by_fkey;
alter table public.tests add constraint tests_created_by_fkey
  foreign key (created_by) references public.profiles(id) on delete set null;

-- ---------------------------------------------------------------------
-- 2. INDEX + RÀNG BUỘC CHỐNG TRÙNG
-- ---------------------------------------------------------------------
create unique index if not exists uq_plan_name        on public.subscription_plans (name);
create unique index if not exists uq_open_attempt     on public.test_attempts (test_id, student_id) where status = 'in_progress';
create unique index if not exists uq_answer           on public.test_answers (attempt_id, question_id);
create unique index if not exists uq_assignment       on public.test_assignments (test_id, group_id);
create unique index if not exists uq_provider_txn     on public.payment_transactions (provider, provider_transaction_id)
  where provider_transaction_id is not null;

create index if not exists idx_topics_subject    on public.topics (subject_id);
create index if not exists idx_lessons_topic     on public.lessons (topic_id);
create index if not exists idx_sims_topic        on public.simulations (topic_id);
create index if not exists idx_questions_topic   on public.questions (topic_id);
create index if not exists idx_members_student   on public.group_members (student_id);
create index if not exists idx_attempts_student  on public.test_attempts (student_id);
create index if not exists idx_events_attempt    on public.proctoring_events (attempt_id);
create index if not exists idx_coins_student     on public.coin_transactions (student_id);
create index if not exists idx_subs_student      on public.subscriptions (student_id);
create index if not exists idx_payments_student  on public.payment_transactions (student_id);
create index if not exists idx_scores_student    on public.game_scores (student_id);

-- ---------------------------------------------------------------------
-- 3. HÀM KIỂM TRA QUYỀN (security definer để tránh RLS đệ quy vô hạn)
-- ---------------------------------------------------------------------
create schema if not exists private;

create or replace function private.is_teacher()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = auth.uid() and p.role in ('teacher','admin'));
$$;

create or replace function private.has_premium()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p
                 where p.id = auth.uid() and p.role in ('teacher','admin'))
      or exists (select 1 from public.subscriptions s
                 where s.student_id = auth.uid()
                   and s.status in ('trial','active')
                   and current_date between s.start_date and s.end_date);
$$;

create or replace function private.is_group_teacher(p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.groups g
                 where g.id = p_group and g.teacher_id = auth.uid());
$$;

create or replace function private.is_group_member(p_group uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members gm
                 where gm.group_id = p_group and gm.student_id = auth.uid());
$$;

create or replace function private.is_my_student(p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.group_members gm
                 join public.groups g on g.id = gm.group_id
                 where gm.student_id = p_student and g.teacher_id = auth.uid());
$$;

create or replace function private.teacher_can_see_attempt(p_test uuid, p_student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.test_assignments a
                 join public.groups g on g.id = a.group_id
                 join public.group_members gm on gm.group_id = g.id
                 where a.test_id = p_test
                   and gm.student_id = p_student
                   and g.teacher_id = auth.uid());
$$;

create or replace function private.owns_test(p_test uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_teacher()
     and exists (select 1 from public.tests t
                 where t.id = p_test and t.created_by = auth.uid()
                   and t.test_type = 'teacher_assigned');
$$;

-- ---------------------------------------------------------------------
-- 4. DỮ LIỆU MẪU
-- ---------------------------------------------------------------------
insert into public.subscription_plans (name, duration_days, price_vnd) values
  ('Dùng thử miễn phí', 60, 0),
  ('Gói 1 tháng',       30, 100000),
  ('Gói 3 tháng',       90, 200000),
  ('Gói 1 năm',        365, 600000)
on conflict (name) do nothing;

insert into public.subjects (name, slug, is_visual) values
  ('Tiếng Anh', 'tieng-anh', false),
  ('Toán',      'toan',      true),
  ('Vật lý',    'vat-ly',    true),
  ('Hóa học',   'hoa-hoc',   true)
on conflict (slug) do nothing;

insert into public.games (name, slug) values
  ('Xếp hình', 'xep-hinh'),
  ('Cờ Caro',  'co-caro'),
  ('Cờ Vua',   'co-vua')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 5. TRIGGER
-- ---------------------------------------------------------------------
-- 5.1 Tạo hồ sơ + gói dùng thử khi có user mới
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
          new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;

  insert into public.subscriptions (student_id, plan_id, start_date, end_date, status, payment_method)
  select new.id, p.id, current_date, current_date + p.duration_days, 'trial', 'trial'
  from public.subscription_plans p
  where p.name = 'Dùng thử miễn phí'
    and not exists (select 1 from public.subscriptions s where s.student_id = new.id);

  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Bổ sung cho các tài khoản đã đăng ký TRƯỚC khi chạy script
insert into public.profiles (id, full_name, avatar_url)
select u.id,
       coalesce(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'name'),
       u.raw_user_meta_data->>'avatar_url'
from auth.users u
on conflict (id) do nothing;

insert into public.subscriptions (student_id, plan_id, start_date, end_date, status, payment_method)
select p.id, pl.id, current_date, current_date + pl.duration_days, 'trial', 'trial'
from public.profiles p
cross join public.subscription_plans pl
where pl.name = 'Dùng thử miễn phí'
  and not exists (select 1 from public.subscriptions s where s.student_id = p.id);

-- 5.2 Cộng xu khi đạt >= 80% (mỗi bài kiểm tra chỉ được thưởng 1 lần)
create or replace function public.award_coins_on_pass()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_coins integer;
begin
  if new.max_score <= 0 or new.score / new.max_score < 0.8 then
    return new;
  end if;

  -- khóa hồ sơ để 2 lần nộp cùng lúc không cộng xu 2 lần
  perform 1 from public.profiles where id = new.student_id for no key update;

  if exists (select 1 from public.coin_transactions c
             join public.test_attempts a on a.id = c.reference_id
             where c.student_id = new.student_id
               and c.reason = 'test_passed'
               and a.test_id = new.test_id) then
    return new;
  end if;

  v_coins := round(new.score);
  insert into public.coin_transactions (student_id, amount, reason, reference_id)
  values (new.student_id, v_coins, 'test_passed', new.id);
  update public.profiles set coins = coins + v_coins where id = new.student_id;
  return new;
end;
$$;

create or replace trigger on_test_attempt_submitted
  after update on public.test_attempts
  for each row
  when (new.status = 'submitted' and old.status is distinct from 'submitted')
  execute function public.award_coins_on_pass();

-- 5.3 Đếm số lần thoát màn hình
create or replace function public.count_exit_attempt()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.test_attempts set exit_attempts = exit_attempts + 1 where id = new.attempt_id;
  return new;
end;
$$;

create or replace trigger on_proctoring_event
  after insert on public.proctoring_events
  for each row execute function public.count_exit_attempt();

-- ---------------------------------------------------------------------
-- 6. HÀM CHO APP GỌI (RPC): POST /rest/v1/rpc/<tên_hàm>
-- ---------------------------------------------------------------------
-- 6.1 Bắt đầu làm bài, trả về attempt_id
create or replace function public.start_test(p_test_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := auth.uid();
  v_test    public.tests%rowtype;
  v_attempt uuid;
begin
  if v_uid is null then
    raise exception 'Bạn cần đăng nhập';
  end if;

  select * into v_test from public.tests where id = p_test_id;
  if not found then
    raise exception 'Không tìm thấy bài kiểm tra';
  end if;

  if (v_test.available_from is not null and now() < v_test.available_from)
     or (v_test.available_until is not null and now() > v_test.available_until) then
    raise exception 'Bài kiểm tra chưa mở hoặc đã đóng';
  end if;

  if v_test.test_type = 'teacher_assigned' then
    if v_test.created_by is distinct from v_uid and not exists (
      select 1 from public.test_assignments a
      join public.group_members gm on gm.group_id = a.group_id
      where a.test_id = p_test_id and gm.student_id = v_uid) then
      raise exception 'Bạn chưa được giao bài này';
    end if;
  elsif exists (select 1 from public.topics t
                where t.id = v_test.topic_id and t.requires_subscription)
        and not private.has_premium() then
    raise exception 'Bạn cần gói thuê bao để làm bài này';
  end if;

  -- đóng lượt cũ đã quá giờ (cho thêm 2 phút trễ mạng)
  update public.test_attempts
  set status = 'submitted',
      submitted_at = now(),
      max_score = (select coalesce(sum(q.points), 0)
                   from public.test_questions tq
                   join public.questions q on q.id = tq.question_id
                   where tq.test_id = p_test_id and q.question_type <> 'essay')
  where test_id = p_test_id and student_id = v_uid and status = 'in_progress'
    and now() > started_at + make_interval(mins => v_test.duration_minutes + 2);

  insert into public.test_attempts (test_id, student_id)
  values (p_test_id, v_uid)
  on conflict (test_id, student_id) where status = 'in_progress' do nothing;

  select id into v_attempt from public.test_attempts
  where test_id = p_test_id and student_id = v_uid and status = 'in_progress';

  return v_attempt;
end;
$$;

-- 6.2 Lấy câu hỏi (KHÔNG có đáp án)
create or replace function public.get_test_questions(p_attempt_id uuid)
returns table (question_id uuid, question_text text, question_type text,
               options jsonb, points integer, order_index integer)
language sql stable security definer set search_path = '' as $$
  select q.id, q.question_text, q.question_type, q.options, q.points, tq.order_index
  from public.test_attempts a
  join public.test_questions tq on tq.test_id = a.test_id
  join public.questions q on q.id = tq.question_id
  where a.id = p_attempt_id and a.student_id = auth.uid() and a.status = 'in_progress'
  order by tq.order_index;
$$;

-- 6.3 Nộp bài, server tự chấm
-- p_answers: [{"question_id":"<uuid>","answer":"<giống correct_answer>"}]
-- Câu tự luận (essay) được lưu lại nhưng không tính vào điểm tự động.
create or replace function public.submit_test(p_attempt_id uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_attempt public.test_attempts%rowtype;
  v_minutes integer;
  v_score   numeric;
  v_max     numeric;
begin
  select * into v_attempt from public.test_attempts
  where id = p_attempt_id and student_id = auth.uid() and status = 'in_progress'
  for update;
  if not found then
    raise exception 'Lượt làm bài không hợp lệ hoặc đã nộp';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then
    raise exception 'p_answers phải là một mảng JSON';
  end if;

  select duration_minutes into v_minutes from public.tests where id = v_attempt.test_id;
  if now() > v_attempt.started_at + make_interval(mins => v_minutes + 2) then
    p_answers := '[]'::jsonb;  -- quá giờ: không tính câu trả lời
  end if;

  delete from public.test_answers where attempt_id = p_attempt_id;

  insert into public.test_answers (attempt_id, question_id, student_answer, is_correct, points_earned)
  select p_attempt_id, q.id, ans.answer, g.ok,
         case when g.ok then q.points else 0 end
  from public.test_questions tq
  join public.questions q on q.id = tq.question_id
  left join lateral (
    select e->>'answer' as answer
    from jsonb_array_elements(p_answers) as e
    where lower(e->>'question_id') = q.id::text
    limit 1
  ) ans on true
  cross join lateral (
    select case when q.question_type = 'essay' then null
                else coalesce(lower(btrim(ans.answer)) = lower(btrim(q.correct_answer)), false)
           end as ok
  ) g
  where tq.test_id = v_attempt.test_id;

  select coalesce(sum(a.points_earned), 0), coalesce(sum(q.points), 0)
  into v_score, v_max
  from public.test_answers a
  join public.questions q on q.id = a.question_id
  where a.attempt_id = p_attempt_id and q.question_type <> 'essay';

  update public.test_attempts
  set status = 'submitted', submitted_at = now(), score = v_score, max_score = v_max
  where id = p_attempt_id;

  return jsonb_build_object('score', v_score, 'max_score', v_max);
end;
$$;

-- 6.4 Học sinh vào lớp bằng mã mời
create or replace function public.join_group(p_invite_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_group uuid;
begin
  if auth.uid() is null then
    raise exception 'Bạn cần đăng nhập';
  end if;

  select id into v_group from public.groups
  where lower(invite_code) = lower(btrim(p_invite_code));
  if not found then
    raise exception 'Mã mời không đúng';
  end if;

  insert into public.group_members (group_id, student_id)
  values (v_group, auth.uid())
  on conflict do nothing;

  return v_group;
end;
$$;

-- ---------------------------------------------------------------------
-- 7. BẢNG XẾP HẠNG (lấy điểm cao nhất của mỗi bài, chỉ thấy lớp của mình)
-- ---------------------------------------------------------------------
create or replace function public.leaderboard_rows()
returns table (group_id uuid, student_id uuid, full_name text,
               total_score numeric, tests_taken bigint)
language sql stable security definer set search_path = '' as $$
  with best as (
    select a.student_id, a.test_id, max(a.score) as score
    from public.test_attempts a
    where a.status = 'submitted'
    group by a.student_id, a.test_id
  )
  select gm.group_id, p.id, p.full_name, coalesce(sum(b.score), 0), count(b.test_id)
  from public.group_members gm
  join public.profiles p on p.id = gm.student_id
  left join best b on b.student_id = p.id
  where private.is_group_member(gm.group_id)
     or private.is_group_teacher(gm.group_id)
     or coalesce(auth.role(), '') not in ('anon','authenticated')
  group by gm.group_id, p.id, p.full_name;
$$;

drop view if exists public.leaderboard;
create view public.leaderboard with (security_invoker = true) as
  select * from public.leaderboard_rows()
  order by group_id, total_score desc;

-- ---------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.subjects             enable row level security;
alter table public.topics               enable row level security;
alter table public.lessons              enable row level security;
alter table public.simulations          enable row level security;
alter table public.groups               enable row level security;
alter table public.group_members        enable row level security;
alter table public.questions            enable row level security;
alter table public.tests                enable row level security;
alter table public.test_questions       enable row level security;
alter table public.test_assignments     enable row level security;
alter table public.test_attempts        enable row level security;
alter table public.test_answers         enable row level security;
alter table public.proctoring_events    enable row level security;
alter table public.coin_transactions    enable row level security;
alter table public.subscription_plans   enable row level security;
alter table public.subscriptions        enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.games                enable row level security;
alter table public.game_scores          enable row level security;

do $$
declare
  r record;
  v_tables text[] := array[
    'profiles','subjects','topics','lessons','simulations','groups','group_members',
    'questions','tests','test_questions','test_assignments','test_attempts','test_answers',
    'proctoring_events','coin_transactions','subscription_plans','subscriptions',
    'payment_transactions','games','game_scores'];
begin
  for r in select tablename, policyname from pg_policies
           where schemaname = 'public' and tablename = any (v_tables) loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end;
$$;

-- Nội dung chung
create policy "subjects_read" on public.subjects           for select to anon, authenticated using (true);
create policy "topics_read"   on public.topics             for select to anon, authenticated using (true);
create policy "plans_read"    on public.subscription_plans for select to anon, authenticated using (true);
create policy "games_read"    on public.games              for select to anon, authenticated using (true);

-- Bài học, mô phỏng: miễn phí thì ai cũng xem, trả phí thì phải còn hạn gói
create policy "lessons_free" on public.lessons for select to anon, authenticated
  using (exists (select 1 from public.topics t
                 where t.id = lessons.topic_id and not t.requires_subscription));
create policy "lessons_premium" on public.lessons for select to authenticated
  using ((select private.has_premium()));

create policy "sims_free" on public.simulations for select to anon, authenticated
  using (not requires_subscription
         or exists (select 1 from public.topics t
                    where t.id = simulations.topic_id and not t.requires_subscription));
create policy "sims_premium" on public.simulations for select to authenticated
  using ((select private.has_premium()));

-- Hồ sơ
create policy "profiles_read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.is_my_student(id));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Lớp học
create policy "groups_read" on public.groups for select to authenticated
  using (teacher_id = (select auth.uid()) or private.is_group_member(id));
create policy "groups_insert" on public.groups for insert to authenticated
  with check (teacher_id = (select auth.uid()) and private.is_teacher());
create policy "groups_update" on public.groups for update to authenticated
  using (teacher_id = (select auth.uid()))
  with check (teacher_id = (select auth.uid()));
create policy "groups_delete" on public.groups for delete to authenticated
  using (teacher_id = (select auth.uid()));

create policy "members_read" on public.group_members for select to authenticated
  using (student_id = (select auth.uid()) or private.is_group_teacher(group_id));
create policy "members_delete" on public.group_members for delete to authenticated
  using (student_id = (select auth.uid()) or private.is_group_teacher(group_id));

-- Đề thi
create policy "tests_read" on public.tests for select to authenticated using (true);
create policy "tests_insert" on public.tests for insert to authenticated
  with check (created_by = (select auth.uid())
              and test_type = 'teacher_assigned' and private.is_teacher());
create policy "tests_update" on public.tests for update to authenticated
  using (created_by = (select auth.uid()) and private.is_teacher())
  with check (created_by = (select auth.uid()) and test_type = 'teacher_assigned');
create policy "tests_delete" on public.tests for delete to authenticated
  using (created_by = (select auth.uid()) and private.is_teacher());

create policy "test_questions_read" on public.test_questions for select to authenticated using (true);
create policy "test_questions_teacher" on public.test_questions for all to authenticated
  using (private.owns_test(test_id)) with check (private.owns_test(test_id));

create policy "assignments_read" on public.test_assignments for select to authenticated
  using (private.is_group_teacher(group_id) or private.is_group_member(group_id));
create policy "assignments_insert" on public.test_assignments for insert to authenticated
  with check (private.is_group_teacher(group_id) and private.is_teacher()
              and exists (select 1 from public.tests t
                          where t.id = test_assignments.test_id
                            and (t.test_type <> 'teacher_assigned'
                                 or t.created_by = (select auth.uid()))));
create policy "assignments_delete" on public.test_assignments for delete to authenticated
  using (private.is_group_teacher(group_id));

-- Bài làm: client CHỈ ĐỌC, việc ghi đi qua start_test / submit_test
create policy "attempts_read" on public.test_attempts for select to authenticated
  using (student_id = (select auth.uid())
         or private.teacher_can_see_attempt(test_id, student_id));
create policy "answers_read" on public.test_answers for select to authenticated
  using (exists (select 1 from public.test_attempts a where a.id = test_answers.attempt_id));

create policy "events_insert" on public.proctoring_events for insert to authenticated
  with check (exists (select 1 from public.test_attempts a
                      where a.id = proctoring_events.attempt_id
                        and a.student_id = (select auth.uid())
                        and a.status = 'in_progress'));
create policy "events_read" on public.proctoring_events for select to authenticated
  using (exists (select 1 from public.test_attempts a where a.id = proctoring_events.attempt_id));

-- Xu, thuê bao, thanh toán: chỉ xem của mình
create policy "coins_read_own" on public.coin_transactions for select to authenticated
  using (student_id = (select auth.uid()));
create policy "subs_read_own" on public.subscriptions for select to authenticated
  using (student_id = (select auth.uid()));
create policy "payments_read_own" on public.payment_transactions for select to authenticated
  using (student_id = (select auth.uid()));

-- Trò chơi
create policy "scores_insert_own" on public.game_scores for insert to authenticated
  with check (student_id = (select auth.uid()));
create policy "scores_read_own" on public.game_scores for select to authenticated
  using (student_id = (select auth.uid()));

-- Bảng questions: cố tình KHÔNG có policy, client không đọc được đáp án.

-- ---------------------------------------------------------------------
-- 9. QUYỀN TRUY CẬP API (GRANT)
-- ---------------------------------------------------------------------
revoke all on
  public.profiles, public.subjects, public.topics, public.lessons, public.simulations,
  public.groups, public.group_members, public.questions, public.tests, public.test_questions,
  public.test_assignments, public.test_attempts, public.test_answers, public.proctoring_events,
  public.coin_transactions, public.subscription_plans, public.subscriptions,
  public.payment_transactions, public.games, public.game_scores, public.leaderboard
from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.subjects, public.topics, public.lessons, public.simulations,
  public.subscription_plans, public.games
to anon, authenticated;

grant select on
  public.profiles, public.groups, public.group_members, public.tests, public.test_questions,
  public.test_assignments, public.test_attempts, public.test_answers, public.proctoring_events,
  public.coin_transactions, public.subscriptions, public.payment_transactions,
  public.game_scores, public.leaderboard
to authenticated;

-- học sinh chỉ sửa được tên và ảnh, KHÔNG sửa được role / coins
grant update (full_name, avatar_url) on public.profiles to authenticated;
grant insert, update, delete on public.groups, public.tests, public.test_questions to authenticated;
grant insert, delete on public.test_assignments to authenticated;
grant delete on public.group_members to authenticated;
grant insert on public.proctoring_events, public.game_scores to authenticated;

grant all on
  public.profiles, public.subjects, public.topics, public.lessons, public.simulations,
  public.groups, public.group_members, public.questions, public.tests, public.test_questions,
  public.test_assignments, public.test_attempts, public.test_answers, public.proctoring_events,
  public.coin_transactions, public.subscription_plans, public.subscriptions,
  public.payment_transactions, public.games, public.game_scores, public.leaderboard
to service_role;

grant usage on schema private to authenticated, service_role;
grant execute on all functions in schema private to authenticated, service_role;

revoke execute on function
  public.handle_new_user(), public.award_coins_on_pass(), public.count_exit_attempt()
from public, anon, authenticated;

revoke execute on function
  public.start_test(uuid), public.get_test_questions(uuid), public.submit_test(uuid, jsonb),
  public.join_group(text), public.leaderboard_rows()
from public, anon;

grant execute on function
  public.start_test(uuid), public.get_test_questions(uuid), public.submit_test(uuid, jsonb),
  public.join_group(text), public.leaderboard_rows()
to authenticated, service_role;

commit;
