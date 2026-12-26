/* =====================================================================
   config.js — Connexion à votre base de données Supabase
   ---------------------------------------------------------------------
   À MODIFIER : collez ici les deux valeurs de votre projet Supabase.
   Où les trouver : supabase.com > votre projet > Project Settings > API
     - url : "Project URL"            (ex. https://abcdxyz.supabase.co)
     - key : clé "publishable"        (commence par sb_publishable_)

   Ces deux valeurs sont PUBLIQUES par conception : on peut les mettre
   sur GitHub sans risque. La sécurité vient des règles (policies)
   installées dans Supabase avec le fichier supabase/installation.sql :
   tout le monde peut LIRE les projets, seul votre compte peut les
   MODIFIER.

   Ne mettez JAMAIS ici la clé "secret" (sb_secret_...) ni
   "service_role" : elles sont secrètes.

   Tant que ces valeurs sont vides, le site fonctionne en mode local
   (projets gardés dans le navigateur de votre ordinateur).
   ===================================================================== */
window.SUPABASE_CONFIG = {
  url: 'https://jsebyvulyfodbowavlrh.supabase.co',
  key: 'sb_publishable_XMEX_EBoT7uRY0CHsi6YYw_Vrq4sJ__'
};
