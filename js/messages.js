/**
 * messages.js : tout le contenu éditorial, et la lecture des paramètres d'URL.
 *
 * Partagé par la page de vœux et par le générateur.
 * C'est le seul fichier à modifier pour changer un texte.
 */
(function (racine) {
  'use strict';

  /* ------------------------------------------------------------------ */
  /*  Réglages                                                           */
  /* ------------------------------------------------------------------ */

  // Signature utilisée quand le lien ne précise pas « de ».
  const EXPEDITEUR = 'Kiswendsida';
  const ANNEE = '2027';
  const LIMITES = { nom: 40, message: 600 };

  /* ------------------------------------------------------------------ */
  /*  Relations                                                          */
  /*                                                                     */
  /*  genre   : genre imposé par la relation, s'il y en a un             */
  /*  pendant : relation équivalente dans l'autre genre                  */
  /*  adresse : « tu » ou « vous »                                       */
  /*  salut   : une chaîne, ou { m, f, n } (n = sexe non précisé)        */
  /* ------------------------------------------------------------------ */

  const RELATIONS = {
    maman: {
      libelle: 'Maman', genre: 'f', adresse: 'tu',
      salut: 'À ma chère maman,',
      message: "Tu as tant donné sans jamais faire les comptes. Cette année, je te souhaite la santé avant tout, du repos quand tu en as besoin, et beaucoup de ces moments où toute la maison rit. Merci pour ta patience, pour tes conseils, et pour tout ce que tu as fait sans en parler. Ce que je suis, je te le dois en grande partie.",
      formule: 'Avec tout mon amour et mon respect,'
    },
    papa: {
      libelle: 'Papa', genre: 'm', adresse: 'tu',
      salut: 'À mon cher papa,',
      message: "Beaucoup de ce que je sais, je l'ai appris en te regardant faire. Que 2027 te garde en bonne santé, te laisse du temps pour toi et t'apporte la satisfaction de voir grandir ce que tu as construit. Merci pour ton exemple, et pour la confiance que tu m'as donnée. Je ne le dis pas assez souvent.",
      formule: 'Avec tout mon amour et mon respect,'
    },
    frere: {
      libelle: 'Frère', genre: 'm', pendant: 'soeur', adresse: 'tu',
      salut: 'À mon cher frère,',
      message: "Entre nous, il n'y a jamais eu besoin de longs discours. Alors juste ceci : que cette année te donne la santé, de bonnes nouvelles, et la force d'aller au bout de ce que tu as commencé. Quoi qu'il arrive, tu sais où me trouver.",
      formule: 'Avec toute mon affection,'
    },
    soeur: {
      libelle: 'Sœur', genre: 'f', pendant: 'frere', adresse: 'tu',
      salut: 'À ma chère sœur,',
      message: "Que cette nouvelle année t'apporte la paix, la santé, la réussite et mille raisons de sourire. Merci pour les moments partagés et pour la place que tu occupes dans ma vie.",
      formule: 'Avec toute mon affection,'
    },
    grandfrere: {
      libelle: 'Grand frère', genre: 'm', pendant: 'grandesoeur', adresse: 'tu',
      salut: 'À mon grand frère,',
      message: "Tu es passé devant, et tu m'as souvent montré le chemin sans même t'en rendre compte. Que 2027 te rende un peu de tout ce que tu donnes aux autres : la santé, la tranquillité, et de belles réussites rien qu'à toi. Merci de veiller sur nous.",
      formule: 'Avec respect et affection,'
    },
    grandesoeur: {
      libelle: 'Grande sœur', genre: 'f', pendant: 'grandfrere', adresse: 'tu',
      salut: 'À ma grande sœur,',
      message: "Tu as toujours eu le mot juste, et cette façon bien à toi de veiller sur tout le monde. Cette année, j'espère que tu penseras aussi à toi. Que 2027 t'apporte la santé, la paix du cœur et de belles surprises. Merci d'être celle vers qui on se tourne.",
      formule: 'Avec respect et affection,'
    },
    ami: {
      libelle: 'Ami', genre: 'm', pendant: 'amie', adresse: 'tu',
      salut: 'À mon ami,',
      message: "On a refait le monde un paquet de fois, et il reste encore du travail. Que 2027 nous garde cette amitié-là, simple et solide. Je te souhaite la santé, des projets qui aboutissent et de vraies bonnes nouvelles à me raconter. Et surtout, prenons le temps de nous voir.",
      formule: 'Avec toute mon amitié,'
    },
    amie: {
      libelle: 'Amie', genre: 'f', pendant: 'ami', adresse: 'tu',
      salut: 'À mon amie,',
      message: "Il y a des gens avec qui tout est plus simple, et tu en fais partie. Que cette année soit douce avec toi, qu'elle te donne la santé, de l'audace et beaucoup d'occasions de rire. Merci pour ton écoute, ta franchise et tous nos souvenirs. On en ajoute d'autres en 2027 ?",
      formule: 'Avec toute mon amitié,'
    },
    cousin: {
      libelle: 'Cousin', genre: 'm', pendant: 'cousine', adresse: 'tu',
      salut: 'À mon cher cousin,',
      message: "La famille, c'est aussi ces retrouvailles où l'on reprend la conversation exactement là où on l'avait laissée. Que 2027 te porte chance dans tes projets, te garde en bonne santé et nous donne plus d'occasions de nous réunir. Vivement la prochaine grande tablée !",
      formule: 'Bien affectueusement,'
    },
    cousine: {
      libelle: 'Cousine', genre: 'f', pendant: 'cousin', adresse: 'tu',
      salut: 'À ma chère cousine,',
      message: "Nos histoires de famille me font toujours sourire, et tu es dans les meilleures. Que cette année t'apporte la santé, la joie, et la réussite dans ce qui te tient à cœur. Hâte de te revoir et de rattraper le temps perdu.",
      formule: 'Bien affectueusement,'
    },
    tante: {
      libelle: 'Tante', genre: 'f', pendant: 'oncle', adresse: 'vous',
      salut: 'À ma chère tante,',
      message: "Merci pour votre gentillesse, vos conseils et votre place dans la famille. Que 2027 vous garde en bonne santé, dans la paix et la joie, avec tous ceux que vous aimez.",
      formule: 'Avec respect et affection,'
    },
    oncle: {
      libelle: 'Oncle', genre: 'm', pendant: 'tante', adresse: 'vous',
      salut: 'À mon cher oncle,',
      message: "Merci pour vos conseils, votre présence et votre place dans la famille. Que 2027 vous apporte la santé, la paix et la réussite dans tout ce que vous entreprenez.",
      formule: 'Avec respect et affection,'
    },
    tantie: {
      libelle: 'Tantie', genre: 'f', adresse: 'vous',
      salut: 'À ma chère tantie,',
      message: "Merci pour votre bienveillance, vos conseils et votre place dans la famille. Que 2027 vous garde en bonne santé, dans la paix et la joie, avec tous ceux que vous aimez.",
      formule: 'Avec respect et affection,'
    },
    collegue: {
      libelle: 'Collègue', adresse: 'vous',
      salut: { m: 'À mon cher collègue,', f: 'À ma chère collègue,', n: 'À vous, avec qui je travaille,' },
      message: "C'est un plaisir de travailler à vos côtés. Que 2027 vous apporte la santé, des projets stimulants et la satisfaction du travail bien fait, sans oublier du temps pour ceux qui vous sont chers. Merci pour votre confiance et pour la qualité de nos échanges.",
      formule: 'Avec toute ma considération,'
    },
    partenaire: {
      libelle: 'Partenaire', adresse: 'vous',
      salut: { m: 'À mon cher partenaire,', f: 'À ma chère partenaire,', n: 'À vous, partenaire de confiance,' },
      message: "Ce que nous construisons ensemble compte beaucoup pour moi. Que 2027 vous apporte la santé, de la clarté dans vos choix et de belles réussites. Merci pour votre confiance et pour le chemin déjà parcouru. La suite s'écrit ensemble.",
      formule: 'Avec toute ma considération,'
    },
    personnespeciale: {
      libelle: 'Personne spéciale', adresse: 'tu',
      salut: 'À toi qui comptes tant,',
      message: "Il y a des présences qui changent la couleur des jours, et la tienne en fait partie. Que 2027 prenne soin de toi comme tu sais prendre soin des autres. Je te souhaite la santé, la douceur, et des rêves qui osent. Et je me souhaite, à moi, encore beaucoup de moments à tes côtés.",
      formule: 'Avec toute ma tendresse,'
    }
  };

  // Un prénom, mais une relation absente ou inconnue.
  const NEUTRE = {
    adresse: 'tu',
    salut: 'À toi,',
    message: "Que cette année t'apporte la santé, la paix et de belles raisons d'avancer. Qu'elle soit généreuse avec toi et avec ceux que tu aimes. Merci d'avoir croisé ma route.",
    formule: 'Avec toute mon affection,'
  };

  // Aucun paramètre : version générale.
  const GENERAL = {
    adresse: 'vous',
    salut: 'À vous qui lisez ces mots,',
    message: "Que cette nouvelle année vous apporte la santé, la paix et de belles raisons d'avancer. Qu'elle soit généreuse avec vous et avec ceux que vous aimez. Merci d'être là.",
    formule: 'Avec toute mon affection,'
  };

  // Phrases sans « tu » ni « vous » : elles conviennent à tout le monde.
  const SOUHAITS = [
    { cle: 'sante', titre: 'Santé', phrase: 'Un corps qui tient bon, un souffle ample, des nuits qui réparent.' },
    { cle: 'bonheur', titre: 'Bonheur', phrase: 'Des rires qui prennent toute la place, et le temps de les entendre.' },
    { cle: 'reussite', titre: 'Réussite', phrase: "Le courage du premier pas, puis la vue, une fois là-haut." },
    { cle: 'paix', titre: 'Paix', phrase: 'Un cœur au calme, même quand le monde fait du bruit.' },
    { cle: 'prosperite', titre: 'Prospérité', phrase: 'Ce qui se sème avec patience finit par donner. Que la récolte soit belle.' }
  ];

  /* ------------------------------------------------------------------ */
  /*  Lecture et nettoyage des paramètres                                */
  /* ------------------------------------------------------------------ */

  /** Coupe sans casser un caractère composé (accents combinants, etc.). */
  function couper(texte, max) {
    const signes = Array.from(texte);
    if (signes.length <= max) return texte;
    return signes.slice(0, max).join('').trimEnd() + '…';
  }

  /** Retire caractères de contrôle et marques bidirectionnelles invisibles. */
  function assainir(texte) {
    return String(texte || '')
      .normalize('NFC')
      .replace(/\r\n?/g, '\n')
      .replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, ' ');
  }

  function nettoyerNom(brut) {
    const nom = assainir(brut).replace(/\s+/g, ' ').trim();
    if (!/[\p{L}\p{N}]/u.test(nom)) return '';
    return couper(nom.charAt(0).toLocaleUpperCase('fr') + nom.slice(1), LIMITES.nom);
  }

  function nettoyerMessage(brut) {
    const message = assainir(brut)
      .replace(/[^\S\n]+/g, ' ')
      .replace(/ ?\n ?/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return couper(message, LIMITES.message);
  }

  /** « Grande sœur », « grande-soeur » et « GRANDE_SOEUR » donnent « grandesoeur ». */
  function normaliser(texte) {
    return assainir(texte).toLowerCase()
      .replace(/œ/g, 'oe')
      .normalize('NFD')
      .replace(/[^a-z]/g, '');
  }

  function lireSexe(brut) {
    const s = normaliser(brut);
    if (['f', 'feminin', 'femme', 'fille'].includes(s)) return 'f';
    if (['m', 'h', 'masculin', 'homme', 'garcon'].includes(s)) return 'm';
    return '';
  }

  function lireRelation(brut) {
    const r = normaliser(brut);
    const alias = { mere: 'maman', pere: 'papa', special: 'personnespeciale', speciale: 'personnespeciale' };
    const cle = alias[r] || r;
    return Object.prototype.hasOwnProperty.call(RELATIONS, cle) ? cle : '';
  }

  /**
   * Met d'accord relation et sexe.
   * relation=ami & sexe=f devient « amie ». Pour maman et papa, la relation prime.
   */
  function accorder(relation, sexe) {
    const r = RELATIONS[relation];
    if (!r) return { relation: '', sexe };
    if (!r.genre) return { relation, sexe };
    if (sexe && sexe !== r.genre && r.pendant) return { relation: r.pendant, sexe };
    return { relation, sexe: r.genre };
  }

  /** Espaces insécables et apostrophes typographiques, à la française. */
  function typo(texte) {
    return texte
      .replace(/ ([?!:;»])/g, '\u00A0$1')
      .replace(/« /g, '«\u00A0')
      .replace(/(\p{L})'/gu, '$1’');
  }

  /** Construit tout le contenu de la page à partir de « ?nom=…&relation=… ». */
  function composer(recherche) {
    const p = new URLSearchParams(recherche);
    const nom = nettoyerNom(p.get('nom'));
    const perso = nettoyerMessage(p.get('message'));
    const { relation, sexe } = accorder(lireRelation(p.get('relation')), lireSexe(p.get('sexe')));

    const modele = RELATIONS[relation] || (nom ? NEUTRE : GENERAL);
    const salut = typeof modele.salut === 'string' ? modele.salut : modele.salut[sexe || 'n'];

    return {
      nom,
      relation,
      sexe,
      adresse: modele.adresse,
      destinataire: nom || (modele.adresse === 'vous' ? 'Vous' : 'Toi'),
      titre: nom ? `Bonne\u00A0année\u00A0${ANNEE}, ${nom}.` : `Bonne\u00A0année\u00A0${ANNEE}.`,
      salut: typo(salut),
      message: typo(perso || modele.message),
      formule: typo(modele.formule),
      signature: nettoyerNom(p.get('de')) || EXPEDITEUR,
      souhaits: SOUHAITS.map((s) => ({ ...s, phrase: typo(s.phrase) }))
    };
  }

  /** Texte qui accompagne le lien sur WhatsApp. */
  function invitation({ nom, relation }, lien) {
    const modele = RELATIONS[relation] || (nom ? NEUTRE : GENERAL);
    if (modele.adresse === 'vous') {
      return `Bonjour${nom ? ' ' + nom : ''}, j'ai préparé une petite attention pour vous à l'occasion de la nouvelle année. Découvrez-la ici : ${lien}`;
    }
    return `Salut${nom ? ' ' + nom : ''}, j'ai préparé une petite attention pour toi à l'occasion de la nouvelle année. Découvre-la ici : ${lien}`;
  }

  const api = {
    RELATIONS, LIMITES, ANNEE, EXPEDITEUR,
    composer, invitation, accorder, nettoyerNom, nettoyerMessage
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else racine.Voeux = api;
})(typeof window !== 'undefined' ? window : globalThis);
