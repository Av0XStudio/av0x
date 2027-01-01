// Av0X Studio : le bureau de l'accueil se manipule. Fenêtres, panneau Core, mode jeu, mascotte ; sur téléphone, la porte Core change de thème au doigt.
// Chargé avec defer, après vitrine-core.js. Sans ce script : les logos ouvrent les pages, le panneau est une image.
(() => {
  const doc = document.documentElement, bureau = document.getElementById("xScene");
  if (!bureau || !VITRINE) return;
  const $ = s => bureau.querySelector(s), $$ = s => bureau.querySelectorAll(s);
  const large = matchMedia("(min-width:900px)"), reduit = matchMedia("(prefers-reduced-motion: reduce)");
  const anime = () => !reduit.matches && !doc.classList.contains("anim-off");
  const borne = (v, min, max) => Math.max(min, Math.min(max, v));
  const BARRE = 56;
  let z = 10;
  const devant = el => { el.style.zIndex = ++z; };

  // Glisser à la souris ou au doigt, à partir de 4 px. debut() rend un état, bouge(dx, dy, etat), fin(dx, annule).
  const glisse = (poignee, debut, bouge, fin) => poignee.addEventListener("pointerdown", e => {
    const b = e.target.closest("a,button,input,label");
    if (e.button || (b && b !== poignee && poignee.contains(b))) return;
    let parti = false, etat, dx = 0, annule = false;
    poignee.setPointerCapture(e.pointerId);
    const move = ev => {
      dx = ev.clientX - e.clientX; const dy = ev.clientY - e.clientY;
      if (!parti) { if (Math.hypot(dx, dy) < 4) return; parti = true; etat = debut(); }
      bouge(dx, dy, etat);
    };
    const cancel = () => { annule = true; };
    poignee.addEventListener("pointermove", move);
    poignee.addEventListener("pointercancel", cancel);
    poignee.addEventListener("lostpointercapture", () => {
      poignee.removeEventListener("pointermove", move); poignee.removeEventListener("pointercancel", cancel);
      if (!parti) return;
      // le clic qui suit un glissement ne compte pas
      const stop = ev => { ev.preventDefault(); ev.stopImmediatePropagation(); };
      poignee.addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => poignee.removeEventListener("click", stop, true), 50);
      fin(dx, annule);
    }, { once: true });
  });

  /* ---------- Fenêtres ---------- */
  const fens = $$(".fen"), logo = f => $('[data-fen="' + f.id + '"]');
  const pose = (f, x, y) => {
    f.style.left = borne(x, 0, Math.max(0, bureau.clientWidth - f.offsetWidth)) + "px";
    f.style.top = borne(y, 0, Math.max(0, bureau.clientHeight - BARRE - f.offsetHeight)) + "px";
  };
  // La fenêtre sort de son logo et y retourne
  const vole = (f, vers, sens) => {
    if (!anime() || !vers) return null;
    const a = f.getBoundingClientRect(), b = vers.getBoundingClientRect();
    const loin = { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.08)`, opacity: 0 }, ici = { transform: "none", opacity: 1 };
    return f.animate(sens ? [loin, ici] : [ici, loin], { duration: sens ? 260 : 190, easing: sens ? "cubic-bezier(.22,1,.36,1)" : "ease-in" });
  };
  const ouvre = (f, source) => {
    const l = logo(f), neuf = !f.ouverte;
    f.ouverte = true; f.source = source; f.vol?.cancel(); f.hidden = false; devant(f);
    if (neuf) {
      const rang = [...fens].filter(o => o !== f && o.ouverte).length;
      if (f.style.left) pose(f, parseFloat(f.style.left), parseFloat(f.style.top));
      else pose(f, bureau.clientWidth * .47 + rang * 34, 26 + rang * 30);
      f.vol = vole(f, l || source, true);
    }
    l?.classList.add("ouverte"); l?.setAttribute("aria-expanded", true);
    f.focus({ preventScroll: true });
  };
  const range = (f, ferme) => {
    const l = logo(f), dedans = f.contains(document.activeElement), cache = () => { f.hidden = true; };
    f.ouverte = false; l?.setAttribute("aria-expanded", false);
    if (ferme && l && f.id !== "fen-core") l.classList.remove("ouverte");   // Core tourne toujours : son trait reste
    if (dedans) { f.source?.focus({ preventScroll: true }); if (document.activeElement !== f.source) (l || $("#panneauBtn")).focus({ preventScroll: true }); }
    f.vol = vole(f, l || f.source, false);
    if (f.vol) f.vol.onfinish = cache; else cache();
  };
  fens.forEach(f => {
    f.addEventListener("pointerdown", () => devant(f), true);
    f.querySelector("[data-reduire]").addEventListener("click", () => range(f, false));
    f.querySelector("[data-fermer]").addEventListener("click", () => range(f, true));
    f.addEventListener("keydown", e => {
      if (e.key === "Escape") return range(f, true);
      const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
      if (d && e.target === f) { e.preventDefault(); pose(f, f.offsetLeft + d[0], f.offsetTop + d[1]); }
    });
    glisse(f.querySelector(".fen-barre"), () => [f.offsetLeft, f.offsetTop], (dx, dy, [x, y]) => pose(f, x + dx, y + dy), () => {});
  });
  $$("[data-fen]").forEach(a => {
    const f = document.getElementById(a.dataset.fen);
    a.setAttribute("aria-haspopup", "dialog"); a.setAttribute("aria-expanded", false);
    a.addEventListener("click", e => {
      // clic du milieu, Ctrl, Maj : le lien garde son comportement normal
      if (!large.matches || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (e.detail > 1) return;                      // double-clic : le second clic ne referme pas la fenêtre
      if (f.ouverte && +f.style.zIndex === z) range(f, false); else ouvre(f, a);
    });
  });
  $$("[data-ouvre]").forEach(b => b.addEventListener("click", () => {
    const v = b.closest(".volet");
    v?.hidePopover();
    ouvre(document.getElementById(b.dataset.ouvre), v ? $('[popovertarget="' + v.id + '"]') : b);
  }));
  const imgEdge = $(".fen-edge img");
  $$("[name=fen-theme]").forEach(r => r.addEventListener("change", () => { imgEdge.src = "images/edge/" + r.value + ".webp"; }));

  /* ---------- Panneau Core : épingle, croix, en-tête à glisser, thèmes (comportement de l'appli, MainWindow.Pin.cs) ---------- */
  const panneau = $(".panneau"), vg = $(".panneau .vg"), pBtn = $("#panneauBtn"), pin = $("#epingle");
  const bascule = () => pBtn.setAttribute("aria-expanded", !bureau.classList.toggle("ferme"));
  let epingle = true;
  const decale = (x, y) => { panneau.style.setProperty("--gx", x + "px"); panneau.style.setProperty("--gy", y + "px"); };
  const epingler = v => {
    epingle = v; pin.setAttribute("aria-pressed", v);
    pin.title = v ? "Désépingler : le panneau se ferme de nouveau quand on clique ailleurs" : "Épingler : le panneau reste ouvert, comme un post-it";
    if (!v) decale(0, 0);                            // désépinglé, il retourne près de l'horloge
  };
  epingler(true);
  pBtn.hidden = false; $(".teintes").hidden = false;
  vg.querySelectorAll("button").forEach(b => { b.disabled = false; });
  pBtn.addEventListener("click", bascule);
  pin.addEventListener("click", () => epingler(!epingle));
  $("#panneauX").addEventListener("click", () => { bascule(); pBtn.focus({ preventScroll: true }); });
  $$("[data-va]").forEach(b => b.addEventListener("click", () => VITRINE.parNom(b.dataset.va)));
  document.addEventListener("pointerdown", e => {
    if (!epingle && !bureau.classList.contains("ferme") && !e.target.closest(".panneau,#panneauBtn,.volet,.fen")) bascule();
  });
  panneau.addEventListener("pointerdown", () => devant(panneau), true);
  glisse(vg.querySelector(".vg-mh"), () => {
    panneau.classList.add("tenu");
    const r = panneau.getBoundingClientRect(), b = bureau.getBoundingClientRect(), lu = n => parseFloat(panneau.style.getPropertyValue(n)) || 0;
    return { x: lu("--gx"), y: lu("--gy"), g: b.left - r.left + 8, d: b.right - r.right - 8, h: b.top - r.top + 4, b: b.top + bureau.clientHeight - BARRE - r.bottom - 6 };
  }, (dx, dy, e) => decale(e.x + borne(dx, e.g, e.d), e.y + borne(dy, e.h, e.b)),
  () => { panneau.classList.remove("tenu"); epingle = true; pin.setAttribute("aria-pressed", true); });

  /* ---------- Volets Jeux et Mode jeu (attribut popover : clic ailleurs et Échap gérés par le navigateur) ---------- */
  $$(".volet").forEach(v => v.addEventListener("beforetoggle", e => {
    if (e.newState !== "open") return;
    const r = $('[popovertarget="' + v.id + '"]').getBoundingClientRect();
    v.style.left = borne(r.left + r.width / 2 - 145, 8, doc.clientWidth - 298) + scrollX + "px";
    v.style.top = r.top + scrollY + "px";
  }));
  const mj = $("#mjBtn"), mjTexte = $("#mjTexte"), mjBase = mjTexte.textContent;
  mj.addEventListener("click", () => {
    const on = bureau.classList.toggle("enjeu");
    mj.textContent = on ? "Rétablir" : "Activer le mode jeu";
    mjTexte.textContent = on ? "Actif. Rétablis-le quand tu as fini." : mjBase;
  });

  addEventListener("resize", () => {
    if (epingle) decale(0, 0);
    if (large.matches) fens.forEach(f => { if (f.ouverte) pose(f, f.offsetLeft, f.offsetTop); });
    $$(".volet:popover-open").forEach(v => v.hidePopover());
  });

  /* ---------- Mascotte : elle marche sur la barre, saute, se laisse attraper et retombe ---------- */
  const m = $(".marcheur"), sp = m.querySelector(".vg-sp"), T = 45;
  let x = 0, y = 0, vx = 0, vy = 0, sens = 1, etat = "marche", avant = 0, raf = 0, prete = false, droite = 420, trace = [];
  const mesure = () => { const marge = parseFloat(getComputedStyle(bureau).paddingLeft) || 16; droite = marge + Math.min(420, innerWidth * .28); return marge; };
  const vit = () => prete && large.matches && doc.classList.contains("barre-vue") && anime() && !document.hidden && !bureau.classList.contains("enjeu");
  const montre = marche => {
    m.style.transform = `translate(${x.toFixed(1)}px,${(-y).toFixed(1)}px)`;
    m.style.setProperty("--bd", borne(x, 90, bureau.clientWidth - 90 - T) - x + "px");   // sa bulle reste dans l'écran
    m.style.setProperty("--sens", sens); m.classList.toggle("marche", marche);
  };
  const pas = t => {
    raf = 0;
    const dt = Math.min(.05, (t - avant) / 1000); avant = t;
    if (!vit()) { if (etat === "air") { etat = "marche"; y = 0; } montre(false); return; }   // relancée par les observateurs plus bas
    let marche = false;
    if (etat === "air") {
      vy -= 1900 * dt; x += vx * dt; y += vy * dt;
      if (vx && (x < 0 || x > bureau.clientWidth - T)) { vx = -vx * .6; x = borne(x, 0, bureau.clientWidth - T); }
      if (y <= 0) {
        y = 0;
        if (vy < -130) sp.animate([{ transform: "scale(1.25,.7)" }, { transform: "none" }], { duration: 200, easing: "ease-out" });
        if (vy < -260) { vy *= -.42; vx *= .6; } else etat = "marche";
      }
    } else if (etat === "marche" && !m.matches(":hover,:focus-visible")) {
      if (x > droite) sens = -1; else if (x < -60) sens = 1;
      x += sens * 46 * dt; marche = true;
    }
    montre(marche);
    raf = requestAnimationFrame(pas);
  };
  const relance = () => { if (!raf && vit()) { avant = performance.now(); raf = requestAnimationFrame(pas); } };
  new MutationObserver(relance).observe(doc, { attributeFilter: ["class"] });
  new MutationObserver(relance).observe(bureau, { attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", relance);
  large.addEventListener("change", relance);
  addEventListener("resize", () => { mesure(); x = Math.min(x, bureau.clientWidth - T); });

  m.hidden = false; x = mesure(); montre(false);
  const entre = () => { if (!prete) { prete = true; relance(); } };
  if (anime()) { x = -60; montre(false); panneau.addEventListener("animationend", e => { if (e.target === panneau) entre(); }); setTimeout(entre, 9000); }   // après l'ouverture du bureau
  else prete = true;

  m.addEventListener("focus", () => { if (x < 0) { x = 8; montre(false); } });
  m.addEventListener("click", () => {
    if (bureau.classList.contains("enjeu")) return;
    clin([sp], 380); ECLAT(m);
    if (vit() && etat === "marche") { etat = "air"; vy = 470; vx = 0; x = Math.max(0, x); }
  });
  glisse(m, () => { etat = "tenu"; m.classList.add("tenu"); trace = []; return [x, y]; }, (dx, dy, [x0, y0]) => {
    x = borne(x0 + dx, 0, bureau.clientWidth - T); y = borne(y0 - dy, 0, bureau.clientHeight - BARRE - T); montre(false);
    trace.push([performance.now(), x, y]); if (trace.length > 5) trace.shift();
  }, () => {
    m.classList.remove("tenu");
    const a = trace[0], b = trace[trace.length - 1], dt = (b[0] - a[0]) / 1000, frais = dt > .005 && performance.now() - b[0] < 80;
    vx = frais ? borne((b[1] - a[1]) / dt, -700, 700) : 0; vy = frais ? borne((b[2] - a[2]) / dt, -700, 700) : 0;
    if (vx) sens = Math.sign(vx);
    if (vit()) etat = "air"; else { etat = "marche"; y = 0; montre(false); }
  });

  // Le regard suit la souris ; de temps en temps, elles clignent des yeux
  const sps = [...$$(".vg-sp")], vus = new Map();
  let souris = null, rafR = 0;
  const regarde = () => {
    rafR = 0;
    sps.forEach(s => {
      let dx = 0, dy = 0;
      if (souris && anime() && !bureau.classList.contains("enjeu")) {
        const r = s.getBoundingClientRect(), ex = souris.x - r.left - r.width / 2, ey = souris.y - r.top - r.height / 2;
        dx = Math.abs(ex) < 20 ? 0 : Math.sign(ex) * (s === sp ? sens : 1); dy = Math.abs(ey) < 30 ? 0 : Math.sign(ey);
      }
      const cle = s.firstChild && [dx, dy].join(), v = vus.get(s);
      if (v && v.cle === cle && v.cv === s.firstChild) return;      // même regard, même dessin
      vus.set(s, { cle, cv: s.firstChild, dx, dy }); VITRINE.peint(s, dx, dy);
    });
  };
  const clin = (liste, ms) => {
    liste.forEach(s => VITRINE.peint(s, 0, 0, true));
    setTimeout(() => liste.forEach(s => { const v = vus.get(s); VITRINE.peint(s, v?.dx, v?.dy); }), ms);
  };
  bureau.addEventListener("pointermove", e => { souris = { x: e.clientX, y: e.clientY }; rafR = rafR || requestAnimationFrame(regarde); });
  bureau.addEventListener("pointerleave", () => { souris = null; rafR = rafR || requestAnimationFrame(regarde); });
  setInterval(() => { if (vit()) clin(sps, 130); }, 4300);

  /* ---------- Téléphone : la porte Core change de thème au doigt ou au bouton ---------- */
  const porte = document.querySelector(".p-core"), copie = porte.querySelector(".vg"), suivant = document.querySelector(".p-theme");
  suivant.hidden = false; suivant.addEventListener("click", () => VITRINE.decale(1));
  porte.draggable = false;
  glisse(porte, () => copie.classList.add("tenu"), dx => { copie.style.translate = dx * .6 + "px"; }, (dx, annule) => {
    copie.classList.remove("tenu"); copie.style.translate = "";
    if (!annule && Math.abs(dx) > 30) VITRINE.decale(dx < 0 ? 1 : -1);
  });
})();
