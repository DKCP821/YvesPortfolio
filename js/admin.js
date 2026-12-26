/* =====================================================================
   admin.js — L'espace admin (admin.html)
   ---------------------------------------------------------------------
   Ce fichier n'est chargé que par admin.html. Il permet d'ajouter,
   modifier et supprimer les projets affichés sur le site.

   Qui peut l'utiliser ?
     - Sur GitHub Pages (Supabase) : seule la personne qui se connecte
       avec le compte créé dans Supabase. Les règles de la base refusent
       toute modification venant de quelqu'un d'autre.
     - Sur claude.ai : le propriétaire de la page (et ses éditeurs).
     - En local sans Supabase : vous, puisque vous seul avez accès à vos
       fichiers.

   Il utilise les outils de js/commun.js (objet "Portfolio"), qui doit
   être chargé avant lui.
   ===================================================================== */
{

// Outils partagés (voir js/commun.js).
const { $, esc, imgSrc, thumb, sort, saveLocal, connect, state } = Portfolio;
const sb = state.sb;          // client Supabase (null hors mode Supabase)
const BUCKET = 'projets';     // nom du dossier d'images dans Supabase

let editing = null;   // projet en cours de modification (sinon null)
let newImg  = null;   // nouvelle image choisie dans le formulaire
let started = false;  // true quand la liste des projets est chargée


/* ---------------------------------------------------------------------
   ÉCRANS : vérification, connexion, accès refusé, ou panneau de gestion
   --------------------------------------------------------------------- */
function showAccess() {
  const needLogin = state.mode === 'supabase' && !state.canEdit;
  $('wait').hidden   = true;                                  // fin de « Vérification… »
  $('login').hidden  = !needLogin;                            // formulaire de connexion
  $('locked').hidden = state.canEdit || needLogin;            // visiteur sur claude.ai
  $('apanel').hidden = !state.canEdit;                        // formulaire + liste
  $('logout').hidden = !(state.mode === 'supabase' && state.canEdit);

  // Petit texte d'explication selon le mode.
  if (state.mode === 'local') {
    $('astat').textContent = 'Mode local : les projets sont enregistrés dans ce navigateur. Remplissez js/config.js pour les mettre en ligne avec Supabase.';
  } else if (state.mode === 'supabase' && state.canEdit) {
    $('astat').textContent = 'Connecté : vos changements apparaissent en temps réel sur le site.';
  }

  // Une fois autorisé, on charge la liste (une seule fois).
  if (state.canEdit && !started) {
    started = true;
    connect(renderAdmin);
  }
}


/* ---------------------------------------------------------------------
   VÉRIFICATION DES DROITS
   --------------------------------------------------------------------- */
async function checkRights() {
  if (state.mode === 'local') {
    // Sur votre ordinateur : vous seul avez accès à vos fichiers.
    state.canEdit = true;

  } else if (state.mode === 'supabase') {
    // Connecté si Supabase a gardé une session ouverte dans ce navigateur.
    const { data } = await sb.auth.getSession();
    state.canEdit = !!data.session;

  } else {
    // claude.ai : le stockage d'images n'est donné qu'au propriétaire
    // et aux éditeurs ; on demande aussi le droit d'édition.
    const [assets, user] = await Promise.all([claude.use('assets'), claude.use('user')]);
    state.assets = assets;  // null pour un simple visiteur
    let ed = false;
    try { ed = !!(user && await user.canEdit()); } catch (e) { /* information indisponible */ }
    state.canEdit = ed || !!assets;
  }
}

// Démarrage : vérifie les droits puis affiche le bon écran.
checkRights().then(showAccess);


/* ---------------------------------------------------------------------
   CONNEXION ET DÉCONNEXION (mode Supabase)
   --------------------------------------------------------------------- */
$('login').addEventListener('submit', async e => {
  e.preventDefault();
  $('lmsg').textContent = 'Connexion…';
  const { error } = await sb.auth.signInWithPassword({
    email: $('l-mail').value.trim(),
    password: $('l-pass').value
  });
  if (error) {
    $('lmsg').textContent = 'E-mail ou mot de passe incorrect.';
    return;
  }
  $('l-pass').value = '';   // on ne garde pas le mot de passe à l'écran
  $('lmsg').textContent = '';
  state.canEdit = true;
  showAccess();
});

$('logout').addEventListener('click', async () => {
  await sb.auth.signOut();
  location.reload();  // retour à l'écran de connexion
});


/* ---------------------------------------------------------------------
   LISTE DES PROJETS PUBLIÉS
   --------------------------------------------------------------------- */
function renderAdmin(items) {
  // Nombre de projets à côté du titre « Projets publiés ».
  $('count').textContent = items.length ? '(' + items.length + ')' : '';

  // Une ligne par projet, avec les boutons Modifier et Supprimer.
  // data-id garde l'identifiant du projet pour savoir lequel est cliqué.
  $('alist').innerHTML = items.length
    ? items.map(p => `
      <div class="item" data-id="${esc(p.id)}">
        <div class="art">${thumb(p)}</div>
        <div>
          <h3>${esc(p.titre)}</h3>
          <p>${esc(p.cat || 'Autre')}</p>
        </div>
        <div class="act">
          <button type="button" class="chip" data-a="edit">Modifier</button>
          <button type="button" class="chip d" data-a="del">Supprimer</button>
        </div>
      </div>`).join('')
    : `<div class="empty">${state.loaded ? 'Aucun projet pour l\'instant. Ajoutez le premier avec le formulaire.' : 'Chargement…'}</div>`;
}


/* ---------------------------------------------------------------------
   OUTILS DU FORMULAIRE
   --------------------------------------------------------------------- */

// Réduit une image avant de l'enregistrer, pour qu'elle reste légère.
//   file : le fichier choisi
//   max  : largeur ou hauteur maximale en pixels
//   q    : qualité JPEG (de 0 à 1)
// Renvoie { blob (fichier), data (texte data:image/...) }.
function shrink(file, max, q) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      // Facteur de réduction (jamais d'agrandissement).
      const k = Math.min(1, max / Math.max(im.width, im.height));
      // On redessine l'image plus petite sur un canvas.
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      // On récupère le résultat au format JPEG.
      c.toBlob(b => b ? resolve({ blob: b, data: c.toDataURL('image/jpeg', q) }) : reject(), 'image/jpeg', q);
    };
    im.onerror = () => { URL.revokeObjectURL(url); reject(); };
    im.src = url;
  });
}

// Affiche un message sous le formulaire.
const amsg = t => $('amsg').textContent = t;

// Met à jour l'aperçu de l'image dans le formulaire.
function setPrev(src) {
  $('prev').innerHTML = src ? `<img src="${esc(src)}" alt="Aperçu">` : 'Aucune image choisie';
}

// Quand on choisit une image : on la réduit et on montre l'aperçu.
$('p-img').addEventListener('change', async e => {
  const f = e.target.files[0];
  newImg = null;
  if (!f) { setPrev(editing ? imgSrc(editing) : ''); return; }
  try {
    // En ligne : jusqu'à 1600 px ; en local : 900 px, car la mémoire
    // du navigateur est plus petite.
    const online = state.mode !== 'local';
    newImg = await shrink(f, online ? 1600 : 900, online ? .85 : .75);
    setPrev(newImg.data);
    amsg('');
  } catch (err) {
    amsg('Cette image ne peut pas être lue. Essayez un fichier JPG ou PNG.');
  }
});

// Vide le formulaire et repasse en mode « Nouveau projet ».
function resetForm() {
  editing = null;
  newImg = null;
  $('aform').reset();
  setPrev('');
  $('ftitle').textContent = 'Nouveau projet';
  $('pcancel').hidden = true;
  $('psave').textContent = 'Enregistrer';
}

// Bouton « Annuler » (visible seulement pendant une modification).
$('pcancel').addEventListener('click', () => { resetForm(); amsg(''); });


/* ---------------------------------------------------------------------
   ENREGISTREMENT SELON LE MODE
   Chaque fonction reçoit les champs du projet et la nouvelle image
   éventuelle, et enregistre au bon endroit.
   --------------------------------------------------------------------- */

// --- SUPABASE (GitHub Pages) ---
async function saveSupabase(fields) {
  // Ligne de la table "projets" (noms des colonnes en base).
  const row = {
    titre: fields.titre,
    categorie: fields.cat,
    description: fields.desc,
    cree: fields.cree,
    image_url: editing?.imageUrl || null,
    image_path: editing?.imagePath || null
  };
  let oldPath = null;

  if (newImg) {
    // 1. On envoie la nouvelle image dans le stockage Supabase.
    const path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
    const up = await sb.storage.from(BUCKET).upload(path, newImg.blob, { contentType: 'image/jpeg' });
    if (up.error) throw new Error('L\'image n\'a pas pu être envoyée.');
    // 2. On récupère son adresse publique.
    row.image_url = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    oldPath = row.image_path;  // ancienne image à effacer ensuite
    row.image_path = path;
  }

  // 3. On crée ou on met à jour la ligne du projet.
  const res = editing
    ? await sb.from('projets').update(row).eq('id', editing.id)
    : await sb.from('projets').insert(row);
  if (res.error) throw new Error('L\'enregistrement a été refusé. Êtes-vous bien connecté ?');

  // 4. On efface l'ancienne image remplacée (sans bloquer si ça échoue).
  if (oldPath) sb.storage.from(BUCKET).remove([oldPath]);

  // 5. On relit la liste tout de suite (le temps réel suivra aussi).
  await Portfolio.reload();
}

// --- CLAUDE.AI ---
async function saveClaude(data) {
  if (newImg) {
    // L'image est envoyée dans le stockage, et on garde son identifiant.
    if (!state.assets) throw new Error('Vous n\'avez pas le droit d\'ajouter des images.');
    const r = await state.assets.upload(newImg.blob);
    data.imgId = r.id;
    delete data.img;
  }
  if (editing) await state.db.doc('projets/' + editing.id).set(data);  // remplace le projet
  else await state.db.collection('projets').add(data);                 // crée un projet
}

// --- LOCAL (navigateur) ---
function saveLocalMode(data) {
  if (newImg) { data.img = newImg.data; delete data.imgId; }
  let items = state.items;
  if (editing) items = items.map(p => p.id === editing.id ? { ...data, id: p.id } : p);
  else items = [{ ...data, id: 'p' + Date.now().toString(36) }, ...items];
  try {
    saveLocal(items);
  } catch (err) {
    throw new Error('Mémoire du navigateur pleine : supprimez un projet ou utilisez une image plus légère.');
  }
  state.items = sort(items);
  renderAdmin(state.items);
}


/* ---------------------------------------------------------------------
   BOUTON « ENREGISTRER » (ajout ou modification)
   --------------------------------------------------------------------- */
$('aform').addEventListener('submit', async e => {
  e.preventDefault();
  if (!state.canEdit) return;  // sécurité : personne non autorisée

  // Le titre est obligatoire.
  const titre = $('p-titre').value.trim();
  if (!titre) { amsg('Donnez un titre au projet.'); return; }

  // Données du projet. "cree" = date de création (sert au tri) ; en
  // modification, on garde la date d'origine.
  const data = {
    titre,
    cat: $('p-cat').value,
    desc: $('p-desc').value.trim(),
    cree: editing?.cree || Date.now()
  };
  // En modification sans nouvelle image : on garde l'ancienne image.
  if (editing) {
    if (editing.imgId) data.imgId = editing.imgId;
    if (editing.img) data.img = editing.img;
  }

  $('psave').disabled = true;  // évite un double clic
  amsg('Enregistrement…');

  try {
    if (state.mode === 'supabase') await saveSupabase(data);
    else if (state.mode === 'claude') await saveClaude(data);
    else saveLocalMode(data);
    amsg(editing ? 'Projet modifié.' : 'Projet ajouté au portfolio.');
    resetForm();
  } catch (err) {
    // Message d'erreur adapté à la situation.
    amsg(err?.code === 'quota_exceeded'
      ? 'Espace de stockage plein : supprimez d\'anciens projets.'
      : (err?.message && !err.code ? err.message : 'L\'enregistrement a échoué. Réessayez.'));
  }

  $('psave').disabled = false;
});


/* ---------------------------------------------------------------------
   BOUTONS « MODIFIER » ET « SUPPRIMER » DE LA LISTE
   Un seul écouteur sur toute la liste : on regarde quel bouton a été
   cliqué et à quel projet il appartient.
   --------------------------------------------------------------------- */
$('alist').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || !state.canEdit) return;
  const id = b.closest('.item').dataset.id;
  const p = state.items.find(x => String(x.id) === id);
  if (!p) return;

  // --- MODIFIER : on remplit le formulaire avec le projet ---
  if (b.dataset.a === 'edit') {
    editing = p;
    newImg = null;
    $('p-img').value = '';
    $('p-titre').value = p.titre || '';
    $('p-cat').value = p.cat || 'Branding';
    $('p-desc').value = p.desc || '';
    setPrev(imgSrc(p));
    $('ftitle').textContent = 'Modifier le projet';
    $('pcancel').hidden = false;
    $('psave').textContent = 'Enregistrer les modifications';
    amsg('');
    $('p-titre').focus();
    return;
  }

  // --- SUPPRIMER : premier clic = demande de confirmation ---
  if (!b.classList.contains('sure')) {
    b.classList.add('sure');
    b.textContent = 'Confirmer ?';
    // Sans second clic dans les 4 secondes, le bouton redevient normal.
    setTimeout(() => {
      if (b.isConnected) { b.classList.remove('sure'); b.textContent = 'Supprimer'; }
    }, 4000);
    return;
  }

  // Second clic : suppression définitive.
  try {
    if (state.mode === 'supabase') {
      const res = await sb.from('projets').delete().eq('id', p.id);
      if (res.error) throw res.error;
      if (p.imagePath) sb.storage.from(BUCKET).remove([p.imagePath]);  // efface l'image
      await Portfolio.reload();
    } else if (state.mode === 'claude') {
      await state.db.doc('projets/' + id).delete();
    } else {
      state.items = state.items.filter(x => x.id !== id);
      saveLocal(state.items);
      renderAdmin(state.items);
    }
    if (editing?.id === p.id) resetForm();  // le projet supprimé était en cours de modification
    amsg('Projet supprimé.');
  } catch (err) {
    amsg('La suppression a échoué. Réessayez.');
  }
});

}
