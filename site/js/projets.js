import { $, $$, esc, url, lien, couverture, types } from "./outils.js";
import { grille } from "./grille.js";
import { carte } from "./carte.js";

const VUES = { mosaique: "Mosaïque", liste: "Liste", carte: "Carte" };

export function listeProjets(main, { projets }) {
  const cats = ["Tous", ...new Set(projets.flatMap(types))];
  const q = new URLSearchParams(location.search);
  let type = cats.includes(q.get("type")) ? q.get("type") : "Tous";
  let vue = VUES[q.get("vue")] ? q.get("vue") : "mosaique";
  let fin = null;
  main.innerHTML = `<div class="bande haut"><h1>Projets</h1><div class="reglages">
      <div class="filtres" role="group" aria-label="Type de projet">${cats.map((c) => `<button type="button" data-type="${esc(c)}">${esc(c)}<sup>${projets.filter((p) => c === "Tous" || types(p).includes(c)).length}</sup></button>`).join("")}</div>
      <div class="filtres" role="group" aria-label="Affichage">${Object.entries(VUES).map(([k, n]) => `<button type="button" data-vue="${k}">${n}</button>`).join("")}</div>
    </div></div><div class="resultat"></div>`;

  function rendre() {
    fin?.(); fin = null;
    $$("[data-type]", main).forEach((x) => x.setAttribute("aria-pressed", x.dataset.type === type));
    $$("[data-vue]", main).forEach((x) => x.setAttribute("aria-pressed", x.dataset.vue === vue));
    const l = projets.filter((p) => type === "Tous" || types(p).includes(type)), z = $(".resultat");
    if (vue === "mosaique") {
      z.innerHTML = '<div class="mosaique"></div>';
      grille(z.firstChild, l);
    } else if (vue === "carte") {
      z.innerHTML = '<section class="zone-carte"></section>';
      carte(z.firstChild, l);
    } else fin = tableau(z, l);
  }
  main.onclick = (e) => {
    const x = e.target.closest?.(".filtres button");
    if (!x) return;
    if (x.dataset.type) type = x.dataset.type; else vue = x.dataset.vue;
    const n = new URLSearchParams();
    if (type !== "Tous") n.set("type", type);
    if (vue !== "mosaique") n.set("vue", vue);
    history.replaceState(history.state, "", "projets.html" + (n.size ? "?" + n : ""));
    document.startViewTransition ? document.startViewTransition(rendre) : rendre();
  };
  rendre();
  return () => { fin?.(); main.onclick = null; };
}

function tableau(z, l) {
  z.innerHTML = `<ol class="index">${l.map((p) => `<li><a href="${lien(p)}" data-projet="${esc(p.id)}" data-photo="${esc(url(p, couverture(p)))}">
    <b>${esc(p.titre)}</b><span>${esc(p.resume)}</span><span class="cat">${esc(types(p).join(", "))}</span><span class="an">${esc(p.annees)}</span></a></li>`).join("")}</ol><img class="suiveur" alt="" hidden>`;
  // La photo du projet survolé accompagne le curseur.
  const im = $(".suiveur", z), ol = $(".index", z);
  let x = 0, y = 0, cx = 0, cy = 0, boucle = 0;
  const glisse = () => {
    cx += (x - cx) * 0.16; cy += (y - cy) * 0.16;
    im.style.transform = `translate(${cx}px,${cy}px)`;
    boucle = im.hidden ? 0 : requestAnimationFrame(glisse);
  };
  ol.onpointermove = (e) => {
    if (e.pointerType !== "mouse") return;
    const a = e.target.closest("a"); if (!a) return;
    x = Math.min(e.clientX + 28, innerWidth - 340); y = e.clientY + 340 < innerHeight ? e.clientY + 34 : e.clientY - 334;
    if (im.dataset.p !== a.dataset.photo) { im.dataset.p = a.dataset.photo; im.src = a.dataset.photo; }
    if (im.hidden) { cx = x; cy = y; im.hidden = false; }
    if (!boucle) glisse();
  };
  ol.onpointerleave = () => { im.hidden = true; };
  return () => { im.hidden = true; cancelAnimationFrame(boucle); };
}
