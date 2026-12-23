import { $, esc, url, lien, decoupeH, formeH, calme } from "./outils.js";
import { grille } from "./grille.js";
import { comparateur, activerComparateurs } from "./comparateur.js";
import { carte } from "./carte.js";

const DUREE = 6500;

export function accueil(main, { b, projets, retour }) {
  const a = b.accueil, par = (id) => projets.find((p) => p.id === id);
  const vues = a.ouverture.map((o) => ({ p: par(o.projet), photo: o.photo })).filter((v) => v.p);
  const annees = projets.flatMap((p) => p.annees.match(/\d{4}/g).map(Number));
  const ap = par(a.avantApres);
  main.innerHTML = `
    <section class="une plan ${a.photoPleineLargeur ? "large" : ""}" aria-label="Projets en ouverture">
      <div class="une-texte"><h1>${esc(a.titre)}</h1>
        <div class="legende"><a href=""><b></b><span></span></a>
          <div class="commandes"><button type="button" data-v="-1">Précédent</button><button type="button" data-v="1">Suivant</button><button type="button" class="pause">Pause</button></div>
          <div class="jauge"><i></i></div></div></div>
      <a class="une-photo" href="" tabindex="-1" aria-hidden="true"></a>
    </section>
    <section class="propos"><p>${esc(a.presentation)}</p>
      <dl><div><dt>projets présentés</dt><dd>${projets.length}</dd></div>
      <div><dt>localités</dt><dd>${new Set(projets.map((p) => p.localite)).size}</dd></div>
      <div><dt>du premier au dernier</dt><dd>${Math.min(...annees)}–${Math.max(...annees)}</dd></div></dl></section>
    <div class="bande serre"><h2>Projets choisis</h2><a class="lien" href="projets.html">Voir les ${projets.length} projets</a></div>
    <div class="mosaique"></div>
    ${ap?.avantApres?.length ? `<section class="temoin"><div><h2>Avant, après</h2><p><b>${esc(ap.titre)}, ${esc(ap.annees)}</b><br>${esc(ap.resume)}</p><p><a class="lien" href="${lien(ap)}">Voir le projet</a></p>${formeH}</div>${comparateur(ap, ap.avantApres[0])}</section>` : ""}
    <div class="bande"><h2>À travers le Luxembourg</h2><a class="lien" href="projets.html?vue=carte">Ouvrir la carte</a></div>
    <section class="zone-carte"></section>`;

  grille($(".mosaique"), projets.filter((p) => p.accueil));
  activerComparateurs(main);
  carte($(".zone-carte"), projets);

  // Ouverture : chaque photo entre par le H du logo, puis les vides du H se referment.
  const cadre = $(".une-photo"), jauge = $(".jauge i"), pause = $(".pause");
  let i = -1, course = null, arret = calme(), vivant = true;
  const relancer = () => {
    course?.cancel(); course = null;
    pause.textContent = arret ? "Lecture" : "Pause";
    if (arret || vues.length < 2) return;
    course = jauge.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: DUREE });
    course.onfinish = () => montrer(i + 1);
    if (document.hidden) course.pause();
  };
  async function montrer(n, premiere) {
    i = (n + vues.length) % vues.length;
    const moi = i, v = vues[i], img = new Image();
    img.src = url(v.p, v.photo); img.alt = "";
    await img.decode().catch(() => {});
    if (!vivant || moi !== i) return;
    const anciennes = [...cadre.children];
    cadre.append(img); cadre.href = lien(v.p); cadre.dataset.projet = v.p.id;
    const t = $(".legende a"); t.href = lien(v.p); $("b", t).textContent = v.p.titre; $("span", t).textContent = `${v.p.resume}, ${v.p.annees}`;
    if (!calme() && !(premiere && retour)) {
      const H = decoupeH(10.75, 8);
      const anim = img.animate([
        { clipPath: decoupeH(0, 0), offset: 0, easing: "cubic-bezier(.3,0,.1,1)" },
        { clipPath: H, offset: 0.36 }, { clipPath: H, offset: 0.5, easing: "cubic-bezier(.6,0,.1,1)" },
        { clipPath: decoupeH(50, 50), offset: 1 }], { duration: premiere ? 2100 : 1700 });
      t.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: premiere ? 500 : 0, fill: "backwards", easing: "ease-out" });
      anim.finished.then(() => anciennes.forEach((x) => x.remove())).catch(() => {});
    } else anciennes.forEach((x) => x.remove());
    relancer();
    new Image().src = url(vues[(i + 1) % vues.length].p, vues[(i + 1) % vues.length].photo);
  }
  $(".commandes").onclick = (e) => {
    if (e.target.dataset.v) { arret = true; montrer(i + +e.target.dataset.v); }
    if (e.target === pause) { arret = !arret; relancer(); }
  };
  const visible = () => document.hidden ? course?.pause() : course?.play();
  document.addEventListener("visibilitychange", visible);
  montrer(0, true);
  return () => { vivant = false; course?.cancel(); document.removeEventListener("visibilitychange", visible); };
}
