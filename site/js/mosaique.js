// Mosaïque sans trous. Chaque bloc est fait de colonnes ; une colonne empile une ou plusieurs photos.
// On cherche la hauteur commune qui fait tomber le bloc exactement sur la largeur disponible.
const RATIOS = { paysage: 1.49, carre: 1, portrait: 0.66 };
const CYCLES = {
  large: [[1, 2, 2], [1, 1, 1, 1], [2, 2, 1], [2, 1, 2]],
  moyen: [[1, 2], [1, 1], [2, 1]],
  petit: [[1], [1, 1]],
};
const FINS = { 1: [1], 2: [1, 1], 3: [1, 1, 1], 4: [2, 1, 1], 5: [1, 2, 2], 6: [2, 1, 1, 2], 7: [2, 1, 2, 2] };

function modele(taille, reste, i) {
  if (taille === "large" && reste <= 7) return FINS[reste];
  if (taille === "moyen") {
    if (reste === 4 || reste === 2) return [1, 1];
    if (reste === 1) return [1];
  }
  const c = CYCLES[taille];
  const m = c[i % c.length];
  return m.reduce((a, b) => a + b) <= reste ? m : [1];
}

export function mosaique(conteneur, tuiles, ratios) {
  const joint = 6;
  function placer() {
    const L = conteneur.clientWidth;
    if (!L) return;
    const taille = L >= 900 ? "large" : L >= 560 ? "moyen" : "petit";
    let n = 0, y = 0, bloc = 0;
    while (n < tuiles.length) {
      let k = n;
      const cols = modele(taille, tuiles.length - n, bloc++).map((nb) => {
        const ids = Array.from({ length: nb }, () => k++);
        return { ids, inv: ids.reduce((s, i) => s + 1 / ratios[i], 0), vide: joint * (nb - 1) };
      });
      const somme = cols.reduce((s, c) => s + 1 / c.inv, 0);
      const pertes = cols.reduce((s, c) => s + c.vide / c.inv, 0);
      let h = (L - joint * (cols.length - 1) + pertes) / somme;
      // Une photo seule en fin de mosaïque reste pleine largeur, mais pas plus haute que l'écran.
      const max = innerHeight * 0.9;
      const seule = cols.length === 1 && h > max && taille !== "petit";
      if (seule) h = max;
      let x = 0;
      for (const c of cols) {
        const w = seule ? L : (h - c.vide) / c.inv;
        let yy = y;
        for (const i of c.ids) {
          const hh = seule ? h : w / ratios[i];
          Object.assign(tuiles[i].style, { left: x + "px", top: yy + "px", width: w + "px", height: hh + "px" });
          yy += hh + joint;
        }
        x += w + joint;
      }
      y += h + joint;
      n = k;
    }
    conteneur.style.height = Math.max(0, y - joint) + "px";
  }
  conteneur._obs?.disconnect();
  conteneur._obs = new ResizeObserver(placer);
  conteneur._obs.observe(conteneur);
  placer();
}
export const ratioDe = (format) => RATIOS[format] ?? RATIOS.paysage;
