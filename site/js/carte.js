import { $, $$, esc, url, lien, couverture } from "./outils.js";

let pays;
const RAPPORT = Math.cos((49.8 * Math.PI) / 180);

// Carte dessinée par le site : aucun service extérieur, donc aucun cookie.
export async function carte(conteneur, projets) {
  pays ??= await (await fetch("data/luxembourg.json")).json();
  const lieux = new Map();
  for (const p of projets) {
    if (p.position?.length !== 2) continue;
    if (!lieux.has(p.localite)) lieux.set(p.localite, { nom: p.localite, pos: p.position, projets: [] });
    lieux.get(p.localite).projets.push(p);
  }
  const L = [...lieux.values()].sort((a, b) => b.pos[0] - a.pos[0]);
  const xs = pays.contour.map((c) => c[0] * RAPPORT), ys = pays.contour.map((c) => -c[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), k = 100 / (Math.max(...ys) - y0), w = (Math.max(...xs) - x0) * k;
  const place = ([lat, lon]) => ({ x: (lon * RAPPORT - x0) * k, y: (-lat - y0) * k });
  const pts = L.map((l) => place(l.pos));
  // Les localités voisines sont légèrement écartées pour rester cliquables.
  const ecart = 3.5;
  for (let t = 0; t < 80; t++) for (let i = 0; i < pts.length; i++) for (let j = 0; j < i; j++) {
    const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = Math.hypot(dx, dy) || 0.01;
    if (d < ecart) { const m = (ecart - d) / 2 / d; pts[i].x += dx * m; pts[i].y += dy * m; pts[j].x -= dx * m; pts[j].y -= dy * m; }
  }
  const trace = xs.map((x, i) => `${i ? "L" : "M"}${((x - x0) * k).toFixed(2)} ${((ys[i] - y0) * k).toFixed(2)}`).join("") + "Z";
  conteneur.innerHTML = `<div class="pays">
      <div class="contour" style="aspect-ratio:${w.toFixed(2)}/100">
        <svg viewBox="-.5 -.5 ${(w + 1).toFixed(2)} 101" preserveAspectRatio="none" aria-hidden="true"><path d="${trace}" pathLength="1"/></svg>
        ${L.map((l, i) => {
          const style = `style="left:${(pts[i].x / w * 100).toFixed(2)}%;top:${pts[i].y.toFixed(2)}%"`, n = l.projets.length;
          return n === 1
            ? `<a class="point" data-i="${i}" ${style} href="${lien(l.projets[0])}" aria-label="${esc(l.nom)}, ${esc(l.projets[0].resume)}"><span>${esc(l.nom)}</span></a>`
            : `<button type="button" class="point" data-i="${i}" ${style} aria-expanded="false" aria-label="${esc(l.nom)}, ${n} projets"><span>${esc(l.nom)}</span></button><div class="choix" data-pour="${i}" hidden></div>`;
        }).join("")}
      </div>
      <div class="apercu" aria-live="polite"></div>
      <p class="source">Contour du pays : © <a class="lien" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>. Projets situés au niveau de la localité.</p>
    </div>`;
  const fermer = () => $$(".choix:not([hidden])", conteneur).forEach((c) => { c.hidden = true; c.previousElementSibling.setAttribute("aria-expanded", "false"); });
  // Plusieurs projets au même endroit : la liste s'ouvre contre le point, sans sortir de la carte.
  const proposer = (b) => {
    const i = +b.dataset.i, c = b.nextElementSibling, ouvert = !c.hidden;
    fermer();
    if (ouvert) return;
    const x = pts[i].x / w * 100, y = pts[i].y, haut = y > 70;
    c.innerHTML = L[i].projets.map((p) => `<a href="${lien(p)}">${esc(p.resume)}<small>${esc(p.annees)}</small></a>`).join("");
    c.style.cssText = `left:${x}%;translate:-${x}% ${haut ? "-100%" : "0"};top:calc(${y}% ${haut ? "-" : "+"} 16px)`;
    c.hidden = false;
    b.setAttribute("aria-expanded", "true");
  };
  const choisir = (i) => {
    const l = L[i], p = l.projets[0], boite = $(".apercu", conteneur);
    if (boite.dataset.i === String(i)) return;
    boite.dataset.i = i;
    fermer();
    $$(".point", conteneur).forEach((b, j) => b.classList.toggle("actif", j === i));
    boite.innerHTML = `<a class="vue" href="${lien(p)}" data-projet="${esc(p.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(url(p, couverture(p)))}" alt=""></a>
      <h3>${esc(l.nom)}</h3><ul>${l.projets.map((x) => `<li><a href="${lien(x)}" data-photo="${esc(url(x, couverture(x)))}"><span>${esc(x.resume)}</span><small>${esc(x.annees)}</small></a></li>`).join("")}</ul>`;
    // Plusieurs projets au même endroit : l'image suit le lien survolé.
    $$("li a", boite).forEach((a) => ["mouseenter", "focus"].forEach((e) => a.addEventListener(e, () => {
      const v = $(".vue", boite); v.href = a.href; $("img", v).src = a.dataset.photo;
    })));
  };
  // Souris et clavier : le point ouvre le projet. Au doigt, un premier appui montre l'aperçu, le second ouvre.
  let doigt = false, dejaVu = false;
  for (const b of $$(".point", conteneur)) {
    for (const e of ["mouseenter", "focus"]) b.addEventListener(e, () => choisir(+b.dataset.i));
    b.addEventListener("pointerdown", (e) => { doigt = e.pointerType === "touch"; dejaVu = b.classList.contains("actif"); });
    b.addEventListener("click", (e) => {
      choisir(+b.dataset.i);
      if (b.nextElementSibling?.matches(".choix")) proposer(b);
      else if (doigt && !dejaVu) e.preventDefault();
      doigt = false;
    });
  }
  conteneur.onclick = (e) => { if (!e.target.closest(".point, .choix")) fermer(); };
  conteneur.onkeydown = (e) => {
    const c = e.key === "Escape" && $(".choix:not([hidden])", conteneur);
    if (c) { fermer(); c.previousElementSibling.focus(); }
  };
  if (L.length) choisir(Math.max(0, L.findIndex((l) => l.projets.length === Math.max(...L.map((x) => x.projets.length)))));
  else conteneur.innerHTML = "<p>Aucun projet situé sur la carte.</p>";
}
