// Av0X Studio : aperçu Gaming de l'appli Core (vitrine-core.css), partagé par index.html et core.html.
// Les thèmes de l'appli défilent, chacun avec sa mascotte (ThemeDefs.cs), dessinée d'après mascottes.js.
// Chargé avec defer, après mascottes.js. Sans ce script, l'aperçu reste en thème Braise, sans mascotte.
(() => {
  // Jauges Pro : remplies d'après le % affiché (l'accueil les fait ensuite bouger via hub.js)
  document.querySelectorAll("[data-gauge]").forEach(el => {
    const t = document.querySelector('[data-live="' + el.dataset.gauge + '"]');
    if (t) el.style.setProperty("--v", (parseInt(t.textContent, 10) / 100 || .2).toFixed(2));
  });
  const vgs = document.querySelectorAll(".vg"), sps = document.querySelectorAll(".vg-sp");
  if (!vgs.length) return;
  const doc = document.documentElement, bureau = document.querySelector(".bureau"), nomTheme = document.getElementById("nomTheme");
  const themes = [["braise", "Flamèche", "Braise"], ["cyberpunk", "Titan", "Cyberpunk"], ["neotokyo", "Kitsu", "Néo-Tokyo"]];
  let ti = 0, minuterie;
  const dessine = nom => {
    const m = typeof MASCOTS !== "undefined" && MASCOTS.find(x => x.n === nom);
    if (m) sps.forEach(sp => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 12; cv.setAttribute("aria-hidden", "true");
      const g = cv.getContext("2d");
      m.s.forEach((row, y) => [...row].forEach((ch, x) => {
        if (ch === ".") return;
        g.fillStyle = ch === "o" ? "#16161f" : (m.c[ch] || m.c.b || "#888"); g.fillRect(x, y, 1, 1);
      }));
      sp.replaceChildren(cv); sp.className = "vg-sp " + m.a;
    });
  };
  const suivant = () => {
    const [id, mascotte, nom] = themes[ti = (ti + 1) % themes.length];
    vgs.forEach(v => { v.dataset.t = id; });
    if (bureau) bureau.dataset.t = id;              // accueil : tout le bureau prend l'ambiance du thème
    if (nomTheme) nomTheme.textContent = nom;
    dessine(mascotte);
    document.querySelectorAll(".vg-fx,.souffle").forEach(el => { el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade"); });
  };
  dessine(themes[0][1]);

  // Accueil : comme dans l'appli, la mascotte près de l'horloge ouvre et ferme le panneau. Il se rouvre avec le thème suivant.
  const bouton = document.getElementById("panneauBtn");
  if (bouton) {
    bouton.hidden = false;
    bouton.addEventListener("click", () => {
      const ferme = bureau.classList.toggle("ferme");
      bouton.setAttribute("aria-expanded", !ferme);
      if (!ferme) { suivant(); programme(6000); }
    });
  }

  const visibles = new Set();
  const programme = ms => {
    clearTimeout(minuterie);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    minuterie = setTimeout(() => {
      // .anim-off = bouton pause du site
      if (!doc.classList.contains("anim-off") && !document.hidden && visibles.size) suivant();
      programme(6000);
    }, ms);
  };
  const obs = new IntersectionObserver(es => es.forEach(e => visibles[e.isIntersecting ? "add" : "delete"](e.target)));
  vgs.forEach(v => obs.observe(v));
  programme(bureau ? 9000 : 6000);                  // accueil : on laisse finir l'ouverture du bureau
})();
