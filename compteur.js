// Page Av0X Core : total des téléchargements des setups Windows, lu en direct sur GitHub.
// GitHub en panne, limite atteinte ou JS coupé : la ligne reste vide et invisible, rien d'autre ne change.
// shortcut: lit les 100 dernières versions seulement, ajouter la pagination au-delà.
fetch("https://api.github.com/repos/Av0XStudio/av0x/releases?per_page=100")
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(versions => {
    const total = versions.flatMap(v => v.assets).filter(a => a.name.endsWith(".exe")).reduce((n, a) => n + a.download_count, 0);
    if (!total) return;
    const p = document.getElementById("compteur");
    p.querySelector("b").textContent = total.toLocaleString("fr-FR");
    p.classList.add("pret");
  })
  .catch(() => {});
