// Av0X Impact : apparition au défilement et bouton « Copier l'empreinte ». La page reste complète sans ce script.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cibles = document.querySelectorAll(".rev");
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("apparait");
    const obs = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
    }), { threshold: .15 });
    // petit décalage entre cartes voisines pour un effet de cascade
    cibles.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + "ms"; // retiré après l'entrée pour ne pas ralentir le survol
      el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
      obs.observe(el);
    });
  }

  const bouton = document.getElementById("copier"), sha = document.getElementById("sha");
  if (bouton && sha && navigator.clipboard) {
    bouton.hidden = false;
    bouton.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(sha.textContent.trim()); bouton.textContent = "Empreinte copiée"; }
      catch { bouton.textContent = "Copie impossible : sélectionne le texte"; }
      setTimeout(() => { bouton.textContent = "Copier l'empreinte"; }, 2500);
    });
  }
})();
