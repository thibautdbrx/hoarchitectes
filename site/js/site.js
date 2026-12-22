import { mosaique, ratioDe } from "./mosaique.js";
import * as cookies from "./cookies.js";

const $ = (s, p = document) => p.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tel = (t) => t.replace(/[^+\d]/g, "");
const page = document.body.dataset.page;
const main = $("main");
const url = (p, photo) => `photos/${encodeURIComponent(p.id)}/${encodeURIComponent(photo)}`;
const lien = (p) => `projet.html?id=${encodeURIComponent(p.id)}`;
const couverture = (p) => p.couverture || p.photos[0];

// Les deux lettres du logo, tracées en contour.
const formeO = '<svg class="forme" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.5" pathLength="1" stroke-width="3"/></svg>';
const formeH = '<svg class="forme" viewBox="-1.5 -1.5 96 65" aria-hidden="true"><path pathLength="1" stroke-width="2" d="M0 0h10v26h73V0h10v62H83V36H10v26H0z"/></svg>';

async function charger(nom) {
  const r = await fetch(`data/${nom}.json`, { cache: "no-cache" });
  if (!r.ok) throw new Error(`data/${nom}.json est introuvable.`);
  try { return JSON.parse(await r.text()); }
  catch (e) { throw new Error(`data/${nom}.json contient une erreur de saisie (souvent une virgule ou un guillemet). Détail : ${e.message}`); }
}

function cadre(b) {
  const actif = (p) => (p.includes(page) ? 'aria-current="page"' : "");
  document.body.insertAdjacentHTML("afterbegin", `
    <a class="saut" href="#contenu">Aller au contenu</a>
    <header class="entete">
      <a href="index.html"><img src="img/logo-ho-architectes.png" width="171" height="104" alt="${esc(b.nom)}, accueil"></a>
      <nav class="nav" aria-label="Navigation principale">
        <a href="projets.html" ${actif(["projets", "projet"])}>Projets</a>
        <a href="contact.html" ${actif(["contact"])}>Contact</a>
      </nav>
    </header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="pied"><span>© ${esc(b.nom)}</span>
      <a href="mentions-legales.html">Mentions légales</a>
      <button type="button" id="gerer">Gérer les cookies</button></footer>`);
  $("#gerer").onclick = () => cookies.ouvrir(true);
}

function grille(conteneur, liste) {
  conteneur.innerHTML = liste.map((p, i) => `
    <a class="tuile" href="${lien(p)}">
      <img src="${esc(url(p, couverture(p)))}" alt="" ${i > 4 ? 'loading="lazy"' : ""}>
      <span class="etiquette">${esc(p.titre)}<span>${esc(p.annees)}</span></span>
    </a>`).join("");
  mosaique(conteneur, [...conteneur.children], liste.map((p) => ratioDe(p.format)));
}

function accueil(b, projets) {
  const une = projets.find((p) => p.id === b.accueil.projetUne) || projets[0];
  main.innerHTML = `
    <section class="une plan ${b.accueil.photoPleineLargeur ? "large" : ""}">
      <div class="une-texte"><h1><a href="${lien(une)}">${esc(une.titre)}</a></h1>
        <p>${esc(une.resume)}</p><p>${esc(une.annees)}</p></div>
      <a class="une-photo" href="${lien(une)}" tabindex="-1" aria-hidden="true"><img src="${esc(url(une, couverture(une)))}" alt="" fetchpriority="high"></a>
      <i class="filet"></i>${formeO}
    </section>
    <div class="bande"><h2>Projets</h2><a class="lien" href="projets.html">Voir les ${projets.length} projets</a></div>
    <div class="mosaique"></div>`;
  grille($(".mosaique"), projets.filter((p) => p.accueil && p !== une));
}

function listeProjets(b, projets) {
  const cats = ["Tous", ...new Set(projets.flatMap((p) => p.categorie))];
  main.innerHTML = `<div class="bande haut"><h1>Projets</h1><div class="filtres" role="group" aria-label="Filtrer les projets">
    ${cats.map((c) => `<button type="button" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div></div><div class="mosaique"></div>`;
  const montrer = (c) => {
    if (!cats.includes(c)) c = "Tous";
    document.querySelectorAll(".filtres button").forEach((x) => x.setAttribute("aria-pressed", x.dataset.c === c));
    grille($(".mosaique"), projets.filter((p) => c === "Tous" || [p.categorie].flat().includes(c)));
  };
  $(".filtres").onclick = (e) => {
    const c = e.target.dataset?.c;
    if (!c) return;
    history.replaceState(null, "", c === "Tous" ? "projets.html" : "#" + encodeURIComponent(c));
    montrer(c);
  };
  const depuisAdresse = () => montrer(decodeURIComponent(location.hash.slice(1)));
  addEventListener("hashchange", depuisAdresse);
  depuisAdresse();
}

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

async function projet(b, projets) {
  const i = projets.findIndex((p) => p.id === new URLSearchParams(location.search).get("id"));
  if (i < 0) {
    main.innerHTML = `<div class="message"><h1>Projet introuvable</h1><p><a class="lien" href="projets.html">Voir tous les projets</a></p></div>`;
    return;
  }
  const p = projets[i], n = projets.length;
  const avant = projets[(i - 1 + n) % n], apres = projets[(i + 1) % n];
  document.title = `${p.titre} – ${b.nom}`;
  $('meta[name="description"]').content = p.resume;
  const bouton = (f, k) => `<button type="button" class="photo" data-k="${k}" aria-label="Agrandir la photo ${k + 1}"><img src="${esc(url(p, f))}" alt="${esc(p.titre)}, photo ${k + 1}"></button>`;
  const infos = [["Catégorie", [p.categorie].flat().join(", ")], ["Années", p.annees], ["Situation", p.lieu], ["Maître d’ouvrage", p.maitreOuvrage?.replaceAll("/", " / ")], ["Crédit", p.credit]];
  const ordre = [couverture(p), ...p.photos.filter((f) => f !== couverture(p))];
  main.innerHTML = `
    <article>
      <div class="projet plan"><div><h1>${esc(p.titre)}</h1><p>${esc(p.resume)}</p>
        <dl>${infos.filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>
        ${bouton(ordre[0], 0).replace('class="photo"', `class="photo ${esc(p.format)}"`)}</div>
      <div class="mosaique">${ordre.slice(1).map((f, k) => bouton(f, k + 1)).join("")}</div>
      ${p.texte?.length ? `<div class="recit">${formeH}<div>${recit(p.texte)}</div></div>` : ""}
    </article>
    <nav class="suite" aria-label="Autres projets">
      <a href="${lien(avant)}"><small>Projet précédent</small>${esc(avant.titre)}</a>
      <a href="${lien(apres)}"><small>Projet suivant</small>${esc(apres.titre)}</a></nav>
    <dialog class="visionneuse" aria-label="Photos du projet"><img alt=""><button type="button" class="fermer">Fermer</button>
      <nav><button type="button" data-d="-1">Précédente</button><span></span><button type="button" data-d="1">Suivante</button></nav></dialog>`;

  const d = $("dialog"); let k = 0;
  const voir = (x) => {
    k = (x + ordre.length) % ordre.length;
    $("img", d).src = url(p, ordre[k]); $("img", d).alt = `${p.titre}, photo ${k + 1}`;
    $("span", d).textContent = `${k + 1} / ${ordre.length}`;
  };
  main.addEventListener("click", (e) => {
    const f = e.target.closest(".photo");
    if (f) { voir(+f.dataset.k); d.showModal(); }
  });
  d.addEventListener("click", (e) => {
    if (e.target.dataset.d) voir(k + +e.target.dataset.d);
    else if (e.target === d || e.target.className === "fermer") d.close();
  });
  d.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") voir(k + 1); if (e.key === "ArrowLeft") voir(k - 1); });

  // Ici on respecte les proportions exactes de chaque photo.
  const m = $(".mosaique"), t = [...m.children];
  const poser = () => mosaique(m, t, t.map((x) => { const g = $("img", x); return g.naturalWidth ? g.naturalWidth / g.naturalHeight : 1.49; }));
  poser();
  await Promise.all(t.map((x) => $("img", x).decode().catch(() => {})));
  poser();
}

function contact(b) {
  const fiche = (x) => {
    const t = x.telephone || b.telephone, m = x.email || b.email;
    return `<li class="fiche ${x.role ? "associe" : ""}"><div class="portrait"><img src="${x.photo ? esc("photos/equipe/" + encodeURIComponent(x.photo)) : "img/portrait-defaut.svg"}" alt="" loading="lazy"></div>
      <div class="infos"><h3><span>${esc(x.prenom)}</span><span>${esc(x.nom)}</span></h3>
      <p class="role">${esc([x.role, x.titre].filter(Boolean).join(", "))}</p>
      <div class="coord"><a href="tel:${esc(tel(t))}">${esc(t)}</a><a href="mailto:${esc(m)}">${esc(m)}</a></div></div></li>`;
  };
  main.innerHTML = `
    <div class="bande haut"><h1>Contact</h1></div>
    <section class="contact plan"><address><p>${b.adresse.map(esc).join("<br>")}</p>
      <p><a class="lien" href="tel:${esc(tel(b.telephone))}">${esc(b.telephone)}</a><br><a class="lien" href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>${formeH}</address>
      <div class="carte"></div></section>
    <div class="bande"><h2>Équipe</h2></div><ul class="fiches">${b.equipe.map(fiche).join("")}</ul>
    <div class="bande"><h2>Historique</h2></div>
    <ol class="dates">${b.historique.map((h) => `<li><b>${esc(h.annee)}</b><p>${esc(h.texte)}</p></li>`).join("")}</ol>`;
  const carte = () => {
    const { latitude: y, longitude: x } = b.carte;
    $(".carte").innerHTML = cookies.accepte("carte")
      ? `<iframe title="Plan d’accès" src="https://www.openstreetmap.org/export/embed.html?bbox=${x - 0.006},${y - 0.003},${x + 0.006},${y + 0.003}&layer=mapnik&marker=${y},${x}"></iframe>`
      : `<p>La carte est fournie par OpenStreetMap.</p><p><button type="button" class="bouton">Afficher la carte</button></p>`;
    const a = $(".carte button"); if (a) a.onclick = () => cookies.enregistrer({ carte: true });
  };
  cookies.surChangement(carte); carte();
}

function mentions(b) {
  const m = b.mentions;
  const gerants = b.equipe.filter((x) => x.role).map((x) => `${x.prenom} ${x.nom}`).join(", ");
  const l = [["Gérance", gerants], ["Registre de commerce (RCS)", m.rcs], ["TVA", m.tva], ["Autorisation d’établissement", m.autorisationEtablissement], ["Ordre des architectes (OAI)", m.ordre]].filter((x) => x[1]);
  const aud = b.mesureAudience?.script;
  main.innerHTML = `<div class="legal"><h1>Mentions légales</h1>
    <section><h2>Éditeur</h2><div><p>${esc(b.societe)}<br>${b.adresse.map(esc).join("<br>")}</p><p>${esc(b.telephone)}<br><a class="lien" href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>
      <p>${l.map(([k, v]) => `${k} : ${esc(v)}`).join("<br>")}</p></div></section>
    ${m.hebergeurNom ? `<section><h2>Hébergeur</h2><div><p>${esc(m.hebergeurNom)}<br>${esc(m.hebergeurAdresse)}</p></div></section>` : ""}
    <section><h2>Droits d’auteurs</h2><div><p>Tous les textes, graphismes, photos, sons, vidéos et animations présents sur le site Internet de HO ARCHITECTES sont régis par les droits d’auteurs et d’autres législations relatives à la protection intellectuelle. Ces documents ne doivent ni faire l’objet de copies à des fins commerciales ou de distribution, ni être modifiés ou utilisés sur d’autres sites Internet.</p></div></section>
    <section><h2>Responsabilité</h2><div><p>Tout le contenu de notre site Internet a été soigneusement vérifié. Nous nous efforçons d’accroître et d’actualiser continuellement nos informations. Cependant, nous ne pouvons garantir leur intégralité, leur justesse et leur actualité. Le site Internet www.hoarchitectes.lu de HO ARCHITECTES sàrl exclut toute responsabilité pour les dommages directs ou indirects liés à l’utilisation de ce site Internet.</p></div></section>
    <section><h2>Données personnelles</h2><div><p>Ce site ne contient aucun formulaire. Si vous nous écrivez ou nous appelez, nous utilisons vos coordonnées pour vous répondre.</p>
      <p>Vous pouvez demander l’accès à vos données, leur rectification ou leur effacement à <a class="lien" href="mailto:${esc(b.email)}">${esc(b.email)}</a>. Vous pouvez aussi introduire une réclamation auprès de la Commission nationale pour la protection des données (CNPD).</p></div></section>
    <section id="cookies"><h2>Cookies</h2><div><p>Rien de facultatif n’est chargé sans votre accord. Refuser ne limite pas l’accès aux projets ni aux coordonnées.</p>
      <ul class="puces"><li>Nécessaire : votre choix est enregistré sur votre appareil pendant 6 mois.</li>
      <li>Carte OpenStreetMap : si vous l’acceptez, votre navigateur se connecte aux serveurs d’OpenStreetMap, qui reçoivent votre adresse IP et peuvent déposer des cookies.</li>
      ${aud ? `<li>Mesure d’audience : ${esc(b.mesureAudience.nom)}.</li>` : ""}</ul>
      <p><button type="button" class="bouton">Gérer les cookies</button></p></div></section></div>`;
  $(".legal button").onclick = () => cookies.ouvrir(true);
  if (location.hash === "#cookies") $("#cookies").scrollIntoView();
}

try {
  const [b, projets] = await Promise.all([charger("bureau"), charger("projets")]);
  cadre(b);
  cookies.demarrer(b);
  ({ accueil, projets: listeProjets, projet, contact, mentions })[page](b, projets);
} catch (e) {
  console.error(e);
  main.innerHTML = `<div class="message"><h1>Le site n’a pas pu se charger</h1><p>${esc(e.message)}</p></div>`;
}
