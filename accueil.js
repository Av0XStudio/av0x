// Av0X — page Core, aussi chargé par Impact et Edge pour la pause : pose les classes (intro, pause), repère « Ton dernier choix », bouton pause, sortie animée au clic.
// La page marche sans ce fichier (deux vrais liens, partage 50/50 fixe) ; ici on ne fait qu'ajouter du mouvement.
// Le survol 55/45 est en CSS pur (accueil.css) : aucun suivi de la souris.
(() => {
  /* ===== RÉGLAGES (à ajuster ici) ===== */
  const S = 1;                       // multiplicateur de durée : 2 = deux fois plus lent, .5 = rapide
  const SORTIE_MS = 520 * S;         // délai avant de changer de page au clic (la moitié choisie envahit l'écran)
  const ANIM = "av0x-anim", CHOIX = "av0x-choix";

  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  // Exécuté dans <head> : pose les classes avant le premier affichage (pas de saut visuel)
  doc.classList.add("js");
  const off = !reduce && lire(ANIM) === "off";
  if (off) doc.classList.add("anim-off");
  // intro-on reste posée même en pause : .anim-off coupe tout, et « reprendre » relance les animations sans recharger
  if (!reduce) { doc.classList.add("intro-on"); doc.style.setProperty("--s", S); }

  document.addEventListener("DOMContentLoaded", () => {
    const choices = document.querySelector(".choices"), cards = [...document.querySelectorAll(".choice")];

    // Dernier choix : simple repère visuel (texte), jamais une redirection
    const last = cards.find(c => c.dataset.c === lire(CHOIX));
    if (last) {
      const tag = document.createElement("p");
      tag.className = "c-last"; tag.textContent = "Ton dernier choix";
      last.querySelector(".c-k").after(tag);
    }

    // Clic : on retient le choix, la moitié choisie envahit l'écran, puis la page change.
    // Ctrl/Cmd/Maj/clic milieu : comportement normal du navigateur (nouvel onglet).
    cards.forEach(card => card.querySelector("h2 a").addEventListener("click", e => {
      ecrire(CHOIX, card.dataset.c);
      if (reduce || doc.classList.contains("anim-off") || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      if (matchMedia("(max-width:859px)").matches) return;     // empilé : pas de découpe à animer
      e.preventDefault(); const href = e.currentTarget.href;   // currentTarget est vide dans le setTimeout
      choices.classList.add(card.dataset.c === "pro" ? "sort-pro" : "sort-gaming");
      setTimeout(() => { location.href = href; }, SORTIE_MS);
    }));
    // Retour arrière (cache du navigateur) : on retrouve l'accueil intact
    addEventListener("pageshow", e => { if (e.persisted) choices?.classList.remove("sort-pro", "sort-gaming"); });

    // Bouton pause (WCAG 2.2.2) : les reflets et le néon bouclent ; préférence partagée avec les autres pages
    const btn = document.getElementById("animBtn");
    const libelle = v => { btn.setAttribute("aria-pressed", v); btn.textContent = v ? "▶ Animations" : "❚❚ Animations"; };
    if (btn && !reduce) {
      btn.hidden = false; btn.setAttribute("aria-label", "Pause des animations"); libelle(off);
      btn.addEventListener("click", () => {
        const v = !doc.classList.contains("anim-off");
        doc.classList.toggle("anim-off", v); libelle(v); ecrire(ANIM, v ? "off" : "on");
      });
    }
  });
})();
