import { mosaique, ratioDe } from "./mosaique.js";
import { esc, url, lien, couverture } from "./outils.js";

export function grille(conteneur, liste) {
  conteneur.innerHTML = liste.map((p, i) => `
    <a class="tuile" href="${lien(p)}" data-projet="${esc(p.id)}">
      <img src="${esc(url(p, couverture(p)))}" alt="" decoding="async" ${i > 4 ? 'loading="lazy"' : ""}>
      <span class="etiquette"><b>${esc(p.titre)}</b><span>${esc(p.annees)}</span><span class="plus"><span>${esc(p.resume)}</span></span></span>
    </a>`).join("");
  const tuiles = [...conteneur.children];
  mosaique(conteneur, tuiles, liste.map((p) => ratioDe(p.format)));
}
