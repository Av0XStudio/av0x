// Éclat en pixel art au centre d'un élément (clic sur une mascotte, 10 au tir). Rien si les animations sont coupées.
// images/eclat.webp : 15 images de 112 × 108 sur une ligne, 15 par seconde, centre en (56, 64). Dessinée avec pixelFX (MIT).
const ECLAT = el => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("anim-off")) return;
  const b = el.getBoundingClientRect(), d = document.createElement("div");
  d.className = "eclat"; d.setAttribute("aria-hidden", "true");
  d.style.cssText = `position:fixed;z-index:999;pointer-events:none;width:224px;height:216px;left:${Math.round(b.x + b.width / 2 - 112)}px;top:${Math.round(b.y + b.height / 2 - 128)}px;background:url(images/eclat.webp) 0 0/3360px 216px;image-rendering:pixelated`;
  document.body.append(d);
  d.animate({ backgroundPositionX: ["0px", "-3360px"] }, { duration: 1000, easing: "steps(15)" }).onfinish = () => d.remove();
};
