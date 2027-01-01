/**
 * animations.js : le fil d'or, la poussière de lumière, et les révélations de texte.
 *
 * Tout le visuel animé tient dans un seul trait continu. Il est fait de N points
 * qui glissent d'une forme à l'autre : l'horizon sous le prénom, « 2027 » écrit d'une
 * traite, un dessin par souhait, puis le paraphe sous la signature.
 */
(function (racine) {
  'use strict';

  const N = 640;
  const TAU = Math.PI * 2;
  const reduit = window.matchMedia('(prefers-reduced-motion: reduce)');

  const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const melanger = (a, b, t) => a + (b - a) * t;
  const doux = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const doucementSine = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

  /* ------------------------------------------------------------------ */
  /*  Géométrie                                                          */
  /* ------------------------------------------------------------------ */

  /** Suite de courbes de Bézier. `poids` affine les traits de liaison. */
  function plume(x, y) {
    const pts = [{ x, y, w: 1 }];
    const trait = {
      pts,
      c(x1, y1, x2, y2, x3, y3, poids = 1) {
        const a = pts[pts.length - 1];
        for (let i = 1; i <= 48; i++) {
          const t = i / 48, u = 1 - t;
          pts.push({
            x: u * u * u * a.x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            y: u * u * u * a.y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
            w: poids
          });
        }
        return trait;
      }
    };
    return trait;
  }

  function parametrique(n, f) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const [x, y] = f(i / n);
      return { x, y, w: 1 };
    });
  }

  /**
   * Répartit N points à distance égale, centre la forme sur l'origine et calcule
   * l'épaisseur du trait comme le ferait une plume : pleins en descente, déliés à plat.
   */
  function forme(pts, { trait = 2, contraste = 0, effile = 0.04, vie = null, phare = null } = {}) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const cumul = [0];
    pts.forEach((p, i) => {
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
      if (i) cumul.push(cumul[i - 1] + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y));
    });
    const total = cumul[cumul.length - 1] || 1;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const X = new Float32Array(N), Y = new Float32Array(N), brut = new Float32Array(N), W = new Float32Array(N);

    for (let i = 0, j = 1; i < N; i++) {
      const d = (i / (N - 1)) * total;
      while (j < cumul.length - 1 && cumul[j] < d) j++;
      const a = pts[j - 1], b = pts[j];
      const t = borner((d - cumul[j - 1]) / (cumul[j] - cumul[j - 1] || 1));
      X[i] = melanger(a.x, b.x, t) - cx;
      Y[i] = melanger(a.y, b.y, t) - cy;
      const plein = Math.abs(Math.sin(Math.atan2(b.y - a.y, b.x - a.x) + 0.22));
      brut[i] = melanger(a.w, b.w, t) * (1 - contraste + contraste * plein);
    }
    for (let i = 0; i < N; i++) {
      let s = 0, n = 0;
      for (let k = -7; k <= 7; k++) {
        const v = brut[i + k];
        if (v !== undefined) { s += v; n++; }
      }
      const bout = effile ? Math.min(1, i / (N * effile), (N - 1 - i) / (N * effile)) : 1;
      W[i] = (s / n) * (0.15 + 0.85 * Math.sqrt(bout));
    }
    return { X, Y, W, bw: x1 - x0 || 0.001, bh: y1 - y0 || 0.001, trait, vie, phare };
  }

  /* ------------------------------------------------------------------ */
  /*  Les formes que prend le fil                                        */
  /* ------------------------------------------------------------------ */

  const FORMES = {
    etincelle: () => forme(parametrique(120, (t) => [Math.cos(t * TAU) * 0.5, Math.sin(t * TAU) * 0.5]), { trait: 1.5, effile: 0 }),

    horizon: () => forme(parametrique(200, (t) => [t - 0.5, 0]), {
      trait: 1.5, effile: 0.45,
      vie: (i, t) => Math.sin(i * 0.012 + t * 0.7) * Math.sin(i * 0.0049) * 0.006
    }),

    // « 2027 » d'une seule traite, comme écrit à la main sans lever la plume.
    annee: () => {
      const L = 0.08; // poids des traits de liaison
      const p = plume(8, 38);
      p.c(8, 16, 24, 4, 42, 4).c(62, 4, 74, 18, 74, 36).c(74, 66, 40, 92, 16, 112)
        .c(8, 118, 1, 114, 6, 107).c(12, 99, 28, 104, 44, 111).c(60, 117, 74, 119, 86, 115)
        .c(104, 109, 116, 116, 140, 116, L);
      p.c(158, 116, 173, 92, 173, 60).c(173, 28, 158, 4, 140, 4)
        .c(122, 4, 107, 28, 107, 60).c(107, 92, 122, 116, 140, 116)
        .c(184, 116, 208, 84, 208, 38, L);
      p.c(208, 16, 224, 4, 242, 4).c(262, 4, 274, 18, 274, 36).c(274, 66, 240, 92, 216, 112)
        .c(208, 118, 201, 114, 206, 107).c(212, 99, 228, 104, 244, 111).c(260, 117, 274, 119, 284, 112)
        .c(312, 92, 296, 34, 322, 14, L);
      p.c(330, 5, 338, 6, 348, 9, 0.9).c(364, 13, 380, 12, 396, 5).c(378, 34, 357, 72, 350, 118);
      return forme(p.pts, { trait: 5.4, contraste: 0.78, effile: 0.012 });
    },

    // Santé : une respiration.
    sante: () => forme(parametrique(500, (t) => {
      const x = t - 0.5;
      return [x, -Math.cos(x * 34) * 0.17 * Math.exp(-x * x * 26)];
    }), { trait: 2.6, effile: 0.3, vie: (i, t, y) => y * (Math.sin(t * 1.25) * 0.32 - 0.12) }),

    // Bonheur : un soleil tressé, sans début ni fin.
    bonheur: () => forme(parametrique(1500, (t) => {
      const a = t * TAU * 5 - Math.PI / 2;
      const r = 0.36 + 0.14 * Math.cos(2.4 * (a + Math.PI / 2));
      return [Math.cos(a) * r, Math.sin(a) * r];
    }), { trait: 1.8, effile: 0 }),

    // Réussite : la ligne de crête, et une lumière au sommet.
    reussite: () => {
      const s = [[-0.5, 0.2], [-0.37, 0.17], [-0.27, 0.03], [-0.215, 0.085], [-0.1, -0.1], [-0.055, -0.045],
        [0.09, -0.32], [0.165, -0.15], [0.2, -0.185], [0.31, 0.04], [0.35, 0.015], [0.43, 0.16], [0.5, 0.2]];
      return forme(s.map(([x, y]) => ({ x, y, w: 1 })), { trait: 2.4, contraste: 0.35, effile: 0.16, phare: [0.09, -0.32] });
    },

    // Paix : des ondes sur une eau calme.
    paix: () => forme(parametrique(1400, (t) => {
      const a = t * TAU * 5;
      const r = 0.015 + 0.485 * Math.pow(t, 0.85);
      return [Math.cos(a) * r, Math.sin(a) * r * 0.32];
    }), { trait: 1.9, contraste: -0.5, effile: 0.12, vie: (i, t) => Math.sin(i * 0.045 - t * 1.5) * 0.006 }),

    // Prospérité : un épi, grain après grain.
    prosperite: () => {
      const p = plume(0.03, 0.56);
      let py = 0.16, px = 0;
      p.c(0.03, 0.42, 0, 0.3, px, py);
      const grain = (cote, long) => {
        const tx = px + cote * long * 0.62, ty = py - long;
        p.c(px + cote * long * 0.75, py - long * 0.05, tx + cote * long * 0.22, ty + long * 0.45, tx, ty);
        p.c(tx - cote * long * 0.32, ty + long * 0.22, px + cote * long * 0.02, py - long * 0.4, px, py);
      };
      for (let k = 0; k < 5; k++) {
        const long = 0.2 - k * 0.014;
        grain(-1, long); grain(1, long);
        const ny = py - 0.112;
        p.c(px, py - 0.04, px, ny + 0.04, px, ny, 0.7);
        py = ny;
      }
      p.c(0.055, py - 0.04, 0.04, py - 0.12, 0, py - 0.19).c(-0.04, py - 0.12, -0.055, py - 0.04, 0, py);
      return forme(p.pts, { trait: 2.1, contraste: 0.25, effile: 0.03, vie: null });
    },

    // Le paraphe.
    paraphe: () => forme(plume(-0.5, 0.02)
      .c(-0.3, -0.05, -0.1, 0.05, 0.08, 0.005)
      .c(0.17, -0.02, 0.17, -0.085, 0.11, -0.08)
      .c(0.04, -0.07, 0.07, 0.03, 0.17, 0.03)
      .c(0.29, 0.03, 0.4, -0.03, 0.5, -0.035).pts, { trait: 2.8, contraste: 0.4, effile: 0.22 })
  };
  const atelier = {};
  const obtenir = (nom) => atelier[nom] || (atelier[nom] = FORMES[nom]());

  /* ------------------------------------------------------------------ */
  /*  La scène : fil + poussière, sur un seul canvas                     */
  /* ------------------------------------------------------------------ */

  class Scene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.x = new Float32Array(N); this.y = new Float32Array(N); this.w = new Float32Array(N);
      this.dx = new Float32Array(N); this.dy = new Float32Array(N); this.dw = new Float32Array(N);
      this.nx = new Float32Array(N); this.ny = new Float32Array(N);
      this.cible = null;
      this.opacite = 0; this.opaciteVoulue = 0;
      this.phare = 0;
      this.t = 0; this.avant = 0;
      this.pointeur = { x: -999, y: -999, force: 0, px: 0, py: 0, vx: 0, vy: 0 };
      this.fond = []; this.eclats = [];
      this.grain = this.creerGrain();
      this.mesurer();
      this.semer();

      window.addEventListener('resize', () => this.redimensionner(), { passive: true });
      document.addEventListener('visibilitychange', () => { this.avant = 0; this.relancer(); });
      reduit.addEventListener?.('change', () => this.relancer());
      this.boucle = this.boucle.bind(this);
      this.relancer();
    }

    /* --- Préparation --- */

    creerGrain() {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      d.addColorStop(0, 'rgba(255,246,224,1)');
      d.addColorStop(0.16, 'rgba(240,214,160,.75)');
      d.addColorStop(0.45, 'rgba(216,184,120,.16)');
      d.addColorStop(1, 'rgba(216,184,120,0)');
      g.fillStyle = d;
      g.fillRect(0, 0, 64, 64);
      return c;
    }

    mesurer() {
      const r = this.canvas.getBoundingClientRect();
      this.L = r.width || window.innerWidth;
      this.H = r.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.L * dpr);
      this.canvas.height = Math.round(this.H * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = this.ctx.createLinearGradient(0, 0, this.L, this.H * 0.4);
      g.addColorStop(0, '#C9A25C'); g.addColorStop(0.3, '#F0DCAE');
      g.addColorStop(0.52, '#D8B878'); g.addColorStop(0.76, '#F6E8C8'); g.addColorStop(1, '#C39A55');
      this.or = g;
    }

    semer() {
      const n = Math.round(borner((this.L * this.H) / 9000, 34, 110));
      this.fond = Array.from({ length: n }, () => {
        const z = Math.random();
        return { x: Math.random() * this.L, y: Math.random() * this.H, z,
          r: 1.6 + z * z * 5.5, a: 0.12 + Math.random() * 0.4, f: Math.random() * TAU, v: 0.25 + Math.random() * 0.7 };
      });
    }

    redimensionner() {
      const l = this.L;
      this.mesurer();
      if (Math.abs(this.L - l) > 40) this.semer();
      // Le cadre HTML suit la mise en page : on recale le fil dessus, sans animation.
      if (this.cible) { this.cible.rect = this.lireCadre(this.cible.cadre); this.cible.debut = -1e9; }
      this.relancer();
    }

    lireCadre(cadre) {
      const c = this.canvas.getBoundingClientRect();
      // offset* ignore les transformations CSS en cours : on obtient la place finale.
      let x = 0, y = 0, e = cadre;
      while (e) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      return { x: x - c.left, y: y - c.top, w: cadre.offsetWidth, h: cadre.offsetHeight };
    }

    /* --- Commandes --- */

    /**
     * Conduit le fil vers une forme, ajustée au cadre HTML donné.
     * mode « glisser » : métamorphose. mode « ecrire » : la plume trace la forme.
     */
    vers(nom, cadre, { duree = 1500, mode = 'glisser', depart = false } = {}) {
      this.dx.set(this.x); this.dy.set(this.y); this.dw.set(this.w);
      const precedent = this.cible;
      this.cible = { forme: obtenir(nom), cadre, rect: this.lireCadre(cadre), duree, mode, depart, debut: this.t };
      if (!precedent || reduit.matches) this.cible.debut = -1e9;
      this.opaciteVoulue = 1;
      if (reduit.matches) this.opacite = 1;
      this.relancer();
      return reduit.matches ? 0 : duree;
    }

    /** Gerbe de lumière. Peu de grains, longue traîne, retombée lente. */
    eclat(x, y, n = 90, force = 1) {
      if (reduit.matches) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const v = (40 + Math.pow(Math.random(), 2) * 420) * force;
        this.eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85,
          vie: 0, max: 1.4 + Math.random() * 2.2, r: 1.8 + Math.random() * 4.5, g: 14 });
      }
    }

    poudrer(x, y, n, dispersion = 26) {
      for (let i = 0; i < n && this.eclats.length < 420; i++) {
        this.eclats.push({ x, y, vx: (Math.random() - 0.5) * dispersion, vy: (Math.random() - 0.6) * dispersion,
          vie: 0, max: 0.8 + Math.random() * 1.5, r: 1.2 + Math.random() * 3, g: 9 });
      }
    }

    toucher(x, y) {
      const p = this.pointeur;
      if (reduit.matches) return;
      if (Math.hypot(x - p.x, y - p.y) > 14) this.poudrer(x, y, 1, 18);
      p.x = x; p.y = y; p.force = 1;
      p.vx = (x / this.L - 0.5) * 2; p.vy = (y / this.H - 0.5) * 2;
    }

    /* --- Boucle --- */

    relancer() {
      if (this.programme) return;
      this.programme = true;
      requestAnimationFrame((h) => this.boucle(h));
    }

    boucle(h) {
      this.programme = false;
      if (document.hidden) return;
      const dt = this.avant ? Math.min((h - this.avant) / 1000, 0.05) : 0.016;
      this.avant = h;
      this.t += dt * 1000;
      const c = this.ctx;
      c.clearRect(0, 0, this.L, this.H);
      this.dessinerFond(c, dt);
      this.calculerFil(dt);
      this.dessinerFil(c);
      this.dessinerEclats(c, dt);
      if (!reduit.matches) this.relancer();
    }

    dessinerFond(c, dt) {
      const p = this.pointeur, t = this.t / 1000;
      p.px += (p.vx - p.px) * Math.min(1, dt * 2);
      p.py += (p.vy - p.py) * Math.min(1, dt * 2);
      c.globalCompositeOperation = 'lighter';
      for (const g of this.fond) {
        if (!reduit.matches) {
          g.y -= (2 + g.z * 7) * g.v * dt;
          g.x += Math.sin(t * 0.25 + g.f) * 2.4 * dt;
          if (g.y < -12) { g.y = this.H + 12; g.x = Math.random() * this.L; }
        }
        const s = 0.55 + 0.45 * Math.sin(t * g.v + g.f);
        c.globalAlpha = g.a * s;
        const r = g.r;
        c.drawImage(this.grain, g.x - p.px * g.z * 16 - r, g.y - p.py * g.z * 16 - r, r * 2, r * 2);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }

    calculerFil(dt) {
      const k = this.cible;
      this.opacite += (this.opaciteVoulue - this.opacite) * Math.min(1, dt * 2.2);
      if (!k) return;
      const { forme: f, rect: r } = k;
      const ech = Math.min(r.w / f.bw, r.h / f.bh);
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const t = this.t / 1000;
      const p = borner((this.t - k.debut) / k.duree);
      const trait = f.trait * borner(Math.max(f.bw, f.bh) * ech / 360, 0.72, 1.7);
      const immobile = reduit.matches;
      this.trace = N;

      if (k.mode === 'ecrire' && p < 1) {
        // Tous les points encore à écrire voyagent ensemble, à la pointe de la plume.
        const tete = doucementSine(p) * (N - 1);
        const entier = Math.floor(tete), frac = tete - entier, suiv = Math.min(entier + 1, N - 1);
        const tx = cx + melanger(f.X[entier], f.X[suiv], frac) * ech;
        const ty = cy + melanger(f.Y[entier], f.Y[suiv], frac) * ech;
        for (let i = 0; i < N; i++) {
          const ecrit = i <= entier;
          this.x[i] = ecrit ? cx + f.X[i] * ech : tx;
          this.y[i] = ecrit ? cy + f.Y[i] * ech : ty;
          this.w[i] = f.W[i] * trait;
        }
        this.trace = entier + 2;
        this.plume = { x: tx, y: ty };
        if (Math.random() < dt * 75) this.poudrer(tx, ty, 1, 34);
      } else {
        this.plume = null;
        const etale = 0.45;
        const amp = Math.min(this.L, this.H) * 0.07;
        for (let i = 0; i < N; i++) {
          let x = f.X[i], y = f.Y[i];
          if (f.vie && !immobile) y += f.vie(i, t, y);
          // « depart » rassemble tout le fil sur le premier point du tracé à venir.
          x = cx + x * ech; y = cy + y * ech;
          if (k.depart) { x = cx + f.X[0] * ech; y = cy + f.Y[0] * ech; }
          let w = f.W[i] * trait;
          if (p < 1) {
            const e = doux(borner(p * (1 + etale) - (i / N) * etale));
            const onde = Math.sin(e * Math.PI) * amp;
            x = melanger(this.dx[i], x, e) + Math.sin(i * 0.011 + 1.3) * onde;
            y = melanger(this.dy[i], y, e) + Math.cos(i * 0.014) * onde;
            w = melanger(this.dw[i], w, e);
          }
          this.x[i] = x; this.y[i] = y; this.w[i] = w;
        }
      }

      // Le fil s'écarte doucement du doigt.
      const d = this.pointeur;
      d.force *= Math.exp(-dt * 1.6);
      if (d.force > 0.02) {
        for (let i = 0; i < N; i++) {
          const ex = this.x[i] - d.x, ey = this.y[i] - d.y;
          const q = ex * ex + ey * ey;
          if (q < 8100) {
            const dist = Math.sqrt(q) || 1;
            const po = Math.pow(1 - dist / 90, 2) * 13 * d.force;
            this.x[i] += (ex / dist) * po; this.y[i] += (ey / dist) * po;
          }
        }
      }

      this.phareXY = f.phare ? this.trouverPhare(f, ech, cx, cy) : null;
      this.phare += ((f.phare && p >= 0.95 ? 1 : 0) - this.phare) * Math.min(1, dt * 2.5);
      if (immobile) this.phare = f.phare ? 1 : 0;
    }

    trouverPhare(f, ech, cx, cy) {
      if (f.iPhare === undefined) {
        f.iPhare = f.Y.indexOf(Math.min(...f.Y));
      }
      return [cx + f.X[f.iPhare] * ech, cy + f.Y[f.iPhare] * ech];
    }

    dessinerFil(c) {
      if (!this.cible || this.opacite < 0.01) return;
      const n = Math.min(this.trace, N);
      const { x, y, w, nx, ny } = this;
      const o = this.opacite;

      // Halo : deux passages larges, très transparents.
      c.globalCompositeOperation = 'lighter';
      c.lineCap = c.lineJoin = 'round';
      c.strokeStyle = '#D8B878';
      c.beginPath();
      c.moveTo(x[0], y[0]);
      for (let i = 2; i < n; i += 2) c.lineTo(x[i], y[i]);
      c.globalAlpha = 0.045 * o; c.lineWidth = 16; c.stroke();
      c.globalAlpha = 0.075 * o; c.lineWidth = 6; c.stroke();

      // Le trait : un ruban d'épaisseur variable, rempli d'un seul geste.
      for (let i = 0; i < n; i++) {
        const a = i ? i - 1 : 0, b = i < n - 1 ? i + 1 : i;
        const ex = x[b] - x[a], ey = y[b] - y[a];
        const l = Math.hypot(ex, ey);
        if (l > 0.001) { nx[i] = -ey / l; ny[i] = ex / l; }
        else { nx[i] = i ? nx[i - 1] : 0; ny[i] = i ? ny[i - 1] : 1; }
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = o;
      c.fillStyle = this.or;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const e = Math.max(w[i] / 2, 0.24);
        c.lineTo(x[i] + nx[i] * e, y[i] + ny[i] * e);
      }
      for (let i = n - 1; i >= 0; i--) {
        const e = Math.max(w[i] / 2, 0.24);
        c.lineTo(x[i] - nx[i] * e, y[i] - ny[i] * e);
      }
      c.fill();

      // Un reflet parcourt le fil.
      c.globalCompositeOperation = 'lighter';
      if (!reduit.matches && n >= N) {
        const tete = ((this.t / 5200) % 1.35) * N;
        for (let j = 0; j < 46; j += 2) {
          const i = Math.floor(tete) - j;
          if (i < 0 || i >= N) continue;
          const force = 1 - j / 46;
          const r = 1.5 + force * 5;
          c.globalAlpha = force * force * 0.55 * o;
          c.drawImage(this.grain, x[i] - r, y[i] - r, r * 2, r * 2);
        }
      }
      if (this.plume) this.lueur(c, this.plume.x, this.plume.y, 26, 0.95 * o);
      if (this.phare > 0.01 && this.phareXY) {
        const s = 1 + Math.sin(this.t / 700) * 0.1;
        this.lueur(c, this.phareXY[0], this.phareXY[1], 40 * s, 0.9 * this.phare * o);
      }
      if (this.cible.depart) this.lueur(c, x[N - 1], y[N - 1], 24, 0.8 * o);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }

    lueur(c, x, y, r, a) {
      c.globalAlpha = a;
      c.drawImage(this.grain, x - r, y - r, r * 2, r * 2);
    }

    dessinerEclats(c, dt) {
      if (!this.eclats.length) return;
      c.globalCompositeOperation = 'lighter';
      const frein = Math.exp(-dt * 1.9);
      this.eclats = this.eclats.filter((e) => (e.vie += dt) < e.max);
      for (const e of this.eclats) {
        e.vx *= frein; e.vy = e.vy * frein + e.g * dt;
        e.x += e.vx * dt; e.y += e.vy * dt;
        const v = e.vie / e.max;
        c.globalAlpha = Math.min(1, v * 12) * Math.pow(1 - v, 1.5);
        c.drawImage(this.grain, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Texte                                                              */
  /* ------------------------------------------------------------------ */

  /**
   * Pose un texte mot à mot (textContent uniquement, jamais de HTML).
   * L'animation est en CSS ; on ne fait qu'indiquer le rang de chaque mot.
   * Le pas se resserre sur les longs messages, pour ne jamais faire attendre.
   */
  function parMots(element, texte, { etalement = 2200, pas = 55 } = {}) {
    element.textContent = '';
    // On ne coupe pas sur l'espace insécable : la ponctuation reste avec son mot.
    const morceaux = texte.split(/([ \n]+)/);
    const total = Math.ceil(morceaux.length / 2);
    const p = Math.min(pas, etalement / total);
    let rang = 0;
    for (const m of morceaux) {
      if (!m) continue;
      if (/^[ \n]+$/.test(m)) { element.append(m); continue; }
      const mot = document.createElement('span');
      mot.className = 'mot';
      mot.textContent = m;
      mot.style.setProperty('--d', `${Math.round(rang++ * p)}ms`);
      element.append(mot);
    }
    return rang * p;
  }

  /** Réduit la taille du texte jusqu'à ce qu'il tienne sur une ligne. */
  function ajuster(element, min = 30) {
    element.style.fontSize = '';
    const dispo = element.parentElement.clientWidth;
    let taille = parseFloat(getComputedStyle(element).fontSize);
    const large = element.scrollWidth;
    element.classList.remove('sur-plusieurs-lignes');
    if (large > dispo) {
      taille = Math.floor(taille * (dispo / large) * 0.98);
      if (taille < min) { taille = min; element.classList.add('sur-plusieurs-lignes'); }
      element.style.fontSize = `${taille}px`;
    }
  }

  racine.Lumiere = { Scene, parMots, ajuster, reduit };
})(window);
