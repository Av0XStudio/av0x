// Av0X Studio : aperçu Gaming de l'appli Core (vitrine-core.css), partagé par index.html et core.html.
// Les thèmes de l'appli défilent, chacun avec sa mascotte (ThemeDefs.cs), dessinée d'après mascottes.js.
// Chargé avec defer, après mascottes.js. Sans ce script, l'aperçu reste en thème Braise, sans mascotte.
(() => {
  // Jauges Pro : remplies d'après le % affiché (l'accueil les fait ensuite bouger via hub.js)
  document.querySelectorAll("[data-gauge]").forEach(el => {
    const t = document.querySelector('[data-live="' + el.dataset.gauge + '"]');
    if (t) el.style.setProperty("--v", (parseInt(t.textContent, 10) / 100 || .2).toFixed(2));
  });
  const vg = document.getElementById("vg"), vgm = document.getElementById("vgMascot");
  if (!vg || !vgm) return;
  const fxv = vg.querySelector(".vg-fx");
  const themes = [["braise", "Flamèche"], ["cyberpunk", "Titan"], ["neotokyo", "Kitsu"]];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ti = 0, visible = false;
  const dessine = nom => {
    const m = typeof MASCOTS !== "undefined" && MASCOTS.find(x => x.n === nom);
    if (!m) return;
    vgm.textContent = "";
    const cv = document.createElement("canvas"); cv.width = cv.height = 12; cv.setAttribute("aria-hidden", "true");
    const g = cv.getContext("2d");
    m.s.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch === ".") return;
      g.fillStyle = ch === "o" ? "#16161f" : (m.c[ch] || m.c.b || "#888"); g.fillRect(x, y, 1, 1);
    }));
    vgm.append(cv); vgm.className = "vg-sp " + m.a;
  };
  dessine(themes[0][1]);
  if (reduce) return;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(vg);
  setInterval(() => {
    // .anim-off = bouton pause du site ; offsetParent null = aperçu masqué (onglet Pro de l'accueil)
    if (document.documentElement.classList.contains("anim-off") || document.hidden || !visible || !vg.offsetParent) return;
    ti = (ti + 1) % themes.length;
    vg.dataset.t = themes[ti][0]; dessine(themes[ti][1]);
    if (fxv) { fxv.classList.remove("fade"); void fxv.offsetWidth; fxv.classList.add("fade"); }   // fondu de l'effet et de la mascotte
  }, 6000);
})();
