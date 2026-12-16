// Av0X — fond du héros : matrice de LED qui s'allume, réagit à la souris et aux taps.
// Remplace l'ancienne grille de points (même rendu au repos). Réglages ci-dessous.
(() => {
  const STEP = 18;          // écart entre deux LED (px)
  const POWER_ON = 700;     // durée de l'allumage centre -> bords (ms)
  const LENS = 130;         // rayon de la lueur autour de la souris (px)
  const WAVE_SPEED = .6;    // vitesse des ondes (px/ms)
  const WAVE_LIFE = 1300;   // durée de vie d'une onde (ms)
  const LANDING = 800;      // moment où Octet touche le sol (ms, cf. anim.css)

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hero"), cv = document.getElementById("dots");
  if (!hero || !cv) return;
  const g = cv.getContext("2d"), star = document.querySelector(".hero .star");
  const t0 = performance.now(), waves = [];
  let mx = -1e4, my = -1e4, lx = -1e4, ly = -1e4; // souris visée / lueur lissée
  let visible = true, raf = 0, off = false;

  function draw(ts) {
    const W = cv.width, H = cv.height, el = ts - t0;
    lx += (mx - lx) * .15; ly += (my - ly) * .15; // la lueur suit la souris avec un peu d'inertie
    while (waves.length && ts - waves[0].t > WAVE_LIFE) waves.shift();
    g.clearRect(0, 0, W, H);
    for (let y = STEP / 2; y < H; y += STEP) for (let x = STEP / 2; x < W; x += STEP) {
      const w = Math.sin(x * .013 + y * .02 + ts * .0012) * .5 + .5;
      const d = Math.hypot(x - W / 2, y - H * .45) / W;
      let a = w * w * .35 * (1 - Math.min(d * 1.6, 1)), boost = 0;
      const dl = Math.hypot(x - lx, y - ly);
      if (dl < LENS) boost += (1 - dl / LENS) ** 2 * .55;
      for (const v of waves) {
        const age = ts - v.t, r = age * WAVE_SPEED, k = (Math.hypot(x - v.x, y - v.y) - r) / 26;
        boost += Math.exp(-k * k) * .8 * (1 - age / WAVE_LIFE);
      }
      // allumage : chaque LED s'allume quand le front (parti du centre) l'atteint
      const p = reduce || off ? 1 : Math.min(Math.max((el - d * POWER_ON * 1.4) / 220, 0), 1);
      a = Math.min((a + boost) * p, 1);
      if (a < .01) continue;
      const s = 2.4 + boost * 1.6;
      g.fillStyle = `rgba(225,85,1,${a.toFixed(3)})`;
      g.fillRect(x - s / 2, y - s / 2, s, s);
    }
  }

  function wave(x, y) { if (!reduce && !off) waves.push({ x, y, t: performance.now() }); }
  function starWave() { // onde partant des pieds d'Octet
    if (!star) return;
    const r = star.getBoundingClientRect(), c = cv.getBoundingClientRect();
    wave(r.left + r.width / 2 - c.left, r.bottom - c.top - 10);
  }

  function loop(ts) { draw(ts); raf = requestAnimationFrame(loop); }
  function sync() { // boucle seulement si héros visible, onglet affiché et animations permises
    cancelAnimationFrame(raf); raf = 0;
    if (!reduce && !off && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function fit() { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; draw(performance.now()); } // changer la taille efface le canvas

  fit(); addEventListener("resize", fit);
  new IntersectionObserver(e => { visible = e[0].isIntersecting; sync(); }).observe(cv);
  document.addEventListener("visibilitychange", sync);

  if (!reduce) {
    hero.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const c = cv.getBoundingClientRect(); mx = e.clientX - c.left; my = e.clientY - c.top;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { mx = my = -1e4; });
    hero.addEventListener("pointerdown", e => {
      if (e.target.closest("a,button,.star")) return; // le bouton garde son propre retour
      const c = cv.getBoundingClientRect(); wave(e.clientX - c.left, e.clientY - c.top);
    });
    star && star.addEventListener("click", () => setTimeout(starWave, 380)); // quand Octet retombe
    setTimeout(starWave, LANDING);

    // Bouton pause, mémorisé pour la prochaine visite
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "anim-toggle";
    const set = v => {
      off = v; document.documentElement.classList.toggle("anim-off", v);
      btn.setAttribute("aria-pressed", v); btn.textContent = v ? "▶ Animations" : "❚❚ Animations";
      btn.setAttribute("aria-label", "Pause des animations"); // nom fixe : l'état est dans aria-pressed (true = en pause)
      if (v) { waves.length = 0; draw(performance.now()); }
      sync();
    };
    let saved = false;
    try { saved = localStorage.getItem("av0x-anim") === "off"; } catch {}
    btn.addEventListener("click", () => {
      set(!off);
      try { localStorage.setItem("av0x-anim", off ? "off" : "on"); } catch {}
    });
    // Dans l'en-tête (toujours visible) et avant « Télécharger » dans l'ordre de tabulation
    const dl = document.querySelector("header.top .mini-dl");
    dl ? dl.before(btn) : hero.appendChild(btn);
    set(saved);
  }
  sync();
})();

// Sections : apparition en cascade au défilement (styles dans anim.css, partie « Sections »).
(() => {
  const STAGGER = 70;       // écart entre deux éléments (ms)
  const GRID_STAGGER = 22;  // écart entre deux mascottes de la grille (ms)
  const MAX_DELAY = 900;    // au-delà, tout arrive en même temps (ms)
  const BEATS = ".eyebrow,h2,.lead,.tchips,.th-desc,.panel,.feat>.f,.gm-card,.gm-col,.filters,.mgrid>.m,.m-info,.steps>li,.hash,.note,.amt,.ticks>li,.faq>details,.final .dl-shell";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -12% 0px" }); // déclenche quand le haut de la section passe sous 88 % de l'écran
  document.querySelectorAll("main section:not(.hero) > .wrap").forEach(w => {
    let d = 0;
    w.querySelectorAll(BEATS).forEach(el => {
      el.classList.add("beat");
      el.style.setProperty("--d", Math.min(d, MAX_DELAY));
      d += el.matches(".m") ? GRID_STAGGER : STAGGER;
    });
    io.observe(w);
  });
})();
