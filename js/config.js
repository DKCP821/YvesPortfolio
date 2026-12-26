/* =====================================================================
   config.js — Connexion à votre base de données Supabase
   ---------------------------------------------------------------------
   À MODIFIER : collez ici les deux valeurs de votre projet Supabase.
   Où les trouver : supabase.com > votre projet > Project Settings > API
     - url : "Project URL"            (ex. https://abcdxyz.supabase.co)
     - key : clé "anon" / "public"    (longue chaîne qui commence par eyJ)

   Ces deux valeurs sont PUBLIQUES par conception : on peut les mettre
   sur GitHub sans risque. La sécurité vient des règles (policies)
   installées dans Supabase avec le fichier supabase/installation.sql :
   tout le monde peut LIRE les projets, seul votre compte peut les
   MODIFIER.

   Ne mettez JAMAIS ici la clé "service_role" : elle est secrète.

   Tant que ces valeurs sont vides, le site fonctionne en mode local
   (projets gardés dans le navigateur de votre ordinateur).
   ===================================================================== */
window.SUPABASE_CONFIG = {
  url: '',
  key: ''
};
