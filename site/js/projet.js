import { $, esc, url, lien, couverture, types, formeH } from "./outils.js";
import { mosaique } from "./mosaique.js";
import { grille } from "./grille.js";
import { visionneuse, visionneuseHTML } from "./visionneuse.js";
import { comparateur, activerComparateurs } from "./comparateur.js";

// « - » en début de ligne : puce. « : » en fin de ligne : intertitre. Sinon : paragraphe.
function recit(lignes) {
  let html = "", liste = false;
  for (const l of lignes) {
    const puce = /^- ?/.test(l);
    if (puce !== liste) html += puce ? "<ul>" : "</ul>";
    liste = puce;
    html += puce ? `<li>${esc(l.replace(/^- ?/, ""))}</li>` : /:$/.test(l) ? `<h2>${esc(l.replace(/\s*:$/, ""))}</h2>` : `<p>${esc(l)}</p>`;
  }
  return html + (liste ? "</ul>" : "");
}

export function projet(main, { b, projets }) {
  const i = projets.findIndex((p) => p.id === new URLSearchParams(location.search).get("id"));
  if (i < 0) {
    main.innerHTML = `<div class="message"><h1>Projet introuvable</h1><p><a class="lien" href="projets.html">Voir tous les projets</a></p></div>`;
    return;
  }
  const p = projets[i], n = projets.length;
  const suivant = projets[(i + 1) % n], avant = projets[(i - 1 + n) % n];
  document.title = `${p.titre} – ${b.nom}`;
  $('meta[name="description"]').content = p.resume;
  // Proches : même type, dates les plus voisines.
  const an = (x) => +x.annees.slice(-4);
  const proches = projets.filter((x) => x !== p && x !== suivant && types(x).some((t) => types(p).includes(t)))
    .sort((x, y) => Math.abs(an(x) - an(p)) - Math.abs(an(y) - an(p))).slice(0, 4);
  const infos = [["Type", types(p).join(", ")], ["Années", p.annees], ["Situation", p.lieu], ["Maître d’ouvrage", p.maitreOuvrage?.replaceAll("/", " / ")], ["Crédit", p.credit]];
  const ordre = [couverture(p), ...p.photos.filter((f) => f !== couverture(p))];
  const bouton = (f, k, c = "") => `<button type="button" class="photo ${c}" data-k="${k}" aria-label="Agrandir la photo ${k + 1}"><img src="${esc(url(p, f))}" alt="${esc(p.titre)}, photo ${k + 1}" decoding="async"></button>`;
  main.innerHTML = `
    <article>
      <div class="projet plan"><div><h1>${esc(p.titre)}</h1><p>${esc(p.resume)}</p>
        <dl>${infos.filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
        ${bouton(ordre[0], 0, "tete " + esc(p.format))}</div>
      <div class="mosaique galerie">${ordre.slice(1).map((f, k) => bouton(f, k + 1)).join("")}</div>
      ${p.avantApres?.length ? `<div class="bande"><h2>Avant, après</h2></div><div class="paires">${p.avantApres.map((x) => comparateur(p, x)).join("")}</div>` : ""}
      ${p.texte?.length ? `<div class="recit">${formeH}<div>${recit(p.texte)}</div></div>` : ""}
    </article>
    <a class="suivant" href="${lien(suivant)}" data-projet="${esc(suivant.id)}">
      <span class="suivant-texte"><small>Projet suivant</small><b>${esc(suivant.titre)}</b><span>${esc(suivant.resume)}, ${esc(suivant.annees)}</span></span>
      <span class="fenetre"><img src="${esc(url(suivant, couverture(suivant)))}" alt="" loading="lazy"></span></a>
    <div class="bande"><h2>Projets proches</h2><a class="lien" href="${lien(avant)}">Projet précédent : ${esc(avant.titre)}</a></div>
    <div class="mosaique proches"></div>
    ${visionneuseHTML}`;

  const ouvrir = visionneuse($("dialog"), p, ordre);
  $("article").addEventListener("click", (e) => { const f = e.target.closest(".photo"); if (f) ouvrir(+f.dataset.k); });
  activerComparateurs(main);
  // Ici on respecte les proportions exactes de chaque photo.
  const m = $(".galerie"), t = [...m.children];
  const poser = () => mosaique(m, t, t.map((x) => { const g = $("img", x); return g.naturalWidth ? g.naturalWidth / g.naturalHeight : 1.49; }));
  poser();
  Promise.all(t.map((x) => $("img", x).decode().catch(() => {}))).then(() => m.isConnected && poser());
  grille($(".proches"), proches);
}
