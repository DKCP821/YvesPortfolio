-- =====================================================================
-- correctif-droits.sql — À exécuter UNE FOIS dans Supabase
-- ---------------------------------------------------------------------
-- Où : supabase.com > votre projet > SQL Editor > New query
--      collez tout ce fichier, puis cliquez sur "Run".
--
-- Pourquoi : les nouveaux projets Supabase ne donnent plus
-- automatiquement les droits d'accès aux tables créées en SQL. Sans ce
-- correctif, la table "projets" refuse même la lecture.
--
-- Les règles de sécurité (policies) restent en place : ces droits
-- ouvrent seulement la porte, et les règles décident ensuite qui peut
-- faire quoi.
-- =====================================================================

-- Visiteurs (anon) et compte connecté (authenticated) : lecture.
grant select on public.projets to anon, authenticated;

-- Compte connecté seulement : ajout, modification, suppression.
grant insert, update, delete on public.projets to authenticated;
