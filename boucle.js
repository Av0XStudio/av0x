// Vidéos muettes en boucle (.boucle) : lecture seulement à l'écran, jamais si les animations sont coupées ; une pause faite à la main est respectée.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll(".boucle").forEach(v => {
  const doc = document.documentElement;
  let visible = false, pauseManuelle = false, parScript = false;
  const regle = () => {
    if (visible && !doc.classList.contains("anim-off")) { if (!pauseManuelle) v.play().catch(() => {}); }
    else if (!v.paused) { parScript = true; v.pause(); }
  };
  v.addEventListener("pause", () => { if (!parScript) pauseManuelle = true; parScript = false; });
  v.addEventListener("play", () => { pauseManuelle = false; });
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; regle(); }, { threshold: .4 }).observe(v);
  new MutationObserver(regle).observe(doc, { attributeFilter: ["class"] });
});
