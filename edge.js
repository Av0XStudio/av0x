// Page Xeneon Edge : version et lien du .zip.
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
