// Av0X Studio : intro d'ouverture de l'accueil (laser). Dessin image par image, décor dans intro.css.
// Chargé dans <head> sans defer : pose .splash-on avant le premier affichage (pas de flash de la page).
// Pas d'intro sans JS, avec « réduire les animations », ou si les animations sont en pause (bouton de Core).
// Une fois par onglet. Pour la revoir : ajouter #intro à l'adresse. Clic, touche ou tap : on passe.
// Contrat avec hub.css : tant que .splash-on est posée, la page attend ; --base (délai des animations de la page) est fixé ici
// pour que le héros arrive pile à la sortie, et reste figé après le retrait de la classe (sinon les animations sauteraient).
(() => {
  const SORTIE_MS = 3850;    // début du fondu de sortie ; +350 ms = 4,2 s
  const ATTENTE_MAX = 800;   // si les images tardent, on démarre quand même
  const doc = document.documentElement;
  const lire = (s, k) => { try { return s.getItem(k); } catch { return null; } };
  const forcer = location.hash === "#intro";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!forcer && (lire(localStorage, "av0x-anim") === "off" || lire(sessionStorage, "av0x-intro"))) return;
  try { sessionStorage.setItem("av0x-intro", "1"); } catch {}

  doc.classList.add("splash-on");
  doc.style.setProperty("--base", "8s");   // provisoire : fin() le remplace par l'heure réelle de sortie
  let t, raf, fini = false;
  const fin = () => {
    if (fini) return;
    fini = true; clearTimeout(t);
    doc.style.setProperty("--base", (performance.now() / 1000 + .1).toFixed(2) + "s");   // la page arrive pendant le fondu
    doc.classList.add("sortie");
    setTimeout(() => { cancelAnimationFrame(raf); doc.classList.remove("splash-on", "sortie"); }, 380);
  };
  addEventListener("keydown", fin, { once: true });
  addEventListener("pointerdown", fin, { once: true });
  t = setTimeout(fin, SORTIE_MS + ATTENTE_MAX + 500);   // filet de sécurité : la page ne reste jamais bloquée

  document.addEventListener("DOMContentLoaded", () => {
    const splash = document.querySelector(".splash");
    if (!splash) return fin();
    const cv = splash.querySelector(".sp-fx"), ctx = cv.getContext("2d");
    const scene = splash.querySelector(".sp-scene"), x = scene.querySelector("img"), halo = scene.querySelector(".sp-halo");
    const logo = splash.querySelector(".sp-logo"), logoImg = logo.querySelector("img");
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const seg = (s, a, b) => clamp((s - a) / (b - a));
    const inOut = q => q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);
    const inOut3 = q => q < .5 ? 4 * q ** 3 : 1 - (-2 * q + 2) ** 3 / 2;
    const easeOut = q => 1 - (1 - q) ** 3;

    // Points du contour, régulièrement espacés (le SVG potrace est à l'envers : y -> 520 - y)
    const chemin = document.createElementNS("http://www.w3.org/2000/svg", "path");
    chemin.setAttribute("d", CONTOUR);
    const N = 700, total = chemin.getTotalLength(), pts = [];
    for (let i = 0; i <= N; i++) { const p = chemin.getPointAtLength(total * i / N); pts.push([p.x, 520 - p.y]); }

    let dpr = 1, k = 1, ox = 0, oy = 0, W = 0, H = 0, dx = 0, dy = 0, reduc = 1;
    const mesurer = () => {
      dpr = Math.min(2, devicePixelRatio || 1);   // plafonné à 2 : coût canvas maîtrisé sur téléphone
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
      const w = scene.offsetWidth, h = scene.offsetHeight;
      k = w / 418; ox = (W - w) / 2; oy = (H - h) / 2;
      // Place du X dans logo-studio-blanc.webp (640 px de large) : pointes haut-droite et bas-gauche alignées (mesuré), échelle .485
      const f = logo.offsetWidth / 640, lx = (W - logo.offsetWidth) / 2, ly = (H - logo.offsetHeight) / 2;
      dx = lx + 250 * f - W / 2; dy = ly + 177.2 * f - H / 2;
      reduc = 202.7 * f / w;
    };
    mesurer(); addEventListener("resize", mesurer);

    const etincelles = [], COULEURS = ["#ffd9b8", "#ffb224", "#ff8a4d", "#e15501"];
    const jaillir = (px, py, ang, vit) => etincelles.length < 220 && etincelles.push({
      x: px, y: py, vx: Math.cos(ang) * vit, vy: Math.sin(ang) * vit, vie: .3 + Math.random() * .45, t: 0,
      c: COULEURS[Math.random() * 4 | 0] });
    const trace = (n, largeur, couleur, alpha) => {   // contour de 0 à n, coordonnées de l'image
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.lineWidth = largeur / k; ctx.strokeStyle = couleur; ctx.globalAlpha = alpha; ctx.stroke();
    };

    let prev = 0, gerbe = false, vide = false;
    const frame = s => {
      const dt = clamp(s - prev, 0, .05); prev = s;
      // --- Laser, remplissage (jusqu'à 2,4 s ; ensuite le canvas est vide et on n'y touche plus) ---
      // Après 2,5 s : un dernier effacement, sinon les étincelles encore en vol restent figées sur le canvas
      if (s >= 2.5 && !vide) { vide = true; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); }
      if (s < 2.5) {
        const p = inOut(seg(s, .25, 1.65)), n = Math.floor(p * N);
        const eteint = 1 - easeOut(seg(s, 1.95, 2.35)), tete = pts[n], allume = seg(s, .05, .25);
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
        ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = ctx.lineCap = "round";
        const faisceau = allume * (1 - seg(s, 1.65, 1.95));   // faisceau venu de l'angle haut-gauche de l'écran
        if (faisceau > 0) {
          const ex = (-.05 * W - ox) / k, ey = (-.08 * H - oy) / k;
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(tete[0], tete[1]);
          ctx.lineWidth = 9 / k; ctx.strokeStyle = "#e15501"; ctx.globalAlpha = .08 * faisceau; ctx.stroke();
          ctx.lineWidth = 1.6 / k; ctx.strokeStyle = "#ffd9b8"; ctx.globalAlpha = .55 * faisceau; ctx.stroke();
        }
        if (n > 0 && eteint > 0) {   // trois passes (lueur large, cœur orange, fil clair) ; le bout est chauffé à blanc
          trace(n, 12, "#e15501", .10 * eteint); trace(n, 5, "#ff8a4d", .28 * eteint); trace(n, 1.6, "#ffb224", .95 * eteint);
          const d = Math.max(0, n - 24);
          ctx.beginPath(); ctx.moveTo(pts[d][0], pts[d][1]);
          for (let i = d + 1; i <= n; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          ctx.lineWidth = 2.4 / k; ctx.strokeStyle = "#fff4e6"; ctx.globalAlpha = eteint; ctx.stroke();
        }
        if (s > .05 && s < 1.7) {   // point de contact : halo + étincelles projetées vers l'arrière du trait
          const r = 30 / k, g = ctx.createRadialGradient(tete[0], tete[1], 0, tete[0], tete[1], r);
          g.addColorStop(0, "#fff"); g.addColorStop(.2, "#ffd9b8cc"); g.addColorStop(1, "#e1550100");
          ctx.globalAlpha = allume; ctx.fillStyle = g; ctx.fillRect(tete[0] - r, tete[1] - r, 2 * r, 2 * r);
          const av = pts[Math.max(0, n - 6)], dir = Math.atan2(av[1] - tete[1], av[0] - tete[0]);
          for (let i = 0; i < 3; i++) jaillir(tete[0] * k, tete[1] * k, dir + (Math.random() - .5) * 2.4, 60 + Math.random() * 220);
        }
        if (s > 1.9 && !gerbe) {   // gerbe : la peinture est pleine, ça éclate depuis le contour
          gerbe = true;
          for (let i = 0; i < 46; i++) {
            const q = pts[Math.random() * N | 0];
            jaillir(q[0] * k, q[1] * k, Math.atan2(q[1] - 260, q[0] - 209) + (Math.random() - .5), 80 + Math.random() * 260);
          }
        }
        for (let i = etincelles.length - 1; i >= 0; i--) {   // positions en pixels de l'image, gravité légère
          const e = etincelles[i]; e.t += dt;
          if (e.t > e.vie) { etincelles[i] = etincelles[etincelles.length - 1]; etincelles.pop(); continue; }
          e.vy += 380 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
          ctx.globalAlpha = 1 - e.t / e.vie; ctx.strokeStyle = e.c; ctx.lineWidth = 1.8 / k;
          ctx.beginPath(); ctx.moveTo(e.x / k, e.y / k); ctx.lineTo((e.x - e.vx * .03) / k, (e.y - e.vy * .03) / k); ctx.stroke();
        }
        const f = inOut(seg(s, 1.25, 2.05));   // le niveau de peinture monte dans le contour
        x.style.setProperty("clip-path", f >= 1 ? "none" : `inset(${(1 - f) * 100}% 0 0 0)`);
        halo.style.opacity = (seg(s, 1.5, 1.95) * (1 - seg(s, 2.0, 2.45))).toFixed(3);
      }
      // --- Le X rétrécit et se pose sur le X du logo, `Av` et `STUDIO` se dévoilent de part et d'autre ---
      if (s > 2.2) {
        const m = inOut3(seg(s, 2.25, 2.95));
        scene.style.transform = `translate(${dx * m}px,${dy * m}px) scale(${1 + (reduc - 1) * m})`;
        const e = easeOut(seg(s, 2.7, 3.35));
        logoImg.style.opacity = e > 0 ? 1 : 0;
        logoImg.style.setProperty("clip-path", e >= 1 ? "none" : `inset(0 ${61 * (1 - e)}% 0 ${39 * (1 - e)}%)`);
        x.style.opacity = (1 - seg(s, 3.0, 3.3)).toFixed(3);   // fondu enchaîné : le X orange cède la place au X blanc du logo
      }
    };

    const prete = Promise.all([...splash.querySelectorAll("img")].map(i => i.decode().catch(() => {})));
    Promise.race([prete, new Promise(r => setTimeout(r, ATTENTE_MAX))]).then(() => {
      if (fini) return;
      clearTimeout(t); t = setTimeout(fin, SORTIE_MS + 500);
      const t0 = performance.now();
      const boucle = now => {
        try { frame(Math.max(0, (now - t0) / 1000)); } catch (e) { console.error(e); return fin(); }   // une erreur ne bloque jamais la page
        if (now - t0 >= SORTIE_MS) fin();
        raf = requestAnimationFrame(boucle);
      };
      raf = requestAnimationFrame(boucle);
    });
  });

  // Tracé du contour du X (potrace sur l'alpha de images/intro/x.webp ; copie de _notes-site/intro-protos-2026-12-16/prototypes/x-contour.svg, y inversé)
  var CONTOUR = "M392 504 c-2 -3 -7 -8 -11 -12 -3 -5 -9 -11 -12 -15 -8 -8 -22 -25 -30 -34 -11 -14 -16 -17 -16 -12 0 3 -2 2 -7 -5 -11 -12 -23 -26 -24 -26 -1 0 -2 -1 -2 -3 -3 -7 -16 -19 -19 -17 0 1 1 3 2 5 3 6 1 5 -7 -4 -13 -14 -35 -43 -39 -49 -2 -5 -7 -11 -9 -11 -1 0 -9 10 -13 17 -2 4 -5 8 -7 10 -2 3 -6 8 -9 12 -7 9 -9 12 -11 12 -1 0 -1 -2 5 -11 8 -13 4 -11 -8 5 -16 20 -20 26 -16 27 2 1 3 4 1 6 -1 1 -2 1 -4 -1 -1 -1 -1 -1 -4 2 -11 13 -14 8 -3 -6 11 -15 16 -22 13 -22 -2 0 -8 7 -11 11 -4 8 -14 17 -12 11 0 -1 2 -5 4 -9 3 -7 3 -7 -1 -4 -2 2 -3 2 -4 1 0 -1 -3 -1 -5 0 -2 2 -7 0 -7 -3 0 -2 -1 -3 -1 -3 -2 -1 1 -8 4 -12 2 -2 4 -4 5 -6 2 -4 12 -18 17 -25 3 -4 8 -12 8 -14 0 0 -1 0 -2 1 -3 1 1 -8 8 -16 9 -11 16 -26 10 -20 -3 3 -5 0 -4 -7 0 -8 -2 -13 -7 -11 -4 1 -23 1 -23 0 0 -1 4 -3 8 -4 8 -3 10 -5 6 -5 -7 0 -7 -6 0 -7 4 -1 5 -2 4 -4 0 -1 -1 -2 -2 -1 -1 0 -2 0 -2 -1 0 -1 1 -2 2 -2 3 0 1 -6 -5 -13 -4 -3 -7 -7 -7 -9 -2 -4 -12 -14 -13 -12 -4 4 -11 0 -8 -5 3 -4 -4 -17 -9 -17 -2 0 -2 -1 -3 -3 0 -2 -1 -3 -2 -3 -3 0 -5 -3 -5 -7 1 -3 1 -5 -1 -7 -1 -2 -3 -5 -4 -7 -2 -2 -5 -7 -8 -10 -6 -6 -8 -10 -6 -11 3 -2 -2 -12 -8 -15 -2 0 -3 -2 -3 -3 0 -1 -2 -4 -4 -7 -3 -3 -5 -5 -5 -6 0 -1 -1 -3 -3 -4 -4 -4 -10 -16 -8 -17 2 -1 -3 -9 -8 -15 -2 -3 -5 -6 -6 -8 -1 -3 -5 -9 -10 -15 -8 -12 -19 -29 -18 -30 1 0 17 17 25 28 2 3 7 9 9 12 3 3 7 8 9 11 2 4 5 6 6 6 2 0 8 6 14 15 4 6 5 8 10 10 3 1 7 4 10 7 3 4 5 6 7 6 1 0 5 3 11 10 10 11 12 13 7 6 -3 -4 -4 -6 -2 -7 1 -1 19 16 22 21 1 3 3 4 3 2 0 -1 -3 -6 -4 -7 -2 -1 -2 -2 -1 -4 0 -3 0 -3 -2 -3 -2 0 -2 -1 -1 -3 1 -1 1 -1 4 1 2 3 3 3 6 3 3 -1 5 1 3 5 0 1 1 3 2 5 1 1 2 3 2 3 0 1 4 6 10 12 5 6 11 14 13 17 3 2 6 6 7 8 2 2 3 3 4 3 2 -1 2 0 1 2 0 3 3 9 13 22 2 3 7 9 10 14 7 10 8 10 14 2 5 -8 5 -8 1 -11 -4 -2 -6 -7 -2 -7 3 0 8 2 8 4 0 1 4 -3 18 -22 3 -5 13 -18 19 -26 2 -3 4 -5 5 -5 1 0 1 1 0 3 -1 1 -10 18 -10 18 1 0 3 -3 6 -6 7 -10 23 -25 24 -24 2 0 16 -13 16 -15 0 -1 13 -17 23 -27 4 -4 15 -19 26 -32 17 -24 25 -33 26 -33 1 2 -3 10 -10 20 -4 6 -11 15 -14 21 -3 6 -10 15 -13 20 -13 18 -15 21 -10 22 2 0 4 -1 10 -10 16 -23 25 -26 9 -3 -3 6 -8 12 -9 14 -2 2 -3 4 -3 5 0 4 -2 9 -5 10 -4 3 -15 16 -19 24 -2 3 -5 8 -7 10 -4 6 1 8 6 2 1 -1 3 -4 4 -5 2 -2 4 -3 4 -1 0 0 -4 7 -8 14 -6 9 -8 14 -8 17 0 2 -1 3 -2 4 -1 1 -1 1 0 3 1 2 1 9 -1 11 0 2 -5 -3 -4 -5 1 -3 -6 -1 -8 3 -1 2 -3 5 -5 6 -2 2 -3 5 -4 7 -1 3 -3 5 -6 8 -8 7 -12 13 -9 17 3 2 4 6 2 7 -2 2 -1 5 2 7 2 1 3 2 3 3 0 1 -1 1 -3 -1 -5 -2 -6 -3 -9 0 -2 2 -2 2 -4 0 -4 -2 -11 1 -11 5 0 3 6 9 12 14 3 2 8 7 11 11 3 3 8 10 12 14 15 14 27 30 20 26 -3 -2 -2 0 2 5 2 2 5 5 7 7 1 3 5 7 7 10 6 7 6 9 2 9 -8 1 -5 8 14 32 7 9 14 18 15 21 2 3 4 6 6 7 8 5 10 10 4 9 -4 0 -6 -1 -6 -5 -1 -3 -8 -11 -9 -11 -1 0 -2 -1 -3 -1 -1 -1 -2 -2 -3 -2 -2 0 -6 -2 -11 -6 -8 -7 0 6 16 25 10 12 21 25 26 32 1 3 5 8 8 13 3 4 8 10 10 13 5 7 5 9 -1 4z";
})();
