// Av0X Studio : effets animés des thèmes de l'appli Core (d'après ThemeFx.cs), dessinés sur canvas.
// Deux usages : dans le panneau (.vg-fx, fidèle à l'appli) et en grand sur tout le fond du bureau de l'accueil (.decor).
// Chargé avant vitrine-core.js (accueil, core) ou app.js (gaming), qui appelle EFFETS.maj() quand le thème change.
// Animations coupées : une seule image fixe. Mode jeu, onglet caché ou scène hors écran : rien ne tourne.
const EFFETS = (() => {
  const doc = document.documentElement, reduit = matchMedia("(prefers-reduced-motion: reduce)");
  const PI2 = Math.PI * 2, R = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const toile = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const degrade = (g, x0, y0, x1, y1, ...arrets) => { const d = g.createLinearGradient(x0, y0, x1, y1); arrets.forEach(([p, c]) => d.addColorStop(p, c)); return d; };
  // Lueur ronde, dessinée une fois par couleur (« r,g,b ») puis recopiée : bien moins cher qu'un flou à chaque image
  const lueurs = {};
  const lueur = rgb => lueurs[rgb] ||= (() => {
    const c = toile(64, 64), g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    [[0, 1], [.25, .5], [.6, .12], [1, 0]].forEach(([p, a]) => d.addColorStop(p, `rgba(${rgb},${a})`));
    g.fillStyle = d; g.fillRect(0, 0, 64, 64); return c;
  })();
  const halo = (g, rgb, x, y, rx, ry, a) => { g.globalAlpha = borne(a, 0, 1); g.drawImage(lueur(rgb), x - rx, y - ry, rx * 2, ry * 2); };
  // Passage régulier : avancement 0..1 pendant « dure » secondes toutes les « tous » secondes, sinon -1
  const passage = (t, dure, tous, retard = 0) => { const p = (t - retard) % tous; if (p < 0 || p > dure) return -1; const k = p / dure; return k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; };
  // Tube néon : stable, puis il grésille 0,4 s toutes les « tous » secondes
  const gresille = (t, tous) => { const p = t % tous - (tous - 1.4); return p < 0 || p > .42 ? .94 + .06 * Math.sin(t * 31) : [.3, 1, .15, .9, .35, 1][Math.floor(p / .07)]; };

  // Ville de nuit (bureau seulement), dessinée une fois. Basse à gauche, sous le texte ; haute à droite.
  const ville = (w, h, teintes, haut) => {
    const c = toile(w, h), g = c.getContext("2d"), fenetres = [];
    [[.72, "#1a1230", .25], [1, "#0c0817", .6]].forEach(([ech, mur, force], plan) => {
      for (let x = -20; x < w;) {
        const lw = R(38, 96) * ech, monte = borne((x / w - .3) * 2.4, .28, 1), bh = R(.45, 1) * haut * h * monte * (plan ? .72 : 1), y = h - bh;
        g.globalAlpha = 1; g.fillStyle = degrade(g, 0, y, 0, h, [0, mur], [1, "#050308"]); g.fillRect(x, y, lw, bh);
        if (Math.random() < .4) g.fillRect(x + lw * .5, y - R(10, 34), 2, 34);
        for (let fy = y + 9; fy < h - 12; fy += 11) for (let fx = x + 6; fx < x + lw - 7; fx += 9) {
          if (Math.random() > .3) continue;
          const f = { x: fx, y: fy, c: teintes[Math.floor(Math.random() * teintes.length)], a: force * R(.35, 1) * (x < w * .45 ? .5 : 1) };
          if (plan && Math.random() < .07) { f.p = R(0, 20); fenetres.push(f); continue; }   // quelques-unes s'allument et s'éteignent
          g.globalAlpha = f.a; g.fillStyle = `rgb(${f.c})`; g.fillRect(fx, fy, 4, 5);
        }
        x += lw + R(-6, 10);
      }
    });
    return (g, t) => {
      g.globalAlpha = 1; g.drawImage(c, 0, 0);
      fenetres.forEach(f => { if (Math.sin(t * .35 + f.p) > 0) { g.globalAlpha = f.a; g.fillStyle = `rgb(${f.c})`; g.fillRect(f.x, f.y, 4, 5); } });
    };
  };
  const etoiles = (w, h, n, u) => {
    const fixes = toile(w, h), g = fixes.getContext("2d"), vives = [], teintes = ["255,255,255", "201,212,255", "255,233,201"];
    for (let i = 0; i < n; i++) {
      const x = R(0, w), y = R(0, h), c = teintes[i % 3];
      if (i % 4) { g.globalAlpha = R(.2, .75); g.fillStyle = `rgb(${c})`; const r = R(.35, .85) * Math.min(u, 1.4); g.beginPath(); g.arc(x, y, r, 0, PI2); g.fill(); }
      else vives.push({ x, y, c, r: R(1.6, i % 16 ? 3 : 7) * u, v: R(.8, 2.6), p: R(0, 7) });
    }
    return (g, t, dx = 0, dy = 0) => {
      g.globalAlpha = 1; g.drawImage(fixes, dx * .4, dy * .4);
      vives.forEach(e => {
        const a = .55 + .3 * Math.sin(t * e.v + e.p) + .15 * Math.sin(t * e.v * 3.7 + e.p);   // deux rythmes : ça scintille, ça ne clignote pas
        halo(g, e.c, e.x + dx, e.y + dy, e.r, e.r, a);
        if (e.r > 4 * u) { const l = e.r * 1.5 * a; g.globalAlpha = a * .5; g.fillStyle = `rgb(${e.c})`; g.fillRect(e.x + dx - l, e.y + dy - .4, l * 2, .8); g.fillRect(e.x + dx - .4, e.y + dy - l, .8, l * 2); }
      });
    };
  };

  /* Chaque thème : (w, h, u, grand) => (g, t, dt, souris) qui dessine une image.
     u = 1 pixel de l'appli ; grand = fond du bureau ; souris = position dans la scène, ou null. */
  const THEMES = {
    // Un feu sous le panneau : flammes basses, braises qui refroidissent en montant (blanc, orange, rouge)
    braise(w, h, u, grand) {
      const chaud = ["255,236,180", "255,170,50", "255,110,35", "215,45,20"], H = grand ? 150 : 34 * u;
      const force = x => grand ? borne((x / w - .12) * 1.6, .25, 1) : 1;
      const nee = (b, y) => Object.assign(b, { x: R(0, w), y, y0: R(h * .35, h * (grand ? 1 : 1.3)), v: R(16, 46) * u, s: R(.7, 1.9) * u, p: R(0, 9), vx: 0 });
      const braises = Array.from({ length: grand ? 80 : 20 }, () => nee({}, R(0, h)));
      const flammes = Array.from({ length: grand ? 110 : 34 }, () => ({ x: R(0, w), d: R(.7, 1.6), p: R(0, 2), r: R(.6, 1.2) }));
      return (g, t, dt, s) => {
        const souffle = .8 + .1 * Math.sin(t * 2.3) + .06 * Math.sin(t * 7.1) + .04 * Math.sin(t * 17);
        g.globalAlpha = souffle; g.fillStyle = degrade(g, 0, h * .3, 0, h, [0, "#ff6a1a00"], [1, grand ? "#ff6a1a4d" : "#ff6a1a40"]); g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "lighter";
        flammes.forEach(f => {
          const k = (t / f.d + f.p) % 1, foyer = .55 + .45 * Math.sin(f.x / (70 * u) + t * .8), r = (grand ? 46 : 15 * u) * f.r * (1 - k * .75);
          halo(g, chaud[k < .12 ? 0 : k < .38 ? 1 : k < .68 ? 2 : 3], f.x + Math.sin(t * 3 + f.p * 9 + k * 4) * 9 * u * k, h + r * .35 - k * H * (.5 + foyer * .6), r * .5, r * 1.3, Math.sin(Math.PI * k) * (grand ? .46 : .24) * foyer * force(f.x) * (grand ? 1 : .75));
        });
        braises.forEach(b => {
          b.vx += (Math.sin(t * 1.3 + b.p) + Math.sin(b.y * .02 / u + t * .9 + b.p * 2)) * 26 * u * dt;   // remous de l'air chaud
          if (s) { const dx = b.x - s.x, dy = b.y - s.y, d2 = dx * dx + dy * dy; if (d2 < 12000) { b.vx += dx * 6 * dt; b.y += dy * .9 * dt; } }
          b.vx *= 1 - 1.4 * dt; b.x += b.vx * dt; b.y -= b.v * dt;
          const k = borne((h - b.y) / b.y0, 0, 1);                     // 0 : sort du feu, 1 : éteinte
          if (k >= 1) return nee(b, h + 4);
          const a = (1 - k) ** .8 * (.65 + .35 * Math.sin(t * 11 + b.p * 5)) * force(b.x), c = chaud[Math.floor(k * 3.99)];
          halo(g, chaud[Math.min(3, Math.floor(k * 3) + 1)], b.x, b.y, b.s * 5, b.s * 5, a * .55);
          g.globalAlpha = borne(a, 0, 1); g.strokeStyle = `rgb(${c})`; g.lineWidth = b.s; g.lineCap = "round";
          g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .05, b.y + b.v * .07); g.stroke();
        });
      };
    },

    // Panneau : tube néon rose qui grésille, faisceau jaune. Bureau : la ville, ses fenêtres, ses véhicules volants
    cyberpunk(w, h, u, grand) {
      const faisceau = (g, y, hb, fort) => { g.globalAlpha = 1; g.fillStyle = degrade(g, 0, y - hb, 0, y, [0, "#fcee0a00"], [.9, fort ? "#fcee0a30" : "#fcee0a14"], [1, fort ? "#fcee0aa0" : "#fcee0a55"]); g.fillRect(0, y - hb, w, hb); };
      if (!grand) return (g, t) => {
        g.globalAlpha = 1; g.fillStyle = degrade(g, 0, h * .3, 0, h, [0, "#ff2e8800"], [1, "#ff2e8833"]); g.fillRect(0, 0, w, h);
        const k = passage(t, 1.6, 4.5, .6); if (k >= 0) faisceau(g, k * (h + 26 * u), 26 * u, true);
        g.globalAlpha = gresille(t, 7); g.shadowColor = "#ff2e88"; g.shadowBlur = 16 * u; g.strokeStyle = "#ff4f9c"; g.lineWidth = 1.6 * u;
        for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, 8 * u) : g.rect(0, 0, w, h); g.stroke(); }
        g.shadowBlur = 0;
      };
      const fond = ville(w, h, ["255,46,136", "252,238,10", "120,210,255", "255,214,170"], .74);
      const vols = Array.from({ length: 9 }, (_, i) => ({ x: R(0, w), y: h * R(.12, .5), v: R(50, 130) * (i % 2 ? 1 : -1), c: i % 2 ? "255,70,120" : "190,235,255", r: R(2.5, 5) }));
      return (g, t, dt) => {
        halo(g, "255,46,136", w * .72, h * .95, w * .5, h * .6, .34 + .05 * Math.sin(t * 1.7));
        fond(g, t);
        g.globalCompositeOperation = "lighter";
        vols.forEach(o => {
          o.x += o.v * dt; if (o.x < -140) o.x = w + 120; if (o.x > w + 140) o.x = -120;
          const y = o.y + Math.sin(t * .6 + o.r) * 5, l = -Math.sign(o.v) * 74;
          g.globalAlpha = .55; g.fillStyle = degrade(g, o.x, 0, o.x + l, 0, [0, `rgba(${o.c},.8)`], [1, `rgba(${o.c},0)`]); g.fillRect(Math.min(o.x, o.x + l), y - .8, 74, 1.6);
          halo(g, o.c, o.x, y, o.r * 3, o.r * 3, .95);
        });
        const k = passage(t, 2.6, 9, 2); if (k >= 0) faisceau(g, k * (h + 60), 60, false);
      };
    },

    // Averse sur trois profondeurs, chaque goutte du premier plan éclate au sol ; enseigne 夜市 et son reflet
    neotokyo(w, h, u, grand) {
      const sol = grand ? 72 : 20 * u, fond = grand && ville(w, h - sol, ["63,224,208", "255,79,160", "255,220,170"], .62);
      const ronds = [], tombe = (d, y) => Object.assign(d, { x: R(0, w + h * .25), y, fin: h - (d.z === 2 ? R(2 * u, sol) : sol * .6) });
      const gouttes = Array.from({ length: grand ? 190 : 46 }, (_, i) => { const z = i % 5 ? (i % 2) : 2; return tombe({ z, l: [7, 12, 20][z] * u * (grand ? 1.3 : 1), v: [260, 400, 620][z] * u * R(.9, 1.1), a: [.16, .28, .5][z] }, R(-h, h)); });
      const taille = grand ? 46 : 22 * u, ex = grand ? w * .535 : w - taille * 2.3, ey = grand ? h * .1 : h - taille * 1.35;
      const enseigne = (g, a) => {
        g.font = `700 ${taille}px "Yu Gothic UI",Meiryo,"Hiragino Sans","Noto Sans CJK JP",sans-serif`; g.textBaseline = "top"; g.fillStyle = "#ff8fc4"; g.shadowColor = "#ff2f90"; g.shadowBlur = 18;
        g.globalAlpha = a; if (grand) { g.fillText("夜", ex, ey); g.fillText("市", ex, ey + taille * 1.15); } else g.fillText("夜市", ex, ey);
        g.shadowBlur = 0;
      };
      return (g, t, dt) => {
        const allume = gresille(t, 6);
        if (fond) {
          halo(g, "63,224,208", w * .7, h - sol, w * .5, h * .5, .28); fond(g, t);
          g.globalAlpha = 1; g.fillStyle = degrade(g, 0, h - sol, 0, h, [0, "#0d2a33"], [1, "#071018"]); g.fillRect(0, h - sol, w, sol);
          // trottoir mouillé : les lumières s'y étirent et tremblent
          [["255,79,160", .55, allume], ["63,224,208", .7, 1], ["255,220,170", .83, .7], ["63,224,208", .3, .5]].forEach(([c, x, a], i) => halo(g, c, w * x + Math.sin(t * 1.4 + i) * 5, h - sol * .55, 46 + 10 * Math.sin(t * 2.1 + i), sol * .75, .36 * a));
          g.globalAlpha = .9 * allume; g.strokeStyle = "#ff4fa0"; g.lineWidth = 2; g.strokeRect(ex - 9, ey - 9, taille + 18, taille * 2.15 + 18);
          g.globalAlpha = .7; g.fillStyle = "#1a1230"; g.fillRect(ex + 4, 0, 2, ey - 10); g.fillRect(ex + taille - 6, 0, 2, ey - 10);   // elle pend à deux câbles
        } else { g.globalAlpha = 1; g.fillStyle = degrade(g, 0, h * .35, 0, h, [0, "#3fe0d000"], [1, "#3fe0d033"]); g.fillRect(0, 0, w, h); }
        enseigne(g, allume * (grand ? .9 : .42));
        for (let z = 0; z < 3; z++) {                                  // un seul tracé par profondeur
          g.globalAlpha = [.16, .28, .5][z]; g.strokeStyle = "#c8f0ff"; g.lineWidth = [.6, .9, 1.3][z] * Math.min(u, 1.4); g.beginPath();
          gouttes.forEach(d => {
            if (d.z !== z) return;
            d.y += d.v * dt; d.x -= d.v * .2 * dt;
            if (d.y > d.fin) { if (z === 2 && ronds.length < 50) ronds.push({ x: d.x, y: d.fin, n: t }); return tombe(d, -R(10, h * .5)); }
            g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * .2, d.y - d.l);
          });
          g.stroke();
        }
        g.strokeStyle = "#c8f0ff"; g.fillStyle = "#e4f8ff"; g.lineWidth = Math.min(u, 1.4) * .8;
        for (let i = ronds.length; i--;) {
          const r = ronds[i], k = (t - r.n) / .55; if (k >= 1 || k < 0) { ronds.splice(i, 1); continue; }
          g.globalAlpha = (1 - k) * .6; g.beginPath(); g.ellipse(r.x, r.y, 11 * u * Math.sqrt(k) + .1, 3 * u * Math.sqrt(k) + .1, 0, 0, PI2); g.stroke();
          if (k < .45) for (const c of [-1, 1]) g.fillRect(r.x + c * k * 12 * u, r.y - Math.sin(k / .45 * Math.PI) * 6 * u, 1.1 * u, 1.1 * u);   // éclaboussure
        }
      };
    },

    // Nébuleuses, étoiles qui scintillent à leur rythme, étoiles filantes au hasard ; le ciel suit un peu la souris
    cosmos(w, h, u, grand) {
      const loin = etoiles(w, h, grand ? 420 : 110, grand ? 1 : u * .8), pres = etoiles(w, h, grand ? 60 : 16, grand ? 1.5 : u);
      const nuees = [["106,75,224", .78, .3, .42, .55, .5], ["46,139,216", .95, .75, .4, .5, .38], ["214,90,190", .58, .62, .26, .34, .24], ["106,75,224", .1, .05, .35, .4, .2]];
      let filante = null, prochaine = 1.5, px = 0, py = 0;
      return (g, t, dt, s) => {
        px += ((s ? (s.x / w - .5) * -26 : 0) - px) * Math.min(1, dt * 3); py += ((s ? (s.y / h - .5) * -16 : 0) - py) * Math.min(1, dt * 3);
        g.globalCompositeOperation = "lighter";
        nuees.forEach(([c, x, y, rx, ry, a], i) => halo(g, c, w * x + Math.sin(t * .11 + i * 2) * w * .04 + px * .3, h * y + Math.cos(t * .09 + i) * h * .05, w * rx, h * ry, a * (.85 + .15 * Math.sin(t * .4 + i))));
        loin(g, t, px * .35, py * .35); pres(g, t, px, py);
        if (!filante && t > prochaine) filante = { n: t, x: R(.25, 1.05) * w, y: R(-.05, .35) * h, l: R(90, 190) * u * (grand ? 1 : .6), v: R(420, 680) * u, an: R(2.5, 2.8), d: R(.6, 1) };
        if (filante) {
          const f = filante, k = (t - f.n) / f.d;
          if (k >= 1) { filante = null; prochaine = t + R(2, 6); } else {
            const c = Math.cos(f.an), m = Math.sin(f.an), x = f.x + c * f.v * (t - f.n), y = f.y + m * f.v * (t - f.n), a = Math.sin(Math.PI * k);
            g.globalAlpha = a; g.strokeStyle = degrade(g, x, y, x - c * f.l, y - m * f.l, [0, "#ffffff"], [.2, "#c9d4ffb0"], [1, "#c9d4ff00"]); g.lineWidth = 1.7 * Math.min(u, 1.5); g.lineCap = "round";
            g.beginPath(); g.moveTo(x, y); g.lineTo(x - c * f.l, y - m * f.l); g.stroke(); halo(g, "255,255,255", x, y, 7 * u, 7 * u, a);
          }
        }
      };
    },

    // Rideaux de lumière : des centaines de rayons verticaux, verts en bas et violets en haut, qui ondulent sur leur pli
    aurore(w, h, u, grand) {
      const ciel = etoiles(w, h, grand ? 220 : 50, grand ? 1 : u * .7), E = 4, petit = toile(w / E, h / E), p = petit.getContext("2d");   // dessiné petit puis agrandi : doux et léger
      const rayon = (b, m) => { const c = toile(1, 128), g = c.getContext("2d"); g.fillStyle = degrade(g, 0, 0, 0, 128, [0, `rgba(${m},0)`], [.45, `rgba(${m},.38)`], [.84, `rgba(${b},.9)`], [.93, `rgba(${b},.6)`], [1, `rgba(${b},0)`]); g.fillRect(0, 0, 1, 128); return c; };
      const rideaux = [{ r: rayon("92,242,168", "70,150,210"), y: .5, H: .5, a: .5, v: .16, f: 1 }, { r: rayon("80,235,190", "154,123,255"), y: .68, H: .72, a: .62, v: -.11, f: .7 }, { r: rayon("154,123,255", "214,90,190"), y: .42, H: .46, a: .32, v: .08, f: 1.5 }];
      let crete = null;
      if (grand) {                                                     // deux chaînes de sapins et de crêtes, presque noires
        crete = toile(w, h); const g = crete.getContext("2d");
        [["#082023", .2, 150, 5], ["#030b0b", .07, 90, 16]].forEach(([c, k, pas, arbre], n) => {
          g.fillStyle = c; g.beginPath(); g.moveTo(0, h);
          const sommets = Array.from({ length: Math.ceil(w / pas) + 2 }, (_, i) => i % 2 ? R(.75, 1.15) : R(.25, .6));
          for (let x = 0; x <= w + 4; x += 4) {
            const i = Math.floor(x / pas), f = x / pas - i, y = h - h * k * (sommets[i] * (1 - f) + sommets[i + 1] * f) - R(0, n ? 1 : 3);
            if (n) g.lineTo(x - 2, y);
            g.lineTo(x, y - (n ? R(.5, 1) * arbre : 0));
          }
          g.lineTo(w, h); g.fill();
        });
      }
      return (g, t) => {
        ciel(g, t);
        const W = petit.width, H = petit.height; p.clearRect(0, 0, W, H); p.globalCompositeOperation = "lighter";
        rideaux.forEach((r, n) => {
          for (let x = -12; x < W + 12; x += 2) {
            const q = x / W * 6.3 * r.f * (grand ? 1.3 : 1), pli = Math.sin(q + t * r.v * 3 + n) * .6 + Math.sin(q * 2.3 - t * r.v * 4.1) * .28 + Math.sin(q * 5.1 + t * .5) * .12;
            const a = (.5 + .5 * Math.sin(q * 1.4 - t * r.v * 5 + n * 2)) * (.62 + .38 * Math.sin(q * 11 + t * 1.7 + pli * 4)) * (.8 + .2 * Math.sin(q * 29 - t * 2.3));
            const haut = H * r.H * (.72 + .28 * Math.sin(q * 3 + t * .9 + n));
            p.globalAlpha = borne(a * r.a * (grand ? borne(.35 + x / W * 1.1, .35, 1) : .55), 0, 1);
            p.drawImage(r.r, x + pli * W * .035, H * (r.y + pli * .11) - haut, 2.6, haut);
          }
        });
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 1; g.imageSmoothingQuality = "high"; g.drawImage(petit, 0, 0, w, h);
        g.globalCompositeOperation = "source-over"; if (crete) g.drawImage(crete, 0, 0);
      };
    },

    // Bulles de savon irisées qui tanguent et éclatent en étincelles ; reflet qui traverse la vitre (panneau)
    girly(w, h, u, grand) {
      const nee = (b, y) => Object.assign(b, { x: R(0, w), y, r: grand ? R(6, 34) ** 1 * (Math.random() < .5 ? .5 : 1) : R(2.5, 7.5) * u, p: R(0, 9), v: 0, fin: R(-.1, .55) * h });
      const bulles = Array.from({ length: grand ? 34 : 13 }, () => { const b = nee({}, R(0, h)); b.fin = Math.min(b.fin, b.y - 20); return b; }), eclats = [];
      const savon = (() => {                                           // une bulle modèle : film transparent, bord irisé, deux reflets
        const c = toile(128, 128), g = c.getContext("2d"), d = g.createRadialGradient(64, 64, 30, 64, 64, 62);
        [[0, "#ffffff06"], [.72, "#ffc2e022"], [.9, "#e0c8ff70"], [.97, "#ffffffc0"], [1, "#ffffff00"]].forEach(a => d.addColorStop(...a));
        g.fillStyle = d; g.beginPath(); g.arc(64, 64, 62, 0, PI2); g.fill();
        g.lineCap = "round"; g.lineWidth = 7;
        [["#8ae6ffb0", 3.5, 4.3], ["#ffe08a90", 4.3, 4.9], ["#ff8fc7c0", .4, 1.4], ["#b57bffa0", 1.4, 2.1]].forEach(([k, a, b]) => { g.strokeStyle = k; g.beginPath(); g.arc(64, 64, 55, a, b); g.stroke(); });
        g.fillStyle = "#ffffffd9"; g.beginPath(); g.ellipse(42, 36, 11, 6, -.75, 0, PI2); g.fill(); g.fillStyle = "#ffffff80"; g.beginPath(); g.arc(86, 92, 4, 0, PI2); g.fill();
        return c;
      })();
      const etincelle = (g, x, y, r, a) => { g.globalAlpha = borne(a, 0, 1); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
      const fixes = Array.from({ length: grand ? 26 : 8 }, () => ({ x: R(0, w), y: R(0, h), r: R(2, 5) * u, p: R(0, 9), v: R(.7, 1.6) }));
      return (g, t, dt, s) => {
        halo(g, "255,154,200", w * (grand ? .6 : .12), h * (grand ? .2 : 0), w * .45, h * .8, .26 + .05 * Math.sin(t * .7)); halo(g, "181,123,255", w * .92, h, w * .45, h * .9, .3 + .05 * Math.sin(t * .9 + 2));
        fixes.forEach(e => { const k = Math.sin(t * e.v + e.p); if (k > 0) etincelle(g, e.x, e.y, e.r * k, k * .8); });
        bulles.forEach(b => {
          b.v += ((grand ? 34 : 13 * u) * (1.3 - b.r / (grand ? 60 : 14 * u)) - b.v) * dt; b.y -= b.v * dt; b.x += Math.sin(t * 1.1 + b.p) * 9 * u * dt;
          if (b.y < b.fin || s && Math.hypot(b.x - s.x, b.y - s.y) < b.r + 4) {                      // elle éclate, aussi quand la souris la touche
            for (let i = 0; i < 7; i++) eclats.push({ x: b.x, y: b.y, a: i / 7 * PI2 + R(-.3, .3), r: b.r, n: t });
            return nee(b, h + 40);
          }
          const o = Math.sin(t * 2.6 + b.p) * .05; g.globalAlpha = grand ? .85 : .7; g.drawImage(savon, b.x - b.r * (1 + o), b.y - b.r * (1 - o), b.r * 2 * (1 + o), b.r * 2 * (1 - o));   // elle se déforme un peu
        });
        for (let i = eclats.length; i--;) { const e = eclats[i], k = (t - e.n) / .6; if (k >= 1 || k < 0) { eclats.splice(i, 1); continue; } const d = e.r * (1 + Math.sqrt(k) * 1.1); etincelle(g, e.x + Math.cos(e.a) * d, e.y + Math.sin(e.a) * d + k * k * 12 * u, (1 - k) * 4 * u, 1 - k); }
        const k = grand ? -1 : passage(t, 2.2, 9, 1); if (k >= 0) { const x = k * (w + 260 * u) - 130 * u; g.globalAlpha = 1; g.fillStyle = degrade(g, x, 0, x + 90 * u, 30 * u, [0, "#ffffff00"], [.5, "#ffffff2e"], [1, "#ffffff00"]); g.fillRect(0, 0, w, h); }
      };
    }
  };

  /* ---------- Scènes ---------- */
  const scenes = [];
  let raf = 0, avant = 0, t = 20, souris = null;                       // t part de 20 s : tout est déjà en place à l'ouverture
  const arret = () => reduit.matches || doc.classList.contains("anim-off");
  const dessine = (s, dt) => {
    const g = s.g, r = s.grand && souris && s.hote.getBoundingClientRect();
    g.setTransform(s.ech, 0, 0, s.ech, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, s.w, s.h);
    s.effet(g, t, dt, r ? { x: souris.x - r.left, y: souris.y - r.top } : null);
  };
  const prepare = s => {
    const w = s.hote.clientWidth, h = s.hote.clientHeight, id = s.hote.closest("[data-t]")?.dataset.t || "braise";
    if (!w || !h || !THEMES[id]) { s.effet = null; s.cv.hidden = true; return; }   // Gaming : les autres thèmes restent en CSS
    if (s.effet && s.id === id && s.w === w && s.h === h) return;
    s.ech = s.grand ? 1 : Math.min(devicePixelRatio || 1, 2);          // le fond est flou par nature : inutile de le dessiner en double
    Object.assign(s, { id, w, h }); s.cv.hidden = false; s.cv.width = w * s.ech; s.cv.height = h * s.ech;
    s.effet = THEMES[id](w, h, s.grand ? 1.5 : w / 380, s.grand);
    dessine(s, .016);
  };
  const active = s => s.effet && s.vue && !s.hote.closest(".enjeu");
  const boucle = n => {
    raf = 0;
    const dt = Math.min(.05, (n - avant) / 1000); avant = n;
    if (arret() || document.hidden) return;
    const a = scenes.filter(active); if (!a.length) return;
    t += dt; a.forEach(s => dessine(s, dt));
    raf = requestAnimationFrame(boucle);
  };
  const relance = () => { if (!raf) { avant = performance.now(); raf = requestAnimationFrame(boucle); } };
  const vue = new IntersectionObserver(es => { es.forEach(e => { scenes.find(s => s.hote === e.target).vue = e.isIntersecting; }); relance(); });
  const taille = new ResizeObserver(es => { es.forEach(e => prepare(scenes.find(s => s.hote === e.target))); relance(); });
  const maj = () => {
    document.querySelectorAll(".vg-fx:empty,.decor:empty").forEach(hote => {
      const cv = document.createElement("canvas"), g = cv.getContext("2d"); if (!g) return;
      hote.append(cv);
      scenes.push({ hote, cv, g, grand: hote.classList.contains("decor"), vue: false }); vue.observe(hote); taille.observe(hote);
    });
    scenes.forEach(prepare); relance();
  };
  new MutationObserver(relance).observe(doc, { attributeFilter: ["class"] });
  const bureau = document.querySelector(".bureau");
  if (bureau) {
    new MutationObserver(relance).observe(bureau, { attributeFilter: ["class"] });
    bureau.addEventListener("pointermove", e => { souris = { x: e.clientX, y: e.clientY }; });
    bureau.addEventListener("pointerleave", () => { souris = null; });
  }
  document.addEventListener("visibilitychange", relance);
  return { maj };
})();
