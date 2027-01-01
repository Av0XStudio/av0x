// Av0X Studio : intro d'ouverture de l'accueil (laser). Dessin image par image, décor dans intro.css.
// Chargé dans <head> sans defer : pose .splash-on avant le premier affichage (pas de flash de la page).
// Pas d'intro sans JS, avec « réduire les animations », ou si les animations sont en pause (bouton de Core).
// Une fois par onglet. Pour la revoir : ajouter #intro à l'adresse. Clic, touche, tap ou défilement : on passe.
// Contrat avec hub.css : tant que .splash-on est posée, la page attend ; --base (délai des animations de la page) est fixé ici
// pour que le héros arrive pile à la sortie, et reste figé après le retrait de la classe (sinon les animations sauteraient).
(() => {
  const SORTIE_MS = 1950;    // début du fondu de sortie ; +350 ms = 2,3 s (le dessin est joué à vitesse double)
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
  addEventListener("wheel", fin, { once: true, passive: true });
  addEventListener("touchmove", fin, { once: true, passive: true });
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

    const N = CONTOUR.length / 2 - 1, pts = [];
    for (let i = 0; i <= N; i++) pts.push([CONTOUR[2 * i], CONTOUR[2 * i + 1]]);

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
        try { frame(Math.max(0, (now - t0) / 500)); } catch (e) { console.error(e); return fin(); }   // une erreur ne bloque jamais la page
        if (now - t0 >= SORTIE_MS) fin();
        raf = requestAnimationFrame(boucle);
      };
      raf = requestAnimationFrame(boucle);
    });
  });

  // Contour du X : 701 points régulièrement espacés (x, y, x, y…) dans le repère de images/intro/x.webp. Calculés d'avance :
  // les 700 getPointAtLength au chargement bloquaient un téléphone. Tracé d'origine : le même que .x-contour dans index.html, y inversé.
  var CONTOUR = [392,16,390,19,387,22,385,24,382,27,380,30,378,33,375,36,373,38,370,41,368,44,365,47,363,49,360,52,358,55,356,58,353,61,351,63,348,66,346,69,344,72,341,75,339,77,336,80,334,83,332,86,329,88,326,91,323,90,322,88,319,90,317,93,314,96,312,99,309,101,307,104,304,107,302,110,299,112,297,115,294,118,292,120,290,123,288,126,286,129,283,132,281,135,278,137,275,139,271,140,272,137,274,134,273,132,271,134,268,137,265,140,263,142,261,145,258,148,256,151,253,154,251,156,249,159,246,162,244,165,242,168,240,171,237,174,235,177,233,180,231,183,229,186,227,189,225,192,223,195,220,198,217,198,215,196,212,193,210,190,208,187,206,184,204,180,202,177,200,174,198,171,195,168,193,166,191,163,189,160,186,157,184,154,182,151,179,148,178,150,179,153,181,157,183,160,185,163,187,166,185,166,183,164,180,161,178,158,176,155,173,152,171,149,169,146,167,143,164,140,162,137,160,134,158,131,158,128,161,125,161,122,158,121,155,122,152,120,149,117,147,115,144,113,142,115,144,118,146,121,148,125,150,127,152,130,154,133,157,136,159,139,161,143,162,146,161,148,158,145,156,143,153,140,151,137,149,134,147,131,145,128,142,126,139,124,140,128,141,131,143,135,144,138,144,141,141,139,138,138,135,139,132,137,128,138,126,141,125,144,125,148,126,151,128,154,130,157,133,160,135,163,137,166,139,169,141,172,143,176,145,179,147,182,149,185,151,188,154,191,156,194,157,197,159,200,156,200,157,203,158,207,160,210,162,213,165,216,167,219,169,222,171,225,173,228,175,231,177,234,176,237,174,235,171,237,171,241,171,244,171,248,170,252,167,254,164,254,160,254,156,253,153,253,149,253,145,253,142,254,143,256,147,257,150,258,154,260,157,262,154,263,151,264,150,268,153,270,157,271,159,273,157,275,155,277,158,278,158,282,156,285,154,288,152,291,149,294,147,296,145,300,143,303,141,306,138,308,135,311,132,312,129,310,125,311,123,314,124,318,125,321,124,325,122,328,120,331,117,333,113,334,112,338,110,340,106,342,105,345,106,349,105,352,103,356,101,359,99,362,97,365,95,368,92,371,90,373,88,376,86,379,86,382,87,386,85,389,83,392,81,395,78,397,75,399,74,403,72,406,69,409,67,411,65,415,63,417,60,420,58,423,57,427,55,430,55,434,55,437,53,440,51,443,49,446,47,449,45,452,42,455,40,458,39,462,37,465,34,468,32,471,30,473,28,477,26,480,24,483,22,486,20,489,18,492,16,495,14,499,13,502,16,500,18,497,21,494,23,492,26,489,28,486,31,483,33,480,35,478,38,475,40,472,42,469,44,466,46,463,49,460,51,457,54,454,56,451,58,448,60,446,64,444,67,442,69,439,71,436,74,433,76,430,78,427,80,424,83,422,86,420,89,418,92,416,95,414,98,411,100,408,103,407,106,405,109,402,112,400,114,397,117,394,119,391,122,389,123,388,121,391,119,394,118,397,121,397,124,394,127,392,130,389,132,387,135,384,137,382,140,379,142,376,144,375,143,378,141,381,138,384,139,388,136,389,136,392,139,391,142,389,145,388,149,388,150,384,150,381,151,378,153,374,155,371,158,369,160,366,163,363,165,360,167,357,170,355,172,352,174,349,176,346,179,343,181,340,184,337,186,335,188,334,189,330,190,327,192,324,194,321,196,318,198,315,200,312,203,309,205,306,207,303,209,300,211,297,213,294,216,291,219,289,222,291,224,294,226,297,228,300,228,304,226,306,223,309,222,312,225,313,229,312,232,310,234,311,237,313,239,316,241,319,243,322,246,325,248,328,250,331,252,334,254,337,256,340,259,343,261,346,263,349,265,352,267,355,270,358,272,361,275,361,273,358,271,355,270,351,268,348,266,345,264,342,266,343,269,346,271,349,273,351,276,354,278,357,281,360,283,362,286,365,289,367,292,370,295,371,298,373,301,376,303,378,306,381,309,384,310,387,313,390,315,393,317,396,320,398,322,401,324,404,327,407,329,409,332,412,335,415,337,418,339,420,342,423,344,426,346,429,348,432,351,435,353,438,355,441,358,444,360,446,362,449,364,452,367,455,369,458,371,461,373,464,375,467,378,470,380,473,382,476,385,478,384,474,383,471,381,467,379,464,377,461,375,458,373,455,371,452,369,449,367,446,365,443,363,440,361,437,359,433,357,430,355,427,353,424,351,421,349,418,347,415,344,412,342,409,340,406,338,403,336,400,336,396,339,395,342,397,344,400,347,403,349,406,351,409,353,412,355,415,358,418,360,420,363,423,365,423,364,419,362,416,360,413,358,410,356,407,354,403,352,400,350,397,348,394,346,391,345,388,344,384,342,381,340,379,337,376,334,373,332,371,330,368,327,365,325,362,323,359,321,356,319,352,317,349,315,346,313,343,313,340,317,340,319,342,322,345,324,348,327,350,327,347,325,344,323,341,321,338,320,334,318,331,316,328,314,325,313,321,312,318,310,314,310,311,311,308,310,304,309,301,307,301,305,304,304,306,300,305,297,303,296,299,293,297,291,294,289,291,287,287,285,284,283,282,280,279,277,277,275,274,273,271,272,267,273,264,276,261,276,257,274,254,276,251,279,249,279,246,276,248,273,250,269,249,266,247,263,248,260,249,256,247,254,245,253,241,255,238,258,236,261,233,263,230,266,228,269,226,272,223,274,220,276,218,279,215,281,212,284,209,286,206,288,204,291,201,294,198,296,196,299,193,301,190,304,187,306,185,308,182,310,178,307,178,307,177,310,174,312,171,315,168,317,166,319,162,321,159,324,157,326,154,328,151,328,147,325,147,322,144,322,141,324,137,326,134,328,131,330,128,332,125,334,122,337,119,339,116,341,113,344,110,346,108,348,105,350,102,352,99,354,95,356,92,358,89,361,87,364,85,367,82,368,79,365,78,362,78,359,81,358,84,356,87,354,90,351,93,348,95,345,97,342,98,338,99,335,101,332,104,330,104,332,101,334,98,336,95,338,92,340,89,343,86,345,83,347,80,350,77,352,74,354,72,357,69,359,66,362,63,364,60,366,57,369,54,371,52,373,49,375,46,377,42,379,39,381,36,383,33,385,30,388,27,390,24,392,21,394,18,396,15,395,14,392,16];
})();
