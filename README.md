# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Supabase Setup

1. Create a new Supabase project and copy the project URL and anon key.
2. Create a `.env` file with:

```
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

3. Database schema:

```sql
-- profiles table (optional but recommended)
create table if not exists public.profiles (
  id uuid primary key references auth.users not null,
  email text,
  full_name text,
  provider text,
  created_at timestamp with time zone default now()
);

-- activities table
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  action_type text not null check (action_type in ('cereri','contestatie','recurs')),
  payload jsonb,
  created_at timestamp with time zone default now()
);

-- function to aggregate counts by user
create or replace function public.activity_counts_by_user()
returns table (
  user_id uuid,
  email text,
  cereri_count int,
  contestatie_count int,
  recurs_count int
) language sql stable as $$
  select u.id as user_id,
         u.email,
         sum((a.action_type = 'cereri')::int) as cereri_count,
         sum((a.action_type = 'contestatie')::int) as contestatie_count,
         sum((a.action_type = 'recurs')::int) as recurs_count
  from auth.users u
  left join activities a on a.user_id = u.id
  group by u.id, u.email
$$;
```

4. RLS policies:

```sql
alter table public.activities enable row level security;

-- Allow users to insert their own activity
create policy "insert own activity" on public.activities
for insert to authenticated with check (auth.uid() = user_id);

-- Allow users to read their own activity
create policy "read own activity" on public.activities
for select to authenticated using (auth.uid() = user_id);

-- Admin role can read everything (use service role or custom role via JWT)
-- If you use `app_metadata.role = 'admin'`, create a separate PostgREST role mapping.
```

5. Optional trigger to upsert profile info from auth:

```sql
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, provider)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_app_meta_data->>'provider')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

## Running locally

- npm run dev

## Admin access

- Mark an account as admin via `app_metadata` in Supabase or use service role for admin dashboard API.
# oscc47
