/* =====================================================================
   script.js — Le site public (Acceuil.html)
   ---------------------------------------------------------------------
   Ce fichier :
     1. remplit les parties répétitives de la page (bandeau défilant,
        compétences, méthode) à partir de listes faciles à modifier ;
     2. affiche les projets (vos vrais projets, ou des exemples s'il n'y
        en a pas encore) avec des boutons de filtre par catégorie ;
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
   PROJETS D'EXEMPLE
   Ils s'affichent tant qu'aucun vrai projet n'a été ajouté depuis
   votre page de gestion. Dès le premier vrai projet, ils disparaissent.
   --------------------------------------------------------------------- */

// Couleurs utilisées dans les dessins d'exemple.
const B = '#1f3fd1';  // bleu
const A = '#ff5a3c';  // corail (accent)
const W = '#ffffff';  // blanc
const K = '#0f1330';  // encre (presque noir)
const Y = '#ffd44d';  // jaune

// Dessins SVG (400 x 300) qui imitent un travail graphique.
const arts = {
  // Logo + carte de visite
  logo: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="${B}"/><circle cx="330" cy="40" r="90" fill="#2c4fe6"/><g transform="translate(60 70) rotate(-8)"><rect width="200" height="120" rx="10" fill="#000" opacity=".18" x="8" y="10"/><rect width="200" height="120" rx="10" fill="${W}"/><path d="M40 40l18 10v22l-18 10-18-10V50z" fill="${B}"/><circle cx="40" cy="61" r="6" fill="${A}"/><rect x="72" y="48" width="96" height="10" rx="3" fill="${K}"/><rect x="72" y="66" width="60" height="7" rx="3" fill="#b8bfdc"/></g><g transform="translate(200 120) rotate(6)"><rect width="150" height="150" rx="12" fill="${A}"/><path d="M75 40l30 18v34l-30 18-30-18V58z" fill="${W}"/><circle cx="75" cy="75" r="10" fill="${A}"/></g></svg>`,
  // Charte graphique : palette de couleurs + typographie
  charte: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#f4f6ff"/><rect x="30" y="34" width="80" height="110" rx="10" fill="${B}"/><rect x="120" y="34" width="80" height="110" rx="10" fill="${A}"/><rect x="210" y="34" width="80" height="110" rx="10" fill="${Y}"/><rect x="300" y="34" width="70" height="110" rx="10" fill="${K}"/><text x="30" y="225" font-family="Syne,sans-serif" font-weight="800" font-size="64" fill="${K}">Aa</text><rect x="150" y="182" width="210" height="12" rx="4" fill="${K}"/><rect x="150" y="204" width="170" height="8" rx="4" fill="#b8bfdc"/><rect x="150" y="220" width="190" height="8" rx="4" fill="#b8bfdc"/><rect x="30" y="256" width="120" height="8" rx="4" fill="${B}"/></svg>`,
  // Affiche d'événement
  poster: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="#e9edff"/><rect x="126" y="32" width="170" height="250" fill="#000" opacity=".12"/><rect x="118" y="24" width="170" height="250" fill="${K}"/><circle cx="203" cy="118" r="62" fill="${A}"/><circle cx="240" cy="96" r="30" fill="${Y}"/><rect x="134" y="196" width="120" height="14" fill="${W}"/><rect x="134" y="216" width="90" height="14" fill="${W}"/><rect x="134" y="246" width="60" height="7" fill="#8a91b8"/><rect x="222" y="246" width="50" height="7" fill="${A}"/></svg>`,
  // Deux flyers promotionnels
  flyer: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="${Y}"/><g transform="rotate(-6 200 150)"><rect x="80" y="40" width="140" height="200" fill="${W}"/><rect x="80" y="40" width="140" height="90" fill="${B}"/><text x="94" y="100" font-family="Syne,sans-serif" font-weight="800" font-size="34" fill="${W}">-30%</text><rect x="94" y="146" width="100" height="10" fill="${K}"/><rect x="94" y="164" width="80" height="7" fill="#b8bfdc"/><rect x="94" y="206" width="70" height="20" rx="10" fill="${A}"/></g><g transform="rotate(5 260 160)"><rect x="200" y="60" width="140" height="200" fill="${K}"/><circle cx="270" cy="130" r="40" fill="${A}"/><rect x="214" y="196" width="100" height="10" fill="${W}"/><rect x="214" y="214" width="70" height="7" fill="#8a91b8"/></g></svg>`,
  // Post de réseau social dans un téléphone
  social: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="${A}"/><circle cx="50" cy="260" r="80" fill="#ff7a60"/><rect x="138" y="18" width="124" height="264" rx="20" fill="${K}"/><rect x="146" y="40" width="108" height="220" rx="6" fill="${W}"/><circle cx="158" cy="54" r="7" fill="${A}"/><rect x="170" y="50" width="50" height="7" rx="3" fill="#c4c9e0"/><rect x="146" y="68" width="108" height="108" fill="${B}"/><path d="M146 176l40-50 30 34 20-20 18 36z" fill="#2c4fe6"/><circle cx="226" cy="96" r="12" fill="${Y}"/><rect x="154" y="186" width="80" height="8" rx="3" fill="${K}"/><rect x="154" y="200" width="60" height="7" rx="3" fill="#c4c9e0"/></svg>`,
  // Miniature vidéo avec bouton lecture
  video: `<svg viewBox="0 0 400 300"><rect width="400" height="300" fill="${K}"/><rect x="40" y="50" width="320" height="180" rx="14" fill="${B}"/><circle cx="300" cy="100" r="70" fill="#2c4fe6"/><rect x="62" y="74" width="150" height="26" fill="${Y}"/><rect x="62" y="108" width="110" height="18" fill="${W}"/><circle cx="200" cy="170" r="30" fill="${A}"/><path d="M192 156l22 14-22 14z" fill="${W}"/><rect x="40" y="248" width="320" height="6" rx="3" fill="#2a3160"/><rect x="40" y="248" width="130" height="6" rx="3" fill="${A}"/></svg>`
};

// Liste des projets d'exemple. "ex" indique quel dessin utiliser.
const examples = [
  { ex: 'logo',   cat: 'Branding',    titre: 'Identité visuelle',     desc: 'Logo, carte de visite et déclinaisons pour une jeune entreprise.' },
  { ex: 'charte', cat: 'Branding',    titre: 'Charte graphique',      desc: 'Palette, typographies et règles d\'usage d\'une marque.' },
  { ex: 'poster', cat: 'Print',       titre: 'Affiche d\'événement',  desc: 'Affiche pour un concert, pensée pour être lue de loin.' },
  { ex: 'flyer',  cat: 'Print',       titre: 'Flyers promotionnels',  desc: 'Campagne de promotion en deux déclinaisons.' },
  { ex: 'social', cat: 'Digital',     titre: 'Post réseaux sociaux',  desc: 'Série de visuels pour Instagram et Facebook.' },
  { ex: 'video',  cat: 'Audiovisuel', titre: 'Miniature vidéo',       desc: 'Miniature et habillage pour une chaîne YouTube.' }
];



/* ---------------------------------------------------------------------
   AFFICHAGE DES PROJETS
   --------------------------------------------------------------------- */

// Catégorie sélectionnée dans les filtres.
let filter = 'Tous';

// Visuel d'une carte : dessin SVG pour un exemple, sinon la photo du
// projet (ou son initiale).
const artOf = p => p.ex ? arts[p.ex] : thumb(p);

function renderWorks() {
  const items = state.items;

  // Vrais projets s'il y en a ; sinon les exemples (une fois le
  // chargement terminé).
  const list = items.length ? items : (state.loaded ? examples : []);

  // Petit texte au-dessus de la grille.
  $('wnote').textContent = !state.loaded ? 'Chargement des projets…' : '';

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
        <div class="art">${artOf(p)}</div>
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
