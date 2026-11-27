-- ═══════════════════════════════════════════════════════
-- IQLab: Absicherung vor dem Livegang
-- Einmal komplett im Supabase SQL Editor ausführen.
-- Läuft als eine Transaktion: Wenn etwas scheitert, wird gar nichts
-- geändert. Mehrfaches Ausführen schadet nicht.
--
-- Was es macht:
--  1. Ergebnisse prüfen: bekannte Spiele, Punkte-Obergrenzen,
--     Zeitstempel setzt die Datenbank, max. 60 Ergebnisse / 10 Min.
--  2. Profile prüfen: Name 3–24 Zeichen und eindeutig, Bio max. 160,
--     Profilbild nur aus dem eigenen Ordner im avatars-Bucket.
--  3. Datenschutz: Namen, die aus der E-Mail-Adresse oder dem
--     Google-Namen kopiert wurden, werden durch "player_xxxxxxxx"
--     ersetzt. Google-Profilbilder werden entfernt. Neue Konten
--     bekommen ab jetzt automatisch so einen neutralen Namen.
--  4. Konto löschen: Funktion delete_my_account() entfernt das
--     eigene Konto samt Profil, Ergebnissen und IQ-Tests.
--  5. Fester search_path für alle Funktionen mit erweiterten Rechten.
--
-- Bestehende Spielergebnisse bleiben unverändert.
-- ═══════════════════════════════════════════════════════

begin;

-- ───────────── 1. Spielergebnisse ─────────────

create or replace function public.check_game_result()
 returns trigger
 language plpgsql
 set search_path = public
as $function$
declare
  cap integer;
  recent integer;
begin
  -- Nur Anfragen aus der App prüfen, nicht Admin-Arbeit im SQL Editor
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  new.user_id := auth.uid();
  new.created_at := now();

  if new.game_id ~ '^daily-[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    -- Tages-Challenge nur für gestern, heute oder morgen (Zeitzonen)
    if substr(new.game_id, 7)::date not between current_date - 1 and current_date + 1 then
      raise exception 'daily challenge date out of range' using errcode = 'check_violation';
    end if;
    cap := 1000;
  elsif new.game_id in ('seq', 'ooo', 'mat', 'est', 'op', 'g24', 'tricks', 'ravens', 'rotation', 'syllogisms', 'algo') then
    cap := 1000;
  elsif new.game_id in ('sp', 'mem', 'dual-nback', 'schulte', 'stroop', 'chimp', 'corsi', 'trail', 'gonogo', 'hanoi', 'vs-bot') then
    cap := 10000;
  elsif new.game_id = 'marathon' then
    cap := 50000;
  else
    raise exception 'unknown game: %', new.game_id using errcode = 'check_violation';
  end if;

  if new.score < -1000 or new.score > cap
     or new.correct < 0 or new.correct > 10000
     or new.total < 0 or new.total > 10000
     or new.time_used < 0 or new.time_used > 86400
     or new.difficulty !~ '^[a-z-]{1,20}$' then
    raise exception 'result out of range' using errcode = 'check_violation';
  end if;

  select count(*) into recent
  from public.game_results
  where user_id = new.user_id and created_at > now() - interval '10 minutes';
  if recent >= 60 then
    raise exception 'too many results, slow down' using errcode = 'P0001';
  end if;

  return new;
end;
$function$;

drop trigger if exists check_game_result on public.game_results;
create trigger check_game_result
  before insert on public.game_results
  for each row execute function public.check_game_result();

-- ───────────── IQ-Test-Ergebnisse ─────────────

create or replace function public.check_iq_result()
 returns trigger
 language plpgsql
 set search_path = public
as $function$
declare
  recent integer;
begin
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  new.user_id := auth.uid();
  new.created_at := now();

  if new.iq_score not between 40 and 200
     or new.total not between 1 and 200
     or new.correct not between 0 and new.total
     or new.logic_pct not between 0 and 100
     or new.math_pct not between 0 and 100
     or new.pattern_pct not between 0 and 100
     or new.time_secs not between 0 and 86400 then
    raise exception 'iq result out of range' using errcode = 'check_violation';
  end if;

  select count(*) into recent
  from public.iq_results
  where user_id = new.user_id and created_at > now() - interval '10 minutes';
  if recent >= 10 then
    raise exception 'too many results, slow down' using errcode = 'P0001';
  end if;

  return new;
end;
$function$;

drop trigger if exists check_iq_result on public.iq_results;
create trigger check_iq_result
  before insert on public.iq_results
  for each row execute function public.check_iq_result();

-- ───────────── 2. + 3. Profile ─────────────

-- Neutrale Namen für alle, deren Name aus E-Mail oder Google-Namen
-- stammt oder nicht den Regeln entspricht
update public.profiles p
set display_name = 'player_' || substr(replace(p.id::text, '-', ''), 1, 8)
where p.display_name is null
   or char_length(p.display_name) not between 3 and 24
   or p.display_name <> btrim(p.display_name)
   or p.display_name !~ '^[A-Za-z0-9ÄÖÜäöüß_ -]+$'
   or exists (
     select 1 from auth.users u
     where u.id = p.id
       and (lower(p.display_name) = lower(split_part(u.email, '@', 1))
            or lower(p.display_name) = lower(coalesce(u.raw_user_meta_data->>'full_name', '')))
   );

-- Profilbilder, die nicht aus dem eigenen Ordner im avatars-Bucket
-- kommen (z.B. Google-Fotos), entfernen
update public.profiles p
set avatar_url = null
where p.avatar_url is not null
  and p.avatar_url !~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/' || p.id::text || '/avatar\.[A-Za-z0-9]{1,5}(\?t=[0-9]+)?$');

update public.profiles set bio = left(bio, 160) where char_length(bio) > 160;
update public.profiles set lang = null where lang is not null and lang not in ('en', 'de');

-- Doppelte Namen eindeutig machen (der zuerst angelegte behält seinen)
with ranked as (
  select id, row_number() over (partition by lower(display_name) order by created_at nulls last, id) as rn
  from public.profiles
)
update public.profiles p
set display_name = left(p.display_name, 15) || '_' || substr(replace(p.id::text, '-', ''), 1, 6)
from ranked r
where r.id = p.id and r.rn > 1;

create unique index if not exists profiles_display_name_unique on public.profiles (lower(display_name));

alter table public.profiles drop constraint if exists profiles_display_name_check;
alter table public.profiles add constraint profiles_display_name_check check (
  display_name is not null
  and char_length(display_name) between 3 and 24
  and display_name = btrim(display_name)
  and display_name ~ '^[A-Za-z0-9ÄÖÜäöüß_ -]+$'
);

alter table public.profiles drop constraint if exists profiles_bio_check;
alter table public.profiles add constraint profiles_bio_check check (bio is null or char_length(bio) <= 160);

alter table public.profiles drop constraint if exists profiles_avatar_url_check;
alter table public.profiles add constraint profiles_avatar_url_check check (
  avatar_url is null
  or avatar_url ~ ('^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/' || id::text || '/avatar\.[A-Za-z0-9]{1,5}(\?t=[0-9]+)?$')
);

alter table public.profiles drop constraint if exists profiles_lang_check;
alter table public.profiles add constraint profiles_lang_check check (lang is null or lang in ('en', 'de'));

-- Neue Konten: neutraler Name, kein Google-Foto, fester search_path
create or replace function public.handle_new_user()
 returns trigger
 language plpgsql
 security definer
 set search_path = public
as $function$
begin
  begin
    insert into public.profiles (id, display_name, avatar_url)
    values (new.id, 'player_' || substr(replace(new.id::text, '-', ''), 1, 8), null)
    on conflict (id) do nothing;
  exception when others then
    raise log 'handle_new_user failed for %: %', new.id, sqlerrm;
  end;
  return new;
end;
$function$;

-- ───────────── 4. Konto löschen ─────────────

-- Löscht das eigene Login-Konto. Profil, Spielergebnisse und IQ-Tests
-- hängen per ON DELETE CASCADE daran und verschwinden mit.
-- Das Profilbild löscht die App vorher über die Storage-API.
create or replace function public.delete_my_account()
 returns void
 language plpgsql
 security definer
 set search_path = public
as $function$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = uid;
end;
$function$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Eigene Profilbilder löschen dürfen
drop policy if exists "Avatar delete" on storage.objects;
create policy "Avatar delete" on storage.objects as permissive for delete to authenticated
  using (((bucket_id = 'avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));

-- ───────────── 5. Fester search_path ─────────────

alter function public.get_leaderboard(integer) set search_path = public;

-- ───────────── Bucket-Limits (falls erlaubt) ─────────────
-- Supabase lässt storage.buckets im SQL Editor oft nicht ändern.
-- Dann erscheint nur ein Hinweis, und du stellst es im Dashboard ein:
-- Storage > avatars > Edit bucket: 2 MB, image/jpeg, image/png, image/webp
do $$
begin
  update storage.buckets
  set file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
  where id = 'avatars';
exception when others then
  raise notice 'Bucket-Limits bitte im Dashboard setzen: %', sqlerrm;
end;
$$;

commit;

-- Kontrolle: sollte 0 Zeilen liefern
select id, display_name from public.profiles
where display_name !~ '^[A-Za-z0-9ÄÖÜäöüß_ -]+$';
