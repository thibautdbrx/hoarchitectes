import { $, esc, tel, formeH } from "./outils.js";
import * as cookies from "./cookies.js";

export function contact(main, { b }) {
  const fiche = (x) => {
    const t = x.telephone || b.telephone, m = x.email || b.email;
    return `<li class="fiche ${x.role ? "associe" : ""}"><div class="portrait"><img src="${x.photo ? esc("photos/equipe/" + encodeURIComponent(x.photo)) : "img/portrait-defaut.svg"}" alt="" loading="lazy"></div>
      <div class="infos"><h3><span>${esc(x.prenom)}</span><span>${esc(x.nom)}</span></h3>
      <p class="role">${esc([x.role, x.titre].filter(Boolean).join(", "))}</p>
      <div class="coord"><a href="tel:${esc(tel(t))}">${esc(t)}</a><a href="mailto:${esc(m)}">${esc(m)}</a></div></div></li>`;
  };
  main.innerHTML = `
    <div class="bande haut"><h1>Contact</h1></div>
    <section class="contact"><address><p>${b.adresse.map(esc).join("<br>")}</p>
      <p><a class="lien" href="tel:${esc(tel(b.telephone))}">${esc(b.telephone)}</a><br><a class="lien" href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>${formeH}</address>
      <div class="carte"></div></section>
    <section class="volet"><h2>Équipe</h2><ul class="fiches">${b.equipe.map(fiche).join("")}</ul></section>
    <section class="volet"><h2>Historique</h2>
    <ol class="dates">${b.historique.map((h) => `<li><b>${esc(h.annee)}</b><p>${esc(h.texte)}</p></li>`).join("")}</ol></section>`;
  const plan = () => {
    const { latitude: y, longitude: x } = b.carte;
    $(".carte").innerHTML = cookies.accepte("carte")
      ? `<iframe title="Plan d’accès" src="https://www.openstreetmap.org/export/embed.html?bbox=${x - 0.006},${y - 0.003},${x + 0.006},${y + 0.003}&layer=mapnik&marker=${y},${x}"></iframe>`
      : `<p>La carte est fournie par OpenStreetMap.</p><p><button type="button" class="bouton">Afficher la carte</button></p>`;
    const a = $(".carte button"); if (a) a.onclick = () => cookies.enregistrer({ carte: true });
  };
  plan();
  return cookies.surChangement(plan);
}

export function mentions(main, { b }) {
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
}
