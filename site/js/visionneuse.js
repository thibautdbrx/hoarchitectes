import { $, esc, url } from "./outils.js";

export const visionneuseHTML = `<dialog class="visionneuse" aria-label="Photos du projet"><img alt="" draggable="false"><button type="button" class="fermer">Fermer</button>
  <nav><button type="button" data-d="-1">Précédente</button><span aria-live="polite"></span><button type="button" data-d="1">Suivante</button></nav></dialog>`;

export function visionneuse(d, p, photos) {
  let k = 0, x0 = null;
  const img = $("img", d);
  const voir = (x, sens = 0) => {
    k = (x + photos.length) % photos.length;
    img.src = url(p, photos[k]);
    img.alt = `${p.titre}, photo ${k + 1}`;
    if (sens) img.animate([{ opacity: 0, transform: `translateX(${sens * 24}px)` }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.3,0,.1,1)" });
    $("span", d).textContent = `${k + 1} / ${photos.length}`;
    for (const v of [k + 1, k - 1]) new Image().src = url(p, photos[(v + photos.length) % photos.length]);
  };
  d.addEventListener("click", (e) => {
    if (e.target.dataset.d) voir(k + +e.target.dataset.d, +e.target.dataset.d);
    else if (e.target === d || e.target.className === "fermer") d.close();
  });
  d.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") voir(k + 1, 1);
    if (e.key === "ArrowLeft") voir(k - 1, -1);
  });
  d.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
  d.addEventListener("pointerup", (e) => {
    const dx = e.clientX - (x0 ?? e.clientX); x0 = null;
    if (Math.abs(dx) > 50) voir(k + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  return (i) => { voir(i); d.showModal(); };
}
