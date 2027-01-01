// Av0X Pro — script de la page : thème, classes js/fx, fuseaux et heure réels, bouton pause, sélecteur de vue,
// panneau collant « par métier ». Chargé dans <head> : les classes sont posées avant l'affichage (pas de saut visuel).

// ===== RÉGLAGES (ajuster ici) =====
const SCENES = ["Bureau, administratif, commercial", "Photographie", "Ingénieur et technique"]; // titres au-dessus du panneau collant

(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let off = false; try { off = localStorage.getItem("av0x-anim") === "off"; } catch {} // préférence partagée avec les autres pages
  if (off) root.classList.add("anim-off");
  const io = "IntersectionObserver" in window;
  if (io) root.classList.add("js");                  // active le panneau collant (sans JS : trois cartes simples)
  if (!reduce) root.classList.add("fx");             // active les animations ; .anim-off les coupe sans recharger

  // ---------- Thème (neuf thèmes Pro, palettes dans pro.css) : appliqué avant l'affichage ----------
  const THEMES = ["av0x", "papier", "givre", "sauge", "ardoise", "encre", "liquide", "prune", "moka", "contraste"];
  try { const t = localStorage.getItem("av0x-pro-theme"); if (THEMES.includes(t)) root.dataset.theme = t; } catch {} // valeur validée : jamais de texte libre dans le DOM

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  document.addEventListener("DOMContentLoaded", () => {
    // ---------- Fuseaux horaires et heure réels ----------
    const fmt = tz => new Intl.DateTimeFormat("fr-FR", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
    function horloges() {
      try {
        $$("time[data-tz]").forEach(t => { t.textContent = fmt(t.dataset.tz).format(new Date()); });
        const c = $("#clock"); if (c) c.textContent = fmt("Europe/Paris").format(new Date());
      } catch { /* navigateur sans Intl complet : les valeurs écrites dans le HTML restent */ }
    }
    horloges();
    setInterval(() => { if (!document.hidden) horloges(); }, 15000);
    // Hors Windows : on prévient (l'appli n'existe que pour Windows 10 et 11)
    if (!/Windows/i.test(navigator.userAgent)) $("#osNote").hidden = false;

    // Le lien « Empreinte SHA-256 » du héros ouvre le bloc de vérification (details) avant d'y aller
    $$('a[href="#verifier"]').forEach(l => l.addEventListener("click", () => { $("#verifier").open = true; }));

    // Hauteur réelle de la barre du haut (elle passe sur deux lignes sur téléphone) : le panneau collant se cale dessous
    const barre = $("header.top"), hh = () => root.style.setProperty("--hh", barre.offsetHeight + "px");
    hh(); if ("ResizeObserver" in window) new ResizeObserver(hh).observe(barre);

    // ---------- Choix du thème : change la page, l'aperçu du panneau et l'emblème de l'en-tête ----------
    const tuiles = $$("#themeSel .th");
    function theme(id, annoncer) {
      const t = tuiles.find(x => x.dataset.theme === id);
      if (!t) { tuiles.forEach(x => x.setAttribute("aria-pressed", false)); return; } // thème de marque du site : aucune tuile active
      root.dataset.theme = t.dataset.theme;
      tuiles.forEach(x => x.setAttribute("aria-pressed", x === t));
      $$("use.em-live").forEach(u => u.setAttribute("href", "#" + t.dataset.em));
      if (annoncer) $("#themeLive").textContent = "Thème " + t.dataset.name + " : " + t.dataset.desc + ".";
    }
    theme(root.dataset.theme, false);
    tuiles.forEach(t => t.addEventListener("click", () => {
      theme(t.dataset.theme, true);
      try { localStorage.setItem("av0x-pro-theme", t.dataset.theme); } catch {}
    }));

    // ---------- Bouton global « Animations » ----------
    const ab = $("#animBtn");
    const majBtn = () => { ab.setAttribute("aria-pressed", root.classList.contains("anim-off")); ab.textContent = root.classList.contains("anim-off") ? "▶ Animations" : "❚❚ Animations"; };
    ab.hidden = false; ab.setAttribute("aria-label", "Pause des animations"); majBtn();
    ab.addEventListener("click", () => {
      const nowOff = !root.classList.contains("anim-off");
      root.classList.toggle("anim-off", nowOff);
      try { localStorage.setItem("av0x-anim", nowOff ? "off" : "on"); } catch {}
      majBtn();
    });

    // ---------- Miniature / Développé (le CSS affiche l'une ou l'autre selon data-v) ----------
    const panel = $(".hero .ap"), btns = $$("#vsel button");
    btns.forEach(b => b.addEventListener("click", () => {
      btns.forEach(x => x.setAttribute("aria-pressed", x === b));
      panel.dataset.v = b.dataset.v;
      // « Pop » du bouton de vue, comme dans l'appli (BackEase, échelle .6 -> 1)
      if (!reduce && !root.classList.contains("anim-off"))
        $(".ap-i.vue", panel).animate([{ transform: "scale(.6)" }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.34,1.56,.64,1)" });
    }));

    // ---------- Panneau collant : le métier au centre de l'écran choisit la scène ----------
    const cartes = $$(".card"), scenes = $$(".scene");
    function scene(i) {
      scenes.forEach((s, k) => s.classList.toggle("on", k === i));
      cartes.forEach((c, k) => c.classList.toggle("on", k === i));
      $("#ppTag").textContent = SCENES[i];
    }
    if (io) {
      cartes[0].classList.add("on");
      const m = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) scene(cartes.indexOf(e.target)); }), { rootMargin: "-45% 0px -45% 0px" });
      cartes.forEach(c => m.observe(c));
    }
  });
})();
