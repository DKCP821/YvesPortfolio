/* =====================================================================
   commun.js — Outils partagés (chargement et enregistrement des projets)
   ---------------------------------------------------------------------
   Ce fichier ne dessine rien. Il fournit :
     - de petits outils ($, esc) ;
     - la lecture des projets, avec mise à jour en temps réel ;
     - la connexion à la base de données.

   Tout est rangé dans un seul objet global, "Portfolio", que les
   autres scripts utilisent ensuite.

   Trois façons de stocker les projets, choisies automatiquement :
     1. "claude"   : page en ligne sur claude.ai (base de claude.ai) ;
     2. "supabase" : site sur GitHub Pages (ou ailleurs) avec la base
                     Supabase réglée dans js/config.js ;
     3. "local"    : fichier ouvert sur l'ordinateur sans Supabase :
                     projets gardés dans la mémoire du navigateur.
   Dans les cas 1 et 2, tout le monde voit les mêmes projets, et chaque
   changement apparaît en temps réel chez tous les visiteurs.
   ===================================================================== */
window.Portfolio = (() => {

  /* -------------------------------------------------------------------
     OUTILS DE BASE
     ------------------------------------------------------------------- */

  // $('id') : raccourci pour récupérer un élément HTML par son id.
  const $ = id => document.getElementById(id);

  // esc(texte) : protège un texte avant de l'insérer dans du HTML,
  // pour qu'un titre de projet ne puisse jamais casser la page.
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  // Nom de la « case mémoire » du navigateur (mode local).
  const LS = 'yves-portfolio-projets';


  /* -------------------------------------------------------------------
     CHOIX DU MODE
     ------------------------------------------------------------------- */
  const onClaude = !!(window.claude && claude.use);
  const cfg = window.SUPABASE_CONFIG || {};
  const hasSupabase = !onClaude && !!(cfg.url && cfg.key && window.supabase);

  // Client Supabase (seulement si js/config.js est rempli).
  const sb = hasSupabase ? window.supabase.createClient(cfg.url, cfg.key) : null;


  /* -------------------------------------------------------------------
     ÉTAT PARTAGÉ
     ------------------------------------------------------------------- */
  const state = {
    mode:    onClaude ? 'claude' : hasSupabase ? 'supabase' : 'local',
    cloud:   onClaude,  // true sur claude.ai (gardé pour js/admin.js)
    items:   [],        // les projets, du plus récent au plus ancien
    loaded:  false,     // true quand le chargement est terminé
    db:      null,      // base de données claude.ai
    assets:  null,      // stockage des images claude.ai
    sb,                 // client Supabase
    canEdit: false      // true si la personne peut modifier les projets
  };


  /* -------------------------------------------------------------------
     IMAGES DES PROJETS
     ------------------------------------------------------------------- */

  // Adresse de l'image d'un projet selon l'endroit où elle est stockée :
  //  - Supabase : adresse https://... du stockage ;
  //  - claude.ai : /_blob/<identifiant> ;
  //  - local : image gardée en texte (data:image/...).
  const imgSrc = p =>
    (typeof p.imageUrl === 'string' && p.imageUrl.startsWith('https://')) ? p.imageUrl
    : p.imgId ? '/_blob/' + encodeURIComponent(p.imgId)
    : (typeof p.img === 'string' && p.img.startsWith('data:image/') ? p.img : '');

  // Visuel d'un projet : sa photo, ou sa première lettre sur fond bleu.
  const thumb = p => {
    const src = imgSrc(p);
    return src
      ? `<img src="${esc(src)}" alt="${esc(p.titre)}" loading="lazy">`
      : `<div class="ph">${esc((p.titre || '?').trim().charAt(0).toUpperCase())}</div>`;
  };


  /* -------------------------------------------------------------------
     MÉMOIRE DU NAVIGATEUR (mode local)
     ------------------------------------------------------------------- */

  // Trie les projets (le plus récent d'abord).
  const sort = arr => arr.slice().sort((a, b) => (b.cree || 0) - (a.cree || 0));

  // Lit les projets enregistrés dans le navigateur.
  function loadLocal() {
    try { return JSON.parse(localStorage.getItem(LS)) || []; }
    catch (e) { return []; }  // mémoire vide ou illisible
  }

  // Enregistre les projets dans le navigateur.
  // Peut échouer si la mémoire est pleine (images trop lourdes).
  function saveLocal(items) {
    localStorage.setItem(LS, JSON.stringify(items));
  }


  /* -------------------------------------------------------------------
     SUPABASE : conversion d'une ligne de la table "projets"
     Les noms des colonnes (en base) diffèrent un peu de ceux utilisés
     dans la page ("desc" est un mot réservé en SQL).
     ------------------------------------------------------------------- */
  const fromRow = r => ({
    id:        r.id,
    titre:     r.titre,
    cat:       r.categorie,
    desc:      r.description,
    cree:      r.cree,
    imageUrl:  r.image_url,
    imagePath: r.image_path
  });

  // Relit tous les projets depuis Supabase (remplacée dans connect).
  let reload = async () => {};


  /* -------------------------------------------------------------------
     CONNEXION
     connect(onItems) : charge les projets, puis appelle onItems(liste)
     à chaque fois que la liste change.
     ------------------------------------------------------------------- */
  async function connect(onItems) {
    const update = arr => {
      state.items = sort(arr);
      state.loaded = true;
      onItems(state.items);
    };

    /* ----- 1) SUPABASE (GitHub Pages) ----- */
    if (state.mode === 'supabase') {
      onItems(state.items);  // affiche « Chargement… »

      reload = async () => {
        const { data, error } = await sb.from('projets').select('*');
        if (error) { update(state.items); return; }
        update(data.map(fromRow));
      };
      await reload();

      // Temps réel : Supabase prévient la page à chaque ajout,
      // modification ou suppression dans la table "projets".
      sb.channel('projets-direct')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'projets' }, () => reload())
        .subscribe();
      return;
    }

    /* ----- 2) LOCAL (fichier ouvert sur l'ordinateur) ----- */
    if (state.mode === 'local') {
      update(loadLocal());
      // Temps réel entre onglets : quand un autre onglet du même
      // navigateur enregistre, l'événement "storage" arrive ici.
      addEventListener('storage', e => {
        if (e.key === LS) update(loadLocal());
      });
      return;
    }

    /* ----- 3) CLAUDE.AI ----- */
    onItems(state.items);  // affiche « Chargement… »

    // Si rien n'arrive en 10 secondes, on arrête d'attendre.
    const timer = setTimeout(() => { if (!state.loaded) update([]); }, 10000);

    state.db = await claude.use('db');
    if (!state.db) {
      clearTimeout(timer);
      update([]);
      return;
    }
    // Écoute la collection "projets" : mise à jour en temps réel.
    state.db.collection('projets').onSnapshot(
      snap => {
        if (!snap.metadata.fromCache) clearTimeout(timer);
        update(snap.docs.map(d => ({ ...d.data(), id: d.id })));
      },
      () => { clearTimeout(timer); update(state.items); }  // en cas d'erreur
    );
  }


  // Ce que les autres fichiers peuvent utiliser.
  return {
    $, esc, imgSrc, thumb, sort, loadLocal, saveLocal, connect, state,
    reload: () => reload()
  };
})();
