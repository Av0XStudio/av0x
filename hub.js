// Av0X Studio : accueil. Parallaxe du X, braises, apparitions au défilement, mini-démo Core, bouton pause.
// Chargé dans <head> sans defer : pose .anim-off / .rev-on avant le premier affichage (pas de saut visuel).
// Sans ce script la page reste complète et lisible (rien n'est caché, rien ne bouge).
(() => {
  const ANIM = "av0x-anim";                       // même clé que core.html : la préférence est partagée
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let anime = !reduce && lire(ANIM) !== "off";
  doc.classList.toggle("anim-off", !anime);
  if (anime && "IntersectionObserver" in window) doc.classList.add("rev-on");

  document.addEventListener("DOMContentLoaded", () => {
    const $ = s => document.querySelector(s);

    // --- Apparition au défilement + chiffres qui montent ---
    const compte = el => {
      const n = +el.dataset.n, t0 = performance.now(), DUREE = 900;
      const pas = t => {
        const k = Math.min(1, (t - t0) / DUREE);
        el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(pas);
      };
      el.textContent = "0"; requestAnimationFrame(pas);
    };
    if (doc.classList.contains("rev-on")) {
      const obs = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add("vu"); obs.unobserve(e.target);
        if (anime) e.target.querySelectorAll("[data-n]").forEach(compte);
      }), { threshold: .15 });
      document.querySelectorAll(".rev").forEach(el => obs.observe(el));
    }

    // --- Héros : parallaxe, lueur, impulsion au toucher, braises ---
    const scene = $("#xScene"), braises = $(".braises");
    if (scene) {
      let raf = 0, cx = 0, cy = 0;
      const place = () => {
        raf = 0;
        const r = scene.getBoundingClientRect();
        scene.style.setProperty("--px", ((cx - r.left) / r.width * 2 - 1).toFixed(3));
        scene.style.setProperty("--py", ((cy - r.top) / r.height * 2 - 1).toFixed(3));
        scene.style.setProperty("--mx", (cx - r.left) + "px");
        scene.style.setProperty("--my", (cy - r.top) + "px");
      };
      const bouge = e => { if (!anime) return; cx = e.clientX; cy = e.clientY; scene.classList.add("actif"); raf = raf || requestAnimationFrame(place); };
      const repos = () => { scene.classList.remove("actif"); scene.style.setProperty("--px", 0); scene.style.setProperty("--py", 0); };
      scene.addEventListener("pointermove", bouge);
      scene.addEventListener("pointerleave", repos);
      scene.addEventListener("pointercancel", repos);
      scene.addEventListener("pointerdown", e => {
        if (!anime) return;
        bouge(e);
        scene.classList.remove("pulse"); void scene.offsetWidth; scene.classList.add("pulse"); // relance l'onde
      });

      // Laser : un point lumineux parcourt le contour du X (getPointAtLength), avec une traînée (dashoffset) et des étincelles.
      // Toutes les 6 à 8 s, au clic, et une première fois à la fin de l'arrivée du héros (donc après l'intro).
      const svgC = scene.querySelector(".x-contour"), laser = $("#xLaser"), tete = svgC && svgC.querySelector(".tete"), etc = scene.querySelector(".etincelles");
      if (laser && tete && etc && laser.getTotalLength) {
        const L = laser.getTotalLength(), TRAINEE = .14, DUREE = 2000, W = 418, H = 520;
        let enCours = false, visibleHero = true;
        new IntersectionObserver(es => visibleHero = es[0].isIntersecting).observe(scene);
        const etincelle = (x, y) => {
          const e = document.createElement("i"), a = Math.random() * 2 * Math.PI, r = 14 + Math.random() * 34;
          e.style.left = (x / W * 100) + "%"; e.style.top = ((H - y) / H * 100) + "%";   // le tracé est dessiné à l'envers (axe y)
          e.style.setProperty("--dx", Math.cos(a) * r + "px"); e.style.setProperty("--dy", Math.sin(a) * r + "px");
          e.style.setProperty("--d", (.35 + Math.random() * .4) + "s");
          e.style.setProperty("--c", Math.random() < .35 ? "#ffd9a8" : "#ffb224");
          e.addEventListener("animationend", () => e.remove());
          etc.append(e);
        };
        const passe = () => {
          if (enCours || !anime || !visibleHero || document.hidden) return;
          enCours = true; svgC.classList.add("passe");
          const t0 = performance.now(); let dernier = 0;
          const pas = t => {
            const k = Math.min(1, (t - t0) / DUREE), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;  // accélère puis freine
            laser.style.strokeDashoffset = (TRAINEE - e * (1 + TRAINEE)).toFixed(4);
            const pt = laser.getPointAtLength(e * L);
            tete.setAttribute("cx", pt.x); tete.setAttribute("cy", pt.y);
            if (t - dernier > 55 && etc.childElementCount < 40) { dernier = t; etincelle(pt.x, pt.y); }
            if (k < 1 && anime) requestAnimationFrame(pas);
            else { svgC.classList.remove("passe"); laser.style.strokeDashoffset = ""; enCours = false; }
          };
          requestAnimationFrame(pas);
        };
        const boucle = () => { passe(); setTimeout(boucle, 6000 + Math.random() * 2000); };
        let lance = false;
        const demarre = () => { if (lance) return; lance = true; setTimeout(boucle, 400); };
        scene.addEventListener("animationend", demarre, { once: true });   // fin de « x-arrive » : après l'intro
        setTimeout(demarre, 9000);                                           // filet de sécurité
        scene.addEventListener("pointerdown", passe);
      }

      // Braises : directions et tailles au hasard (variables CSS, compatible CSP). Moins nombreuses sur petit écran.
      if (braises) {
        const nb = matchMedia("(max-width:700px)").matches ? 14 : 26;
        for (let i = 0; i < nb; i++) {
          const b = document.createElement("i");
          b.style.setProperty("--x", (18 + Math.random() * 64).toFixed(1) + "%");
          b.style.setProperty("--dx", (Math.random() * 120 - 60).toFixed(0) + "px");
          b.style.setProperty("--t", (2 + Math.random() * 4).toFixed(1) + "px");
          b.style.setProperty("--d", (5 + Math.random() * 5).toFixed(1) + "s");
          b.style.setProperty("--dl", (-Math.random() * 10).toFixed(1) + "s");
          b.style.setProperty("--c", Math.random() < .3 ? "#ffb224" : "#e15501");
          braises.append(b);
        }
        // Pause quand le héros n'est plus à l'écran (économie de batterie)
        new IntersectionObserver(es => braises.classList.toggle("pause", !es[0].isIntersecting)).observe(scene);
      }
    }

    // --- Reconstitution de l'appli Core (vitrine-core.css) : CPU/RAM d'exemple qui bougent, choix Gaming / Pro ---
    // La classe .fx déclenche les animations de vitrine-core.css (entrée, reflet) : posée quand l'encart est visible.
    const pan = $("#pan");
    if (pan) {
      let visible = false;
      const ed = $("#panEd"), ws = pan.querySelectorAll(".ap-w");
      const rejoue = w => { w.classList.remove("fx"); void w.offsetWidth; if (anime) w.classList.add("fx"); };  // relance l'entrée
      ed.hidden = false;
      ed.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        ed.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
        ws.forEach(w => { w.hidden = w.id !== "pan-" + b.dataset.ed; if (!w.hidden) rejoue(w); });
      });
      // Gaming : thèmes de l'appli qui défilent, chacun avec sa mascotte (ThemeDefs.cs), dessinée d'après mascottes.js
      const vg = $("#vg"), vgm = $("#vgMascot"), fxv = vg && vg.querySelector(".vg-fx");
      const themes = [["braise", "Flamèche"], ["cyberpunk", "Titan"], ["neotokyo", "Kitsu"]];
      let ti = 0;
      const dessine = nom => {
        const m = typeof MASCOTS !== "undefined" && MASCOTS.find(x => x.n === nom);
        if (!m || !vgm) return;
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
      if (vg && !reduce) setInterval(() => {
        if (!anime || document.hidden || !visible) return;
        ti = (ti + 1) % themes.length;
        vg.dataset.t = themes[ti][0]; dessine(themes[ti][1]);
        fxv.classList.remove("fade"); void fxv.offsetWidth; fxv.classList.add("fade");   // fondu de l'effet et de la mascotte
      }, 6000);
      const vals = { cpu: [16, 4, 4, 70], ram: [36, 2, 20, 60] };   // départ, amplitude, min, max
      const montre = () => { for (const k in vals) {
        const t = Math.round(vals[k][0]) + " %";
        pan.querySelectorAll('[data-live="' + k + '"]').forEach(el => { el.textContent = t; });
        pan.querySelectorAll('[data-gauge="' + k + '"]').forEach(el => el.style.setProperty("--v", (vals[k][0] / 100).toFixed(2)));
      } };
      montre();
      new IntersectionObserver(es => { visible = es[0].isIntersecting; ws.forEach(w => w.classList.toggle("fx", visible && anime)); }).observe(pan);
      const tic = () => {
        if (anime && visible && !document.hidden) {
          for (const k in vals) { const v = vals[k]; v[0] = Math.min(v[3], Math.max(v[2], v[0] + (Math.random() - .5) * v[1] * 2)); }
          montre();
        }
        setTimeout(tic, 1400);
      };
      setTimeout(tic, 1400);
    }

    // --- Bouton pause (WCAG 2.2.2) ---
    const btn = $("#animBtn");
    if (btn && !reduce) {
      const libelle = () => { btn.setAttribute("aria-pressed", !anime); btn.textContent = anime ? "❚❚ Animations" : "▶ Animations"; };
      btn.hidden = false; btn.setAttribute("aria-label", "Pause des animations"); libelle();
      btn.addEventListener("click", () => {
        anime = !anime; doc.classList.toggle("anim-off", !anime); ecrire(ANIM, anime ? "on" : "off");
        if (!anime) { doc.classList.remove("rev-on"); document.querySelectorAll(".rev").forEach(el => el.classList.add("vu")); }
        libelle();
      });
    }
  });
})();
