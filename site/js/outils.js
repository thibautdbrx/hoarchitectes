// Petits outils partagés par toutes les pages.
export const $ = (s, p = document) => p.querySelector(s);
export const $$ = (s, p = document) => [...p.querySelectorAll(s)];
export const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const tel = (t) => t.replace(/[^+\d]/g, "");
export const url = (p, photo) => `photos/${encodeURIComponent(p.id)}/${encodeURIComponent(photo)}`;
export const lien = (p) => `projet.html?id=${encodeURIComponent(p.id)}`;
export const couverture = (p) => p.couverture || p.photos[0];
export const types = (p) => [p.categorie].flat();
export const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Le H du logo, tracé en contour.
export const formeH = '<svg class="forme" viewBox="-1.5 -1.5 96 65" aria-hidden="true"><path pathLength="1" stroke-width="2" d="M0 0h10v26h73V0h10v62H83V36H10v26H0z"/></svg>';

// Le même H en découpe : p = largeur des montants, b = demi-épaisseur de la barre (en %).
// À 50/50 les vides se referment et la découpe devient le rectangle entier.
export const decoupeH = (p, b) => {
  const q = 100 - p, h = 50 - b, l = 50 + b;
  return `polygon(0% 0%, ${p}% 0%, ${p}% ${h}%, ${q}% ${h}%, ${q}% 0%, 100% 0%, 100% 100%, ${q}% 100%, ${q}% ${l}%, ${p}% ${l}%, ${p}% 100%, 0% 100%)`;
};
