import { $, esc, url } from "./outils.js";

// Avant / après : un curseur natif couvre l'image, donc souris, doigt et clavier fonctionnent.
export const comparateur = (p, paire) => `
  <figure class="comparateur" style="--p:50%">
    <img src="${esc(url(p, paire.apres))}" alt="${esc(p.titre)}, après travaux" loading="lazy">
    <img class="avant" src="${esc(url(p, paire.avant))}" alt="${esc(p.titre)}, avant travaux" loading="lazy">
    <span class="mot a">Avant</span><span class="mot b">Après</span><i></i>
    <input type="range" min="0" max="100" value="50" aria-label="Comparer avant et après travaux">
  </figure>`;

export function activerComparateurs(racine) {
  for (const c of racine.querySelectorAll(".comparateur")) {
    const r = $("input", c);
    r.addEventListener("input", () => { c.classList.add("touche"); c.style.setProperty("--p", r.value + "%"); });
  }
}
