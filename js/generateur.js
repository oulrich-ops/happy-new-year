/**
 * generateur.js : fabrique les liens personnalisés.
 * Tout se passe dans le navigateur : rien n'est envoyé ni enregistré.
 */
(function () {
  'use strict';

  const { RELATIONS, LIMITES, EXPEDITEUR, composer, invitation, accorder, nettoyerNom, nettoyerMessage } = window.Voeux;
  const $ = (id) => document.getElementById(id);
  const formulaire = $('formulaire');

  $('nom').maxLength = LIMITES.nom;
  $('de').maxLength = LIMITES.nom;
  // Les visiteurs arrivent depuis la fin des vœux (?invite=1) : à eux de signer.
  const invite = new URLSearchParams(window.location.search).has('invite');
  if (!invite) $('de').value = EXPEDITEUR;
  $('message').maxLength = LIMITES.message;

  for (const [cle, r] of Object.entries(RELATIONS)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const texte = document.createElement('span');
    radio.type = 'radio'; radio.name = 'relation'; radio.value = cle;
    texte.textContent = r.libelle;
    label.append(radio, texte);
    $('relations').append(label);
  }

  const choisi = (nom) => formulaire.querySelector(`[name="${nom}"]:checked`)?.value || '';
  const cocher = (nom, valeur) => formulaire.querySelectorAll(`[name="${nom}"]`).forEach((r) => { r.checked = r.value === valeur; });

  function lire() {
    return {
      nom: nettoyerNom($('nom').value),
      de: nettoyerNom($('de').value),
      sexe: choisi('sexe'),
      relation: choisi('relation'),
      message: nettoyerMessage($('message').value)
    };
  }

  function parametres(d) {
    const p = new URLSearchParams();
    // La relation passe en dernier : WhatsApp exclut du lien la ponctuation finale,
    // ce qui rognerait un message placé au bout.
    for (const cle of ['nom', 'de', 'sexe', 'message', 'relation']) {
      if (d[cle] && !(cle === 'de' && d.de === EXPEDITEUR)) p.set(cle, d[cle]);
    }
    return p;
  }

  function adresse(d) {
    const enFichier = window.location.protocol === 'file:';
    const url = new URL(enFichier ? 'index.html' : './', window.location.href);
    url.search = parametres(d).toString();
    return url.href;
  }

  let genere = false;

  function rafraichir() {
    const d = lire();
    const c = composer('?' + parametres(d));
    $('a-titre').textContent = c.titre;
    $('a-salut').textContent = c.salut;
    $('a-message').textContent = c.message;
    $('a-formule').textContent = c.formule;
    $('a-signature').textContent = d.de ? c.signature : 'Votre prénom';
    $('compte').textContent = `${$('message').value.length} / ${LIMITES.message}`;
    if (d.nom) signalerErreur('nom', '');
    if (d.de) signalerErreur('de', '');
    // Une fois généré, le lien suit les corrections : jamais de lien périmé.
    const pret = genere && d.nom && d.de;
    $('resultat').hidden = !pret;
    if (pret) {
      const lien = adresse(d);
      $('lien').value = lien;
      $('lien-titre').textContent = `Le lien pour ${d.nom}`;
      $('voir').href = lien;
      $('partager').href = 'https://wa.me/?' + new URLSearchParams({ text: invitation(d, lien) }).toString().replace(/\+/g, '%20');
      $('etat').textContent = '';
    }
  }

  function signalerErreur(champ, texte) {
    $(champ + '-erreur').textContent = texte;
    if (texte) $(champ).setAttribute('aria-invalid', 'true'); else $(champ).removeAttribute('aria-invalid');
  }

  async function copier() {
    const champ = $('lien');
    let ok = false;
    try { await navigator.clipboard.writeText(champ.value); ok = true; } catch {
      champ.focus(); champ.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    $('etat').textContent = ok ? 'Lien copié.' : "La copie n'a pas marché. Le lien est sélectionné : copiez-le à la main.";
    if (!ok) { champ.focus(); champ.select(); }
  }

  formulaire.addEventListener('change', (e) => {
    // Relation et sexe restent d'accord : choisir « Maman » coche « Féminin »,
    // passer « Ami » au féminin donne « Amie ».
    if (e.target.name === 'relation') {
      const genre = RELATIONS[e.target.value].genre;
      if (genre) cocher('sexe', genre);
    } else if (e.target.name === 'sexe') {
      const a = accorder(choisi('relation'), e.target.value);
      cocher('relation', a.relation);
      cocher('sexe', a.sexe);
    }
    rafraichir();
  });
  formulaire.addEventListener('input', rafraichir);

  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = lire();
    if (!d.de) signalerErreur('de', 'Indiquez votre prénom pour signer les vœux.');
    if (!d.nom) signalerErreur('nom', 'Indiquez un prénom pour générer le lien.');
    if (!d.nom || !d.de) { $(d.nom ? 'de' : 'nom').focus(); return; }
    genere = true;
    rafraichir();
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('resultat').scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'nearest' });
  });

  $('copier').addEventListener('click', copier);
  $('lien').addEventListener('focus', () => $('lien').select());
  $('autre').addEventListener('click', () => {
    const signature = $('de').value; // on signe rarement deux fois différemment
    formulaire.reset();
    $('de').value = signature;
    genere = false;
    rafraichir();
    window.scrollTo(0, 0);
    $('nom').focus();
  });

  $('local').hidden = !(window.location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(window.location.hostname));
  rafraichir();
})();
