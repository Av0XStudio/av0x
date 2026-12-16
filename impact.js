// Av0X Impact : apparition au défilement et bouton « Copier l'empreinte ». La page reste complète sans ce script.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cibles = document.querySelectorAll(".rev");
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js");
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

  // Cible jouable : 10 coups, score décimal ISSF pistolet 10 m (1 unité SVG = 1/1,8 mm, plomb de 4,5 mm).
  const svg = document.getElementById("cible"), jeu = document.getElementById("jeu");
  if (svg && jeu && svg.getScreenCTM) {
    const tirs = svg.querySelector(".tirs"), aide = document.getElementById("jeuAide"),
      dernier = document.getElementById("jeuDernier"), total = document.getElementById("jeuTotal"),
      reset = document.getElementById("jeuReset"), NS = "http://www.w3.org/2000/svg", MAX = 10;
    let coups = [];
    const fr = n => n.toFixed(1).replace(".", ",");
    // La valeur d'un coup est celle de la zone que touche le bord du plomb : 10,0 quand le bord frôle la zone 10 (8 mm du centre), puis −0,1 tous les 0,8 mm.
    const score = (x, y) => { const s = Math.floor((11 - Math.hypot(x - 150, y - 150) / 1.8 / 8) * 10 + 1e-9) / 10; return s < 1 ? 0 : Math.min(10.9, s); };
    const affiche = () => {
      const t = coups.reduce((a, b) => a + b, 0);
      dernier.textContent = coups.length ? fr(coups[coups.length - 1]) : "–";
      total.textContent = fr(t) + " · " + coups.length + "/" + MAX;
      const fini = coups.length >= MAX;
      aide.textContent = fini ? "Série finie : " + fr(t) + " sur 109. Dans l'appli, c'est ton vrai carton qui compte." : coups.length ? "Continue, " + (MAX - coups.length) + " coup(s) restant(s)." : "À toi : touche la cible, 10 coups.";
      reset.hidden = !fini;
    };
    const tire = (x, y) => {
      if (coups.length >= MAX) return;
      svg.classList.add("joue");
      tirs.querySelector(".dernier")?.classList.remove("dernier");
      const g = document.createElementNS(NS, "g"), c = document.createElementNS(NS, "circle"), p = document.createElementNS(NS, "path");
      g.setAttribute("class", "coup dernier");
      c.setAttribute("class", "trou"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 4.05);
      p.setAttribute("d", `M${x - 3} ${y - 3}l6 6m0-6l-6 6`);
      g.append(c, p); tirs.append(g);
      coups.push(score(x, y)); affiche();
    };
    svg.classList.add("jouable"); svg.setAttribute("role", "button"); svg.setAttribute("aria-label", "Cible de pistolet 10 mètres à essayer : touche ou clique pour tirer, ou appuie sur Entrée"); svg.setAttribute("tabindex", "0");
    jeu.hidden = false;
    svg.addEventListener("click", e => {
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
      tire(+pt.x.toFixed(1), +pt.y.toFixed(1));
    });
    // Clavier : un coup tiré près du centre avec une dispersion réaliste (environ 10 mm).
    svg.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      const a = Math.random() * 2 * Math.PI, r = Math.sqrt(-2 * Math.log(1 - Math.random())) * 18;
      tire(+(150 + r * Math.cos(a)).toFixed(1), +(150 + r * Math.sin(a)).toFixed(1));
    });
    reset.addEventListener("click", () => { coups = []; tirs.replaceChildren(); svg.classList.remove("joue"); affiche(); svg.focus(); });
  }
})();
