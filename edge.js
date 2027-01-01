// Pages Xeneon Edge (tout) et accueil (boucle des thèmes seulement).
// Les deux seules valeurs à changer quand la version ou la release GitHub existe.
const VERSION_CORE = "1.5";
// TODO : renseigner l'URL de la release GitHub (.zip) une fois publiée. Vide = lien masqué, pas de faux lien.
const URL_ZIP_WIDGETS = "";

document.querySelectorAll(".js-version").forEach(e => { e.textContent = "Av0X Core " + VERSION_CORE; });
const lien = document.getElementById("dl-zip");
const attente = document.getElementById("dl-attente");
if (URL_ZIP_WIDGETS.startsWith("https://github.com/Av0XStudio/")) {
  lien.href = URL_ZIP_WIDGETS;
  lien.hidden = false;
  attente.hidden = true;
}

// Boucle des thèmes : lecture seulement à l'écran, jamais si les animations sont réduites ; une pause faite à la main est respectée.
const boucle = document.getElementById("boucle-themes");
if (boucle && "IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let visible = false, pauseManuelle = false;
  boucle.addEventListener("pause", () => { if (visible) pauseManuelle = true; });
  boucle.addEventListener("play", () => { pauseManuelle = false; });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!visible) boucle.pause();
    else if (!pauseManuelle && !document.documentElement.classList.contains("anim-off")) boucle.play().catch(() => {});
  }, { threshold: .4 }).observe(boucle);
}
