-- =====================================================================
-- installation.sql — À exécuter UNE SEULE FOIS dans Supabase
-- ---------------------------------------------------------------------
-- Où : supabase.com > votre projet > SQL Editor > New query
--      collez tout ce fichier, puis cliquez sur "Run".
--
-- Ce script crée :
--   1. la table "projets" (vos projets) ;
--   2. les règles de sécurité : tout le monde LIT, seul un compte
--      connecté MODIFIE ;
--   3. le temps réel (le site se met à jour tout seul) ;
--   4. le dossier d'images "projets" et ses règles.
--
-- IMPORTANT ensuite : Authentication > Sign In / Providers > désactivez
-- "Allow new users to sign up", pour que personne d'autre ne puisse
-- se créer un compte. Créez VOTRE compte dans Authentication > Users >
-- Add user.
-- =====================================================================


-- 1. TABLE DES PROJETS ------------------------------------------------
create table if not exists public.projets (
  id          uuid primary key default gen_random_uuid(),  -- identifiant automatique
  titre       text not null,                               -- titre du projet
  categorie   text,                                        -- Branding, Print...
  description text,                                        -- texte du projet
  cree        bigint,                                      -- date de création (sert au tri)
  image_url   text,                                        -- adresse publique de l'image
  image_path  text                                         -- nom du fichier dans le stockage
);


-- 2. SÉCURITÉ DE LA TABLE (Row Level Security) ------------------------
-- Droits d'accès de base (les règles ci-dessous décident ensuite).
grant select on public.projets to anon, authenticated;
grant insert, update, delete on public.projets to authenticated;

alter table public.projets enable row level security;

-- Tout le monde (visiteurs compris) peut lire les projets.
create policy "Lecture publique des projets"
  on public.projets for select
  using (true);

-- Seul un compte connecté peut ajouter, modifier ou supprimer.
create policy "Ajout par le proprietaire"
  on public.projets for insert to authenticated
  with check (true);

create policy "Modification par le proprietaire"
  on public.projets for update to authenticated
  using (true) with check (true);

create policy "Suppression par le proprietaire"
  on public.projets for delete to authenticated
  using (true);


-- 3. TEMPS RÉEL ---------------------------------------------------------
-- Prévient le site à chaque changement dans la table.
alter publication supabase_realtime add table public.projets;


-- 4. STOCKAGE DES IMAGES ----------------------------------------------
-- Dossier public "projets" : les images peuvent être affichées par tous.
insert into storage.buckets (id, name, public)
values ('projets', 'projets', true)
on conflict (id) do nothing;

-- Seul un compte connecté peut envoyer, remplacer ou effacer une image.
create policy "Envoi d'images par le proprietaire"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'projets');

create policy "Remplacement d'images par le proprietaire"
  on storage.objects for update to authenticated
  using (bucket_id = 'projets');

create policy "Suppression d'images par le proprietaire"
  on storage.objects for delete to authenticated
  using (bucket_id = 'projets');
