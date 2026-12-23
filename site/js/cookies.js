// Consentement : rien d'optionnel n'est chargé avant un choix. Choix gardé 6 mois sur l'appareil.
const CLE = "ho-consentement";
const DUREE = 1000 * 60 * 60 * 24 * 182;
const abonnes = [];
let bureau, bandeau;

function lire() {
  try {
    const c = JSON.parse(localStorage.getItem(CLE));
    if (c && Date.now() - c.date < DUREE) return c;
  } catch {}
  return null;
}
export const accepte = (type) => !!lire()?.[type];
export const surChangement = (f) => { abonnes.push(f); return () => abonnes.splice(abonnes.indexOf(f), 1); };

export function enregistrer(choix) {
  const avant = lire();
  const c = { carte: false, audience: false, ...avant, ...choix, date: Date.now() };
  try { localStorage.setItem(CLE, JSON.stringify(c)); } catch {}
  bandeau?.remove(); bandeau = null;
  // Un script déjà lancé ne s'arrête qu'en rechargeant la page.
  if (avant?.audience && !c.audience) return location.reload();
  appliquer(); abonnes.forEach((f) => f());
}
function appliquer() {
  const m = bureau.mesureAudience;
  if (m?.script && accepte("audience") && !document.querySelector("[data-audience]")) {
    const s = document.createElement("script");
    s.src = m.script; s.defer = true; s.dataset.audience = ""; document.head.append(s);
  }
}
export function ouvrir(reglages = false) {
  bandeau?.remove();
  const audience = bureau.mesureAudience?.script;
  bandeau = document.createElement("section");
  bandeau.className = "cookies";
  bandeau.setAttribute("aria-labelledby", "cookies-titre");
  bandeau.innerHTML = `
    <h2 id="cookies-titre" tabindex="-1">Cookies</h2>
    <p>Avec votre accord, nous affichons une carte OpenStreetMap sur la page Contact${audience ? " et mesurons l’audience du site" : ""}. Ces services peuvent déposer des cookies. <a class="lien" href="mentions-legales.html#cookies">En savoir plus</a></p>
    <form>
      <fieldset ${reglages ? "" : "hidden"}>
        <label class="choix"><span>Nécessaires</span><input type="checkbox" checked disabled><small>Mémorise votre choix sur cet appareil.</small></label>
        <label class="choix"><span>Carte OpenStreetMap</span><input type="checkbox" name="carte" ${accepte("carte") ? "checked" : ""}><small>Affiche le plan d’accès sur la page Contact.</small></label>
        ${audience ? `<label class="choix"><span>Mesure d’audience</span><input type="checkbox" name="audience" ${accepte("audience") ? "checked" : ""}><small></small></label>` : ""}
      </fieldset>
      <div class="actions">
        <button type="button" class="bouton" data-a="non">Tout refuser</button>
        <button type="button" class="bouton" data-a="oui">Tout accepter</button>
        <button type="button" class="lien seul" data-a="regler">${reglages ? "Enregistrer mes choix" : "Personnaliser"}</button>
      </div>
    </form>`;
  if (audience) bandeau.querySelector("[name=audience] ~ small").textContent = bureau.mesureAudience.nom || "Statistiques de visite.";
  bandeau.addEventListener("click", (e) => {
    const a = e.target.dataset?.a;
    if (a === "non") enregistrer({ carte: false, audience: false });
    if (a === "oui") enregistrer({ carte: true, audience: !!audience });
    if (a === "regler") {
      if (!reglages) return ouvrir(true);
      const f = bandeau.querySelector("form");
      enregistrer({ carte: f.carte.checked, audience: !!f.audience?.checked });
    }
  });
  document.body.append(bandeau);
  if (reglages) bandeau.querySelector("h2").focus();
}
export function demarrer(b) {
  bureau = b; appliquer();
  if (!lire()) ouvrir();
}
