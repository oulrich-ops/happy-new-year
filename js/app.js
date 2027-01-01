/**
 * app.js : le déroulé, de l'accueil à la signature.
 */
(function () {
  'use strict';

  const { composer } = window.Voeux;
  const { Scene, parMots, ajuster, reduit } = window.Lumiere;
  const $ = (id) => document.getElementById(id);

  const contenu = composer(window.location.search);
  const fil = new Scene($('fil'));
  const DUREE_SOUHAIT = 5600;

  /* ----------------------------------------------------------- Outils -- */

  // Chaque lancement d'un acte périme les attentes du précédent.
  let passage = 0;
  class Interrompu extends Error {}

  function nouvelActe() {
    const mien = ++passage;
    return (ms) => new Promise((ok, non) => {
      setTimeout(() => (mien === passage ? ok() : non(new Interrompu())), reduit.matches ? Math.min(ms, 60) : ms);
    });
  }

  /** Un acte interrompu par un autre n'est pas une erreur. */
  const jouer = (acte) => (...args) => acte(...args).catch((e) => { if (!(e instanceof Interrompu)) throw e; });

  const montrer = (...els) => els.forEach((e) => e.classList.add('vu'));

  function activer(id) {
    document.querySelectorAll('.scene').forEach((s) => s.classList.toggle('active', s.id === id));
    document.body.dataset.acte = id === 'accueil' ? 'nuit' : id;
  }

  const attention = (el) => el.focus({ preventScroll: true });

  function jaillir(cadre) {
    const r = fil.lireCadre(cadre);
    const x = r.x + r.w / 2, y = r.y + r.h / 2;
    const l = $('lueur');
    l.style.setProperty('--x', `${x}px`);
    l.style.setProperty('--y', `${y}px`);
    l.classList.remove('jaillit');
    void l.offsetWidth; // relance l'animation CSS
    l.classList.add('jaillit');
    return { x, y };
  }

  /* -------------------------------------------------------- Contenu -- */

  function remplir() {
    $('prenom').textContent = contenu.destinataire;
    $('formule').textContent = contenu.formule;
    $('signature').textContent = contenu.signature;
    $('message').classList.toggle('long', contenu.message.length > 330);
    $('message').classList.toggle('court', contenu.message.length < 200);
    if (contenu.nom) document.title = `Pour ${contenu.nom} · Vœux 2027`;

    contenu.souhaits.forEach((s, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'repere';
      b.setAttribute('aria-label', s.titre);
      b.append(document.createElement('i'));
      b.addEventListener('click', (e) => { e.stopPropagation(); allerA(i); });
      $('reperes').append(b);
    });
    tailler();
  }

  function tailler() { ajuster($('prenom')); ajuster($('signature')); }

  /* ------------------------------------------------------ I. Accueil -- */

  const accueil = jouer(async () => {
    const attendre = nouvelActe();
    document.querySelectorAll('.vu').forEach((e) => e.classList.remove('vu'));
    activer('accueil');
    fil.vers('etincelle', $('cadre-source'), { duree: 900 });
    await attendre(900);
    fil.vers('horizon', $('cadre-horizon'), { duree: 2200 });
    await attendre(500);
    montrer(document.querySelector('.surtitre'));
    await attendre(1000);
    montrer($('prenom'));
    await attendre(1500);
    montrer($('ouvrir'));
  });

  /* --------------------------------------------------- II. Révélation -- */

  const revelation = jouer(async () => {
    const attendre = nouvelActe();
    parMots($('annonce'), contenu.titre, { pas: 110 });
    parMots($('salut'), contenu.salut, { pas: 70 });
    const duree = parMots($('message'), contenu.message);
    $('lettre-corps').scrollTop = 0;
    activer('revelation');

    // Tout le fil se rassemble en une étincelle, puis écrit l'année.
    fil.vers('annee', $('cadre-grand'), { duree: 1000, depart: true });
    await attendre(1050);
    fil.vers('annee', $('cadre-grand'), { duree: 2700, mode: 'ecrire' });
    await attendre(2650);
    const { x, y } = jaillir($('cadre-grand'));
    fil.eclat(x, y, 80, 0.9);
    await attendre(1500);

    fil.vers('annee', $('cadre-annee'), { duree: 1500 });
    await attendre(750);
    montrer($('annonce'));
    attention($('annonce'));
    await attendre(800);
    montrer($('salut'));
    await attendre(450);
    montrer($('message'));
    await attendre(duree + 700);
    montrer($('suite'));
  });

  /* ---------------------------------------------------- III. Souhaits -- */

  const lecture = { index: -1, ecoule: 0, pause: false, retenu: false, actif: false, avant: 0 };

  const souhait = jouer(async (i) => {
    const attendre = nouvelActe();
    const s = contenu.souhaits[i];
    const titre = $('souhait-titre'), phrase = $('souhait-phrase');
    lecture.index = i;
    lecture.ecoule = 0;
    document.body.style.setProperty('--avancee', i / (contenu.souhaits.length - 1));
    peindreReperes();

    titre.classList.remove('vu');
    phrase.classList.remove('vu');
    fil.vers(s.cle, $('cadre-figure'), { duree: 1900 });
    await attendre(380);
    titre.textContent = s.titre;
    parMots(phrase, s.phrase, { pas: 70 });
    void phrase.offsetWidth;
    await attendre(320);
    montrer(titre);
    await attendre(420);
    montrer(phrase);
  });

  function peindreReperes() {
    [...$('reperes').children].forEach((b, i) => {
      const p = i < lecture.index ? 1 : i > lecture.index ? 0
        : reduit.matches ? 1 : Math.min(1, lecture.ecoule / DUREE_SOUHAIT);
      b.firstChild.style.setProperty('--p', p);
      if (i === lecture.index) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function battre(h) {
    if (!lecture.actif) return;
    const dt = Math.min(h - (lecture.avant || h), 100);
    lecture.avant = h;
    if (!lecture.pause && !lecture.retenu && !reduit.matches) {
      lecture.ecoule += dt;
      peindreReperes();
      if (lecture.ecoule >= DUREE_SOUHAIT) avancer(1);
    }
    requestAnimationFrame(battre);
  }

  function allerA(i) {
    if (i >= contenu.souhaits.length) { lecture.actif = false; final(); return; }
    souhait(Math.max(0, i));
  }
  const avancer = (pas) => lecture.actif && allerA(lecture.index + pas);

  function souhaits() {
    activer('souhaits');
    reglerPause(false);
    $('pause').textContent = reduit.matches ? 'Suivant' : 'Pause';
    lecture.avant = 0;
    lecture.retenu = false;
    lecture.actif = true;
    souhait(0);
    attention($('souhait-titre'));
    requestAnimationFrame(battre);
  }

  function reglerPause(v) {
    lecture.pause = v;
    $('pause').textContent = v ? 'Reprendre' : 'Pause';
  }

  /** Toucher : suivant. Bord gauche ou glissé vers la droite : précédent. Maintenir : pause. */
  function brancherGestes() {
    const zone = $('souhaits');
    let debut = null;
    zone.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      debut = { x: e.clientX, h: performance.now() };
      lecture.retenu = true;
    });
    zone.addEventListener('pointerup', (e) => {
      lecture.retenu = false;
      if (!debut) return;
      const dx = e.clientX - debut.x, duree = performance.now() - debut.h;
      debut = null;
      if (Math.abs(dx) > 40) avancer(dx < 0 ? 1 : -1);
      else if (duree < 450) avancer(e.clientX < window.innerWidth * 0.28 ? -1 : 1);
    });
    ['pointercancel', 'pointerleave'].forEach((n) => zone.addEventListener(n, () => { lecture.retenu = false; debut = null; }));
    zone.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if (!lecture.actif) return;
      if (e.key === 'ArrowRight') avancer(1);
      if (e.key === 'ArrowLeft') avancer(-1);
    });
  }

  /* --------------------------------------------------- IV. Signature -- */

  const final = jouer(async () => {
    const attendre = nouvelActe();
    activer('final');
    fil.vers('etincelle', $('cadre-source'), { duree: 1300 });
    await attendre(1350);
    const { x, y } = jaillir($('cadre-source'));
    fil.eclat(x, y, 170, 1.25);
    fil.vers('paraphe', $('cadre-paraphe'), { duree: 900, depart: true });
    await attendre(350);
    montrer($('formule'));
    await attendre(650);
    montrer($('signature'));
    attention($('signature'));
    fil.vers('paraphe', $('cadre-paraphe'), { duree: 2300, mode: 'ecrire' });
    await attendre(2100);
    montrer(document.querySelector('.envoi'));
    await attendre(1300);
    montrer($('suites'));
  });

  /* ------------------------------------------------------- Branchements -- */

  $('ouvrir').addEventListener('click', () => {
    // Un double toucher ne doit pas relancer l'acte.
    if (document.body.dataset.acte === 'nuit') revelation();
  });
  $('suite').addEventListener('click', () => { if (!lecture.actif) souhaits(); });
  $('revoir').addEventListener('click', accueil);
  $('pause').addEventListener('click', () => {
    if (reduit.matches) avancer(1); else reglerPause(!lecture.pause);
  });

  document.querySelectorAll('.bouton').forEach((b) => {
    const eclairer = (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--lx', `${e.clientX - r.left}px`);
      b.style.setProperty('--ly', `${e.clientY - r.top}px`);
    };
    b.addEventListener('pointermove', eclairer, { passive: true });
    b.addEventListener('pointerdown', eclairer, { passive: true });
  });

  ['pointerdown', 'pointermove'].forEach((n) =>
    window.addEventListener(n, (e) => fil.toucher(e.clientX, e.clientY), { passive: true }));

  // capture : les textes sont retaillés avant que le fil ne relise ses cadres.
  window.addEventListener('resize', tailler, { capture: true, passive: true });

  brancherGestes();

  // On attend les polices, mais jamais plus d'une seconde et demie.
  const polices = document.fonts
    ? Promise.all(['300 80px "Newsreader Titre"', 'italic 300 24px "Newsreader Titre"'].map((f) => document.fonts.load(f)))
    : Promise.resolve();
  Promise.race([polices, new Promise((ok) => setTimeout(ok, 1500))])
    .catch(() => {})
    .then(() => { remplir(); accueil(); });
  document.fonts?.ready.then(tailler);
})();
