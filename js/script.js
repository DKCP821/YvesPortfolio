/* =====================================================================
   script.js — Le site public (Acceuil.html)
   ---------------------------------------------------------------------
   Ce fichier :
     1. remplit les parties répétitives de la page (bandeau défilant,
        compétences, méthode) à partir de listes faciles à modifier ;
     2. affiche vos projets avec des boutons de filtre par catégorie
        (ou « Mes projets arrivent bientôt » s'il n'y en a aucun) ;
     3. gère le formulaire de contact.

   Il utilise les outils de js/commun.js (objet "Portfolio"), qui doit
   être chargé avant lui.

   Tout le code est placé entre { } pour que ses variables ne se
   mélangent pas avec celles d'autres scripts.
   ===================================================================== */
{

// Outils partagés (voir js/commun.js).
const { $, esc, thumb, connect, state } = Portfolio;

/* ---------------------------------------------------------------------
   À MODIFIER : BANDEAU DÉFILANT (bande corail sous l'en-tête)
   Ajoutez, retirez ou changez les mots de cette liste.
   --------------------------------------------------------------------- */
const strip = [
  'Création graphique',
  'Branding',
  'Communication digitale',
  'Production audiovisuelle',
  'Marketing',
  'Supports de communication'
];

// Chaque mot est suivi d'une petite étoile.
const stripHTML = strip.map(t => `<span>${t}</span><span>✦</span>`).join('');
// On écrit la liste deux fois : l'animation CSS la fait glisser de la
// moitié de sa largeur, ce qui donne une boucle sans coupure.
$('strip').innerHTML = stripHTML + stripHTML;


/* ---------------------------------------------------------------------
   ICÔNES DES COMPÉTENCES
   Petits dessins SVG (52 x 52) en bleu et corail. Chaque clé
   (graph, sup, brand...) est utilisée dans la liste des compétences.
   --------------------------------------------------------------------- */
const ico = {
  graph: '<circle cx="20" cy="22" r="12" fill="#1f3fd1"/><rect x="26" y="26" width="20" height="20" rx="4" fill="#ff5a3c"/>',
  sup:   '<rect x="8" y="6" width="26" height="36" rx="3" fill="#1f3fd1"/><rect x="20" y="14" width="26" height="34" rx="3" fill="#ff5a3c"/>',
  brand: '<path d="M26 4l20 12v20L26 48 6 36V16z" fill="#1f3fd1"/><circle cx="26" cy="26" r="8" fill="#ff5a3c"/>',
  dig:   '<rect x="14" y="4" width="24" height="44" rx="5" fill="#1f3fd1"/><rect x="18" y="12" width="16" height="16" rx="2" fill="#ff5a3c"/>',
  av:    '<rect x="4" y="10" width="44" height="32" rx="6" fill="#1f3fd1"/><path d="M22 18l12 8-12 8z" fill="#ff5a3c"/>',
  mkt:   '<rect x="6" y="30" width="9" height="16" rx="2" fill="#1f3fd1"/><rect x="21" y="20" width="9" height="26" rx="2" fill="#1f3fd1"/><rect x="36" y="8" width="9" height="38" rx="2" fill="#ff5a3c"/>'
};


/* ---------------------------------------------------------------------
   À MODIFIER : COMPÉTENCES (section « Ce que je fais »)
   Chaque ligne : [icône, titre, description, niveau]
     niveau 1 = « Savoir-faire » (badge bleu)
     niveau 0 = « En développement » (badge corail)
   --------------------------------------------------------------------- */
const skills = [
  ['graph', 'Création graphique',        'Mise en page, compositions visuelles, choix typographiques et colorimétriques.', 1],
  ['sup',   'Supports de communication', 'Affiches, flyers, kakémonos et documents adaptés aux objectifs d\'une organisation.', 1],
  ['brand', 'Branding',                  'Logos, chartes graphiques et cohérence d\'une identité visuelle.', 0],
  ['dig',   'Communication digitale',    'Visuels pour les réseaux sociaux, bannières web et contenus engageants.', 0],
  ['av',    'Production audiovisuelle',  'Miniatures, habillages graphiques et supports pour la vidéo.', 0],
  ['mkt',   'Marketing',                 'Comprendre la cible et le message pour créer des visuels qui servent une stratégie.', 0]
];

// Transforme chaque compétence en carte HTML et l'insère dans #skills.
$('skills').innerHTML = skills.map(([icone, titre, description, niveau]) => `
  <div class="sk">
    <svg viewBox="0 0 52 52" aria-hidden="true">${ico[icone]}</svg>
    <h3>${titre}</h3>
    <p>${description}</p>
    <em class="${niveau ? '' : 'i'}">${niveau ? 'Savoir-faire' : 'En développement'}</em>
  </div>`).join('');


/* ---------------------------------------------------------------------
   À MODIFIER : MÉTHODE DE TRAVAIL (section « Ma méthode »)
   Chaque ligne : [titre de l'étape, explication]. Le numéro est ajouté
   automatiquement.
   --------------------------------------------------------------------- */
const steps = [
  ['Écouter',  'Comprendre l\'organisation, sa cible et l\'objectif du support.'],
  ['Chercher', 'Recherches, références et premières pistes graphiques.'],
  ['Créer',    'Conception du visuel, ajustements et déclinaisons.'],
  ['Livrer',   'Fichiers prêts pour l\'impression ou le digital.']
];

$('steps').innerHTML = steps.map(([titre, texte], i) => `
  <div>
    <b>${i + 1}</b>
    <h3>${titre}</h3>
    <p>${texte}</p>
  </div>`).join('');


/* ---------------------------------------------------------------------
   AFFICHAGE DES PROJETS
   --------------------------------------------------------------------- */

// Catégorie sélectionnée dans les filtres.
let filter = 'Tous';

function renderWorks() {
  // Liste des projets enregistrés (du plus récent au plus ancien).
  const list = state.items;

  // Petit texte au-dessus de la grille : chargement, ou aucun projet.
  $('wnote').textContent = !state.loaded ? 'Chargement des projets…'
    : list.length ? '' : 'Mes projets arrivent bientôt.';

  // Pas de filtres tant qu'il n'y a aucun projet.
  $('filters').hidden = !list.length;

  // Boutons de filtre : « Tous » + chaque catégorie présente (sans doublon).
  const cats = ['Tous', ...new Set(list.map(p => p.cat || 'Autre'))];
  if (!cats.includes(filter)) filter = 'Tous';
  $('filters').innerHTML = cats.map((c, i) =>
    `<button type="button" id="flt-${i}" aria-pressed="${c === filter}">${esc(c)}</button>`
  ).join('');

  // Cartes des projets de la catégorie choisie.
  $('works').innerHTML = list
    .filter(p => filter === 'Tous' || (p.cat || 'Autre') === filter)
    .map(p => `
      <article class="card">
        <div class="art">${thumb(p)}</div>
        <h3>${esc(p.titre)}</h3>
        <p><span class="c">${esc(p.cat || 'Autre')}</span>${p.desc ? ' · ' + esc(p.desc) : ''}</p>
      </article>`)
    .join('');
}

// Clic sur un bouton de filtre : on garde la catégorie et on redessine.
$('filters').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  filter = b.textContent;
  renderWorks();
});

// Démarrage : charge les projets et redessine à chaque changement
// (en temps réel : en ligne pour tous les visiteurs, et en local entre
// les onglets du même navigateur).
connect(renderWorks);


/* ---------------------------------------------------------------------
   LIEN « GÉRER MES PROJETS » — POUR LE PROPRIÉTAIRE SEULEMENT
   En ligne sur claude.ai, le stockage d'images n'est donné qu'au
   propriétaire. S'il est disponible, on ajoute le lien dans le menu.
   Pour un visiteur, rien n'est ajouté : le lien n'existe pas dans sa page.
   --------------------------------------------------------------------- */
if (window.claude && claude.use) {
  claude.use('assets').then(owner => {
    if (!owner) return;
    const a = document.createElement('a');
    a.href = 'admin.html';
    a.className = 'adm';
    a.textContent = 'Gérer mes projets';
    document.querySelector('nav .in').appendChild(a);
  });
}


/* ---------------------------------------------------------------------
   FORMULAIRE DE CONTACT
   La page n'a pas de serveur pour envoyer un e-mail, donc on affiche un
   message qui renvoie vers vos coordonnées.
   --------------------------------------------------------------------- */
$('f').addEventListener('submit', e => {
  e.preventDefault();  // empêche le rechargement de la page
  $('ok').textContent = 'Merci ! Pour une réponse rapide, écrivez-moi aussi par e-mail ou WhatsApp (coordonnées ci-contre).';
});

}
