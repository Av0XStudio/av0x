// Av0X Studio : aperçu Gaming de l'appli Core (vitrine-core.css), partagé par index.html et core.html.
// Les thèmes de l'appli défilent, chacun avec sa mascotte (ThemeDefs.cs), dessinée d'après mascottes.js.
// Chargé avec defer, après mascottes.js et effets.js. Sans ce script, l'aperçu reste en thème Braise, sans mascotte.
// VITRINE : ce que bureau.js utilise (choisir un thème, redessiner une mascotte).
const VITRINE = (() => {
  // Jauges Pro : remplies d'après le % affiché (l'accueil les fait ensuite bouger via hub.js)
  document.querySelectorAll("[data-gauge]").forEach(el => {
    const t = document.querySelector('[data-live="' + el.dataset.gauge + '"]');
    if (t) el.style.setProperty("--v", (parseInt(t.textContent, 10) / 100 || .2).toFixed(2));
  });

  // Accueil sur téléphone : le panneau vivant remplace son image dans la porte Core (copie décorative, sans boutons)
  const porte = document.querySelector(".p-core"), modele = document.querySelector(".panneau .vg");
  if (porte && modele) {
    const copie = modele.cloneNode(true);
    copie.setAttribute("aria-hidden", "true");
    copie.querySelectorAll("button").forEach(b => { const s = document.createElement("span"); s.className = b.className; s.append(...b.childNodes); b.replaceWith(s); });
    porte.append(copie); porte.classList.add("vif");
  }

  const vgs = document.querySelectorAll(".vg"), sps = document.querySelectorAll(".vg-sp");
  if (!vgs.length) return null;
  const doc = document.documentElement, bureau = document.querySelector(".bureau");
  const themes = [["braise", "Flamèche", "Braise"], ["cyberpunk", "Titan", "Cyberpunk"], ["neotokyo", "Kitsu", "Néo-Tokyo"],
    ["cosmos", "Cosmo", "Cosmos"], ["aurore", "Nimbo", "Aurore"], ["girly", "Axo", "Girly"]];
  let ti = 0, minuterie, auto = true, mascotte;

  // dx, dy (-1, 0, 1) : sens du regard, les yeux (pixels « e ») glissent d'un pixel. ferme : yeux fermés.
  const peint = (sp, dx = 0, dy = 0, ferme = false) => {
    const cv = sp.firstChild, m = mascotte;
    if (!cv || !m) return;
    const g = cv.getContext("2d"), px = (ch, x, y) => { g.fillStyle = ch === "o" ? "#16161f" : (m.c[ch] || m.c.b || "#888"); g.fillRect(x, y, 1, 1); };
    g.clearRect(0, 0, 12, 12);
    const yeux = [];
    m.s.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === ".") return;
      if (ch === "e") { yeux.push([x, y]); ch = row.slice(0, x).replace(/e+$/, "").slice(-1); }   // sous l'œil : la couleur juste à côté
      px(ch, x, y);
    }));
    if (!ferme) yeux.forEach(([x, y]) => { if (!".o".includes(m.s[y + dy][x + dx])) px("e", x + dx, y + dy); });
  };
  const dessine = nom => {
    mascotte = typeof MASCOTS !== "undefined" && MASCOTS.find(x => x.n === nom);
    if (mascotte) sps.forEach(sp => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 12; cv.setAttribute("aria-hidden", "true");
      sp.replaceChildren(cv); sp.className = "vg-sp " + mascotte.a; peint(sp);
    });
    document.querySelectorAll("[data-mascotte]").forEach(el => { el.textContent = nom; });
    document.querySelector(".marcheur")?.setAttribute("aria-label", "Faire sauter " + nom + ", la mascotte");
  };
  const va = i => {
    const [id, nomM, nom] = themes[ti = (i + themes.length) % themes.length];
    vgs.forEach(v => { v.dataset.t = id; });
    document.querySelectorAll(".bureau,.portes").forEach(el => { el.dataset.t = id; });   // accueil : tout le décor prend l'ambiance du thème
    document.querySelectorAll("[data-theme]").forEach(el => { el.textContent = nom; });
    document.querySelectorAll("[data-va]").forEach(b => b.setAttribute("aria-pressed", b.dataset.va === id));
    dessine(nomM); EFFETS.maj();
    document.querySelectorAll(".vg-fx,.decor,.souffle").forEach(el => { el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade"); });
  };
  dessine(themes[0][1]); EFFETS.maj();

  const visibles = new Set();
  const programme = ms => {
    clearTimeout(minuterie);
    if (!auto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    minuterie = setTimeout(() => {
      // .anim-off = bouton pause du site, .enjeu = mode jeu de l'aperçu
      if (!doc.classList.contains("anim-off") && !document.hidden && visibles.size && !bureau?.classList.contains("enjeu")) va(ti + 1);
      programme(6000);
    }, ms);
  };
  const obs = new IntersectionObserver(es => es.forEach(e => visibles[e.isIntersecting ? "add" : "delete"](e.target)));
  vgs.forEach(v => obs.observe(v));
  programme(bureau ? 9000 : 6000);                  // accueil : on laisse finir l'ouverture du bureau

  // Le visiteur a choisi : le défilement automatique s'arrête
  const choisit = i => { auto = false; clearTimeout(minuterie); va(i); };
  return { peint, sps, parNom: id => choisit(themes.findIndex(t => t[0] === id)), decale: n => choisit(ti + n) };
})();
