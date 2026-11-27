-- ═══════════════════════════════════════════════════════
-- IQLab Supabase-Schema (Stand der Live-Datenbank)
-- Exportiert am 2026-11-27 mit docs/supabase-schema-export.sql,
-- Postgres 17.6.
--
-- Diese Datei ist die Referenz. Die älteren Dateien
-- supabase-leaderboard.sql, supabase-profile-bio.sql und
-- supabase-daily.sql sind teilweise überholt, z.B. liefert
-- get_leaderboard live nur noch total_points.
--
-- Wiederherstellen: in einem FRISCHEN Supabase-Projekt im
-- SQL Editor komplett ausführen. Danach in Vercel
-- VITE_SUPABASE_URL und VITE_SUPABASE_ANON_KEY umstellen und neu
-- deployen. Daten (Nutzer, Ergebnisse, Avatare) sind hier nicht
-- enthalten, nur die Struktur.
-- ═══════════════════════════════════════════════════════

-- Erweiterungen (Supabase-Standard): pg_graphql 1.5.11, pg_stat_statements 1.11, pgcrypto 1.3, plpgsql 1.0, supabase_vault 0.3.1, uuid-ossp 1.1

-- ───────────── Tabellen ─────────────

create table if not exists public.game_results (
  id bigint generated always as identity not null,
  user_id uuid not null,
  game_id text not null,
  score integer default 0 not null,
  correct integer default 0 not null,
  total integer default 0 not null,
  time_used real default 0 not null,
  difficulty text default 'medium'::text not null,
  created_at timestamp with time zone default now() not null,
  constraint game_results_pkey PRIMARY KEY (id)
);

create table if not exists public.iq_results (
  id bigint generated always as identity not null,
  user_id uuid not null,
  iq_score integer not null,
  correct integer not null,
  total integer not null,
  logic_pct integer default 0 not null,
  math_pct integer default 0 not null,
  pattern_pct integer default 0 not null,
  time_secs integer default 0 not null,
  created_at timestamp with time zone default now() not null,
  constraint iq_results_pkey PRIMARY KEY (id)
);

create table if not exists public.profiles (
  id uuid not null,
  display_name text,
  avatar_url text,
  created_at timestamp with time zone default now(),
  bio text,
  lang text default 'en'::text,
  constraint profiles_pkey PRIMARY KEY (id)
);

alter table public.game_results add constraint game_results_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.iq_results add constraint iq_results_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

alter table public.profiles add constraint profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- ───────────── Funktionen ─────────────

CREATE OR REPLACE FUNCTION public.get_daily_leaderboard(day text, lim integer DEFAULT 10)
 RETURNS TABLE(user_id uuid, display_name text, avatar_url text, score integer, correct integer, total integer, played_at timestamp with time zone)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select * from (
    select distinct on (gr.user_id)
      gr.user_id, p.display_name, p.avatar_url,
      gr.score::int, gr.correct::int, gr.total::int, gr.created_at as played_at
    from game_results gr
    join profiles p on p.id = gr.user_id
    where gr.game_id = 'daily-' || day
    order by gr.user_id, gr.created_at asc
  ) first_tries
  order by score desc, played_at asc
  limit lim;
$function$
;

CREATE OR REPLACE FUNCTION public.get_leaderboard(lim integer DEFAULT 20)
 RETURNS TABLE(user_id uuid, display_name text, avatar_url text, total_points bigint)
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
    SELECT
      p.id as user_id,
      p.display_name,
      p.avatar_url,
      COALESCE(SUM(g.max_score), 0)::bigint as total_points
    FROM profiles p
    LEFT JOIN (
      SELECT user_id, game_id, MAX(score) as max_score
      FROM game_results
      GROUP BY user_id, game_id
    ) g ON g.user_id = p.id
    GROUP BY p.id, p.display_name, p.avatar_url
    ORDER BY total_points DESC
    LIMIT lim;
  $function$
;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
  begin
    begin
      insert into profiles (id, display_name, avatar_url)
      values (
        new.id,
        coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        new.raw_user_meta_data->>'avatar_url'
      )
      on conflict (id) do nothing;
    exception when others then
      raise log 'handle_new_user failed for %: %', new.id, sqlerrm;
    end;
    return new;
  end;
  $function$
;

-- ───────────── Indizes ─────────────

CREATE INDEX idx_game_results_created ON public.game_results USING btree (created_at);

CREATE INDEX idx_game_results_user ON public.game_results USING btree (user_id);

CREATE INDEX idx_game_results_user_game ON public.game_results USING btree (user_id, game_id);

CREATE INDEX idx_iq_results_user ON public.iq_results USING btree (user_id);

-- ───────────── Row Level Security + Policies ─────────────

alter table public.game_results enable row level security;

alter table public.iq_results enable row level security;

alter table public.profiles enable row level security;

create policy "Users insert own game_results" on public.game_results as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Users read own game_results" on public.game_results as permissive for select to public using ((auth.uid() = user_id));

create policy "Users insert own iq_results" on public.iq_results as permissive for insert to public with check ((auth.uid() = user_id));

create policy "Users read own iq_results" on public.iq_results as permissive for select to public using ((auth.uid() = user_id));

create policy "Profiles are publicly readable" on public.profiles as permissive for select to public using (true);

create policy "Users can insert own profile" on public.profiles as permissive for insert to public with check ((auth.uid() = id));

create policy "Users can update own profile" on public.profiles as permissive for update to public using ((auth.uid() = id));

-- ───────────── Storage (Profilbilder) ─────────────

-- Bucket von Hand ergänzt: storage.buckets ist im SQL Editor nicht
-- lesbar. Laut src/pages/Profile.jsx heißt er "avatars" und ist
-- öffentlich (getPublicUrl). Größen- und Typ-Limits unbekannt.
-- Falls das Insert mit "must be owner" scheitert: im Dashboard unter
-- Storage > New bucket "avatars" anlegen und "Public" anhaken.
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict (id) do nothing;

create policy "Avatar public read" on storage.objects as permissive for select to public using ((bucket_id = 'avatars'::text));

create policy "Avatar update" on storage.objects as permissive for update to authenticated using (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

create policy "Avatar upload" on storage.objects as permissive for insert to authenticated with check (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

-- ───────────── Trigger ─────────────

-- Legt bei jeder Registrierung automatisch ein Profil an.
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
