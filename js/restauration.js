/* =====================================================================
   restauration.js — Garde ce qui est tapé dans les formulaires
   ---------------------------------------------------------------------
   Ce script ne sert que pour la version EN LIGNE sur claude.ai.
   Quand une nouvelle version de la page est mise en ligne, la page se
   recharge pour les visiteurs. Ce script note ce qu'ils ont tapé dans
   les champs des formulaires et le remet en place après le rechargement.

   Sur votre ordinateur, "self.claude" n'existe pas : le script ne fait
   rien. Vous n'avez pas besoin de le modifier.
   ===================================================================== */
{
  // Outil de rechargement fourni par claude.ai (absent en local).
  const hot = self.claude?.hot;
  const $ = i => document.getElementById(i);

  // Valeur d'un champ : coché / pas coché pour une case, sinon le texte.
  const val = e => /checkbox|radio/.test(e.type) ? e.checked : e.value;

  const initial = {};  // valeur de départ de chaque champ
  const touched = {};  // champs modifiés par le visiteur

  // Une fois la page prête, on note la valeur de départ de chaque champ,
  // sauf les champs sensibles (mots de passe, cartes bancaires, codes...)
  // et les champs fichier, qui ne sont jamais conservés.
  const ready = new Promise(r => addEventListener('DOMContentLoaded', r)).then(() =>
    document.querySelectorAll('input,textarea,select').forEach(e => {
      const sensible = /[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\W_]*n(um(ber)?|o)|one-time)[^a-z]/i
        .test(['', e.type, e.id, e.name, e.autocomplete, e.ariaLabel, e.placeholder, e.labels?.[0]?.textContent, '']
        .join().replace(/[A-Z]+/g, c => ' ' + c));
      if (/^[cr]|-o/.test(e.type) || !sensible) initial[e.id] = val(e);
    })
  );

  // Compteur de rechargements sans action du visiteur (anti-boucle).
  let n = 0;
  for (const type of ['keydown', 'pointerdown']) {
    addEventListener(type, e => e.isTrusted && (n = 0), true);
  }

  // À chaque frappe, on sauvegarde l'état des champs modifiés.
  addEventListener('input', e => {
    touched[e.target.id] = 1;
    hot?.snapshot(() => ({
      _: Object.keys(touched)
        .filter(i => i in initial && $(i))
        .map(i => [i, initial[i], val($(i))]),
      n: n + 1
    }));
  }, true);

  // Après un rechargement, on remet les valeurs sauvegardées.
  hot?.ready(async d => {
    await ready;
    if ((n = d.n | 0) < 9) {
      d._?.forEach(([i, avant, apres]) => {
        const e = $(i);
        const actuel = e && val(e);
        // Seulement si le champ n'a pas changé entre-temps.
        if (e && initial[i] === avant && actuel !== apres) {
          if (apres === !!apres) {
            e.click();  // case à cocher
          } else {
            e.value = apres;
            if (e.value !== apres) e.value = actuel;  // valeur refusée
            else for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true }));
          }
        }
      });
    }
  });
}
