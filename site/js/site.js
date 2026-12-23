// Point d'entrée : charge les deux JSON, dessine le cadre et change de page sans recharger.
import { $, esc, tel, formeH, calme } from "./outils.js";
import * as cookies from "./cookies.js";
import { accueil } from "./accueil.js";
import { listeProjets } from "./projets.js";
import { projet } from "./projet.js";
import { contact, mentions } from "./bureau.js";

const PAGES = {
  "index.html": { f: accueil, titre: "" }, "projets.html": { f: listeProjets, titre: "Projets" }, "projet.html": { f: projet, titre: "Projet" },
  "contact.html": { f: contact, titre: "Contact" }, "mentions-legales.html": { f: mentions, titre: "Mentions légales" },
};
const nomDe = (u) => u.pathname.split("/").pop() || "index.html";
const dossier = (u) => u.pathname.replace(/[^/]*$/, "");
const main = $("main");
let b, projets, nettoyer, ici = new URL(location.href);

async function charger(nom) {
  const r = await fetch(`data/${nom}.json`);
  if (!r.ok) throw new Error(`data/${nom}.json est introuvable.`);
  try { return JSON.parse(await r.text()); }
  catch (e) { throw new Error(`data/${nom}.json contient une erreur de saisie (souvent une virgule ou un guillemet). Détail : ${e.message}`); }
}

function cadre() {
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="saut" href="#contenu">Aller au contenu</a>
    <header class="entete">
      <a href="index.html"><img src="img/logo-ho-architectes.png" width="171" height="104" alt="${esc(b.nom)}, accueil"></a>
      <nav class="nav" aria-label="Navigation principale"><a href="projets.html">Projets</a><a href="contact.html">Contact</a></nav>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer><section class="appel"><div><h2>Parlons de votre projet</h2>
        <p><a class="lien" href="mailto:${esc(b.email)}">${esc(b.email)}</a><br><a class="lien" href="tel:${esc(tel(b.telephone))}">${esc(b.telephone)}</a></p>
        <p>${b.adresse.map(esc).join("<br>")}</p></div>${formeH}</section>
      <div class="pied"><span>© ${esc(b.nom)}${b.maquette?.texte ? `<br>${esc(b.maquette.texte)} <a class="lien" href="${esc(b.maquette.lien)}">${esc(b.maquette.lien.replace(/^https?:\/\/(www\.)?/, ""))}</a>` : ""}</span>
      <a href="mentions-legales.html">Mentions légales</a>
      <button type="button" id="gerer">Gérer les cookies</button></div></footer>`);
  $("#gerer").onclick = () => cookies.ouvrir(true);
  // L'en-tête défile avec la page. Une version réduite revient seulement quand on remonte ;
  // l'échange se fait hors de l'écran, sans décaler le contenu.
  const e = $(".entete"), logo = $("img", e);
  let y0 = scrollY;
  const reduire = (oui) => {
    e.style.marginBottom = "";
    const h = e.offsetHeight;
    e.classList.toggle("flottant", oui);
    if (oui) e.style.marginBottom = h - e.offsetHeight + "px";
    else if (!calme()) logo.animate([{ transform: "scale(.61)" }, { transform: "none" }], { duration: 260, easing: "ease-out" });
  };
  addEventListener("scroll", () => {
    const y = scrollY, petit = e.classList.contains("flottant");
    if (!petit && y > e.offsetHeight) reduire(true);
    else if (petit && y <= 2) reduire(false);
    if (Math.abs(y - y0) > 3 || y <= 2) {
      e.classList.toggle("visible", y < y0 || e.matches(":focus-within"));
      y0 = y;
    }
  }, { passive: true });
  e.addEventListener("focusin", () => e.classList.add("visible"));
}

function rendre(retour) {
  nettoyer?.();
  const nom = nomDe(ici), page = PAGES[nom] ?? PAGES["index.html"];
  document.title = page.titre ? `${page.titre} – ${b.nom}` : b.nom;
  document.body.dataset.page = nom.replace(".html", "");
  for (const a of document.querySelectorAll(".nav a")) {
    const actif = a.getAttribute("href") === nom || (nom === "projet.html" && a.getAttribute("href") === "projets.html");
    actif ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
  }
  main.onclick = null;
  nettoyer = page.f(main, { b, projets, retour });
}

// La photo cliquée devient la photo d'en-tête du projet, et inversement au retour.
async function aller(u, { source = null, retour = false, y = 0 } = {}) {
  const quitte = ici; ici = u;
  const image = source?.closest?.("[data-projet]")?.querySelector("img");
  const changer = async () => {
    rendre(retour);
    const cible = u.hash && document.getElementById(u.hash.slice(1));
    cible ? cible.scrollIntoView() : scrollTo(0, y);
    let arrivee = null;
    if (nomDe(u) === "projet.html") arrivee = $(".tete img");
    else if (retour && nomDe(quitte) === "projet.html") {
      const id = new URLSearchParams(quitte.search).get("id");
      arrivee = $(`.tuile[data-projet="${CSS.escape(id ?? "")}"] img`);
      const r = arrivee?.getBoundingClientRect();
      if (r && (r.bottom < 0 || r.top > innerHeight)) arrivee = null;
    }
    if (arrivee && (image || retour)) {
      await Promise.race([arrivee.decode().catch(() => {}), new Promise((f) => setTimeout(f, 350))]);
      arrivee.style.viewTransitionName = "photo";
    }
    return arrivee;
  };
  if (!document.startViewTransition || calme()) await changer();
  else {
    if (image) image.style.viewTransitionName = "photo";
    else if (retour && nomDe(quitte) === "projet.html" && $(".tete img")) $(".tete img").style.viewTransitionName = "photo";
    let arrivee;
    const t = document.startViewTransition(async () => { arrivee = await changer(); });
    await t.finished.catch(() => {});
    if (arrivee) arrivee.style.viewTransitionName = "";
  }
  if (!retour) { const h = $("h1", main); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
}

function navigation() {
  history.scrollRestoration = "manual";
  const noter = () => history.replaceState({ y: scrollY }, "");
  let t; addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(noter, 120); }, { passive: true });
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const u = new URL(a.href);
    if (u.origin !== location.origin || dossier(u) !== dossier(ici) || !PAGES[nomDe(u)]) return;
    if (u.hash && nomDe(u) === nomDe(ici) && u.search === ici.search) return;
    e.preventDefault(); clearTimeout(t); noter();
    if (u.href === location.href) return scrollTo({ top: 0, behavior: calme() ? "auto" : "smooth" });
    history.pushState({ y: 0 }, "", u);
    aller(u, { source: a });
  });
  addEventListener("popstate", (e) => {
    clearTimeout(t);
    const u = new URL(location.href);
    if (u.pathname === ici.pathname && u.search === ici.search) { ici = u; return; }
    aller(u, { retour: true, y: e.state?.y ?? 0 });
  });
}

try {
  [b, projets] = await Promise.all([charger("bureau"), charger("projets")]);
  cadre();
  cookies.demarrer(b);
  rendre(false);
  navigation();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  else if (history.state?.y) scrollTo(0, history.state.y);
} catch (e) {
  console.error(e);
  main.innerHTML = `<div class="message"><h1>Le site n’a pas pu se charger</h1><p>${esc(e.message)}</p></div>`;
}
