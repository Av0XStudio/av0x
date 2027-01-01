// Cible de pistolet 10 m jouable (cible.css) : <… data-cible="nombre de coups"> avec un svg.viseur et un bloc .jeu.
// Souris : on vise, le viseur tremble comme un bras. Doigt ou clavier : un premier appui prend la visée, le suivant tire.
// Animations coupées : pas de tremblement, le coup part là où on touche. Sans ce script, la cible reste une image.
(() => {
  const NS = "http://www.w3.org/2000/svg", doc = document.documentElement;
  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches || doc.classList.contains("anim-off");
  const fr = n => n.toFixed(1).replace(".", ",");
  // Score décimal ISSF (1 unité SVG = 1/1,8 mm, plomb de 4,5 mm). La valeur d'un coup est celle de la zone que touche
  // le bord du plomb : 10,0 quand le bord frôle la zone 10 (8 mm du centre), puis −0,1 tous les 0,8 mm.
  const score = (x, y) => { const s = Math.floor((11 - Math.hypot(x - 150, y - 150) / 1.8 / 8) * 10 + 1e-9) / 10; return s < 1 ? 0 : Math.min(10.9, s); };

  document.querySelectorAll("[data-cible]").forEach(bloc => {
    const svg = bloc.querySelector(".viseur"), jeu = bloc.querySelector(".jeu"), MAX = +bloc.dataset.cible;
    if (!svg || !jeu || !svg.getScreenCTM) return;
    const tirs = svg.querySelector(".tirs"), croix = svg.querySelector(".croix"), aide = jeu.querySelector(".jeu-aide"),
      dernier = jeu.querySelector(".jeu-dernier"), total = jeu.querySelector(".jeu-total"), reset = jeu.querySelector(".jeu-reset");
    let coups = [], visee = null, raf = 0, visible = true, pointeur = "mouse";
    const fini = () => coups.length >= MAX;

    const affiche = () => {
      const t = coups.reduce((a, b) => a + b, 0), reste = MAX - coups.length;
      dernier.textContent = coups.length ? fr(coups[coups.length - 1]) : "–";
      total.textContent = fr(t) + " · " + coups.length + "/" + MAX;
      aide.textContent = fini() ? "Série finie : " + fr(t) + " sur " + fr(MAX * 10.9).replace(",0", "") + ". Dans l'appli, c'est ton vrai carton qui compte."
        : visee && visee.seul ? "Le viseur bouge comme ton bras. Tire quand il passe au centre."
        : coups.length ? "Continue, " + reste + (reste > 1 ? " coups restants." : " coup restant.")
        : calme() ? "À toi : touche la cible, " + MAX + " coups."
        : matchMedia("(hover:hover)").matches ? "À toi : " + MAX + " coups. Vise et clique, ton bras tremble un peu."
        : "À toi : " + MAX + " coups. Touche la cible pour viser.";
      reset.hidden = !fini();
    };

    // Viseur : somme de sinusoïdes, comme le balancement d'un bras tendu
    const pas = t => {
      raf = 0;
      if (!visee || fini() || calme() || !visible) return lache();
      const s = t / 1000, a = visee.seul ? 42 : 13;
      visee.vx = visee.x + a * (.6 * Math.sin(s * 1.9) + .4 * Math.sin(s * 4.3 + 1));
      visee.vy = visee.y + a * (.6 * Math.cos(s * 1.5 + 2) + .4 * Math.sin(s * 3.7));
      croix.setAttribute("transform", `translate(${(visee.vx - 150).toFixed(1)} ${(visee.vy - 150).toFixed(1)})`);
      raf = requestAnimationFrame(pas);
    };
    const lache = () => { visee = null; svg.classList.remove("vise"); croix.removeAttribute("transform"); };
    const vise = (x, y, seul) => {
      visee = { x, y, vx: x, vy: y, seul };
      svg.classList.add("vise");
      if (!raf) raf = requestAnimationFrame(pas);
    };
    const tire = (x, y) => {
      if (fini()) return;
      x = +x.toFixed(1); y = +y.toFixed(1);
      svg.classList.add("joue");
      tirs.querySelector(".dernier")?.classList.remove("dernier");
      const g = document.createElementNS(NS, "g"), c = document.createElementNS(NS, "circle"), p = document.createElementNS(NS, "path");
      g.setAttribute("class", "coup dernier");
      c.setAttribute("class", "trou"); c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", 4.05);
      p.setAttribute("d", `M${x - 3} ${y - 3}l6 6m0-6l-6 6`);
      g.append(c, p); tirs.append(g);
      coups.push(score(x, y));
      if (coups[coups.length - 1] >= 10) ECLAT(g);
      if (fini()) lache();
      affiche();
    };
    const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const auViseur = () => { if (visee) tire(visee.vx, visee.vy); else if (!fini()) { vise(150, 150, true); affiche(); } };

    new IntersectionObserver(es => visible = es[es.length - 1].isIntersecting).observe(svg);
    svg.classList.add("jouable"); svg.setAttribute("role", "button"); svg.setAttribute("tabindex", "0");
    svg.setAttribute("aria-label", "Cible de pistolet 10 mètres à essayer : Entrée pour viser, puis Entrée pour tirer");
    jeu.hidden = false; affiche();

    svg.addEventListener("pointerdown", e => { pointeur = e.pointerType; });
    svg.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse" || fini() || calme()) return;
      const p = point(e);
      if (visee && !visee.seul) { visee.x = p.x; visee.y = p.y; } else vise(p.x, p.y, false);
    });
    svg.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && visee && !visee.seul) lache(); });
    svg.addEventListener("blur", () => { if (visee?.seul) { lache(); affiche(); } });
    svg.addEventListener("click", e => {
      if (calme()) { const p = point(e); return tire(p.x, p.y); }
      if (pointeur === "mouse" && !visee) { const p = point(e); vise(p.x, p.y, false); }
      auViseur();
    });
    svg.addEventListener("keydown", e => {
      if ((e.key !== "Enter" && e.key !== " ") || e.repeat) return;
      e.preventDefault();
      if (!calme()) return auViseur();
      // sans animation : dispersion réaliste autour du centre (environ 10 mm)
      const a = Math.random() * 2 * Math.PI, r = Math.sqrt(-2 * Math.log(1 - Math.random())) * 18;
      tire(150 + r * Math.cos(a), 150 + r * Math.sin(a));
    });
    reset.addEventListener("click", () => { coups = []; tirs.replaceChildren(); svg.classList.remove("joue"); affiche(); svg.focus(); });
  });
})();
