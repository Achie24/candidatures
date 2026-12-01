/*
 * Ferval – le « cerveau » IA (Cloudflare Worker)
 *
 * Ce petit serveur reçoit une demande de l'application Ferval,
 * l'envoie à une IA, et renvoie la réponse. Il ne garde rien.
 *
 * Changer d'IA plus tard (sans toucher à l'application) :
 *   - Variable FOURNISSEUR = "cloudflare" (gratuit, par défaut) ou "claude"
 *   - Pour Claude : ajouter le secret ANTHROPIC_API_KEY dans Cloudflare
 */

const ORIGINES_AUTORISEES = [
  "https://monferval.fr",
  "https://www.monferval.fr",
  "https://achie24.github.io",      // ancienne adresse, gardée pendant la transition
  "http://localhost:8765"          // pour les tests seulement
];

const MODELE_CLOUDFLARE = "@cf/google/gemma-4-26b-a4b-it";
const MODELE_SECOURS = "@cf/mistralai/mistral-small-3.1-24b-instruct";
const MODELE_CLAUDE = "claude-haiku-5-5";

const TAILLE_MAX = { offre: 12000, cv: 8000, poste: 200, entreprise: 200 };

/* ---------- Les consignes données à l'IA, une par fonction ---------- */
const TACHES = {
  analyse_offre: {
    max_tokens: 1400,
    consigne: (langue) => (langue === "en" ? "Answer in English." : "Réponds en français.") + `
Tu es un conseiller emploi expérimenté et bienveillant, en France.
On te donne le texte d'une offre d'emploi et, parfois, le CV de la personne.
Analyse l'offre pour aider la personne à décider si elle postule et comment.

Règles strictes :
- Base-toi UNIQUEMENT sur les textes fournis. N'invente jamais une information (salaire, avantages, expérience de la personne…). Si une information manque, dis « non précisé ».
- Phrases courtes et simples. Pas de jargon. Le texte sera lu par une synthèse vocale : pas de tableaux, pas d'émojis, pas de gras.
- Respecte exactement les titres ci-dessous, chacun commençant par "## ". Utilise des listes avec "- ".
- Si l'offre contient un signal d'arnaque (demande d'argent, de coordonnées bancaires, contact uniquement par messagerie, salaire anormalement élevé), signale-le en premier dans « Points à vérifier ».

## En bref
(2 ou 3 phrases : le poste, l'entreprise, le lieu, le contrat.)

## Les missions principales
(3 à 6 points.)

## Ce qu'ils demandent
(Sépare « Indispensable » et « Apprécié ».)

## Points à vérifier
(Ce qui manque ou paraît flou : salaire, horaires, télétravail, durée… et les éventuels signaux d'alerte.)

## Votre profil face à l'offre
(Seulement si un CV est fourni. Les atouts de la personne pour ce poste, puis ce qui manque. Sinon écris : « Ajoutez votre CV vitrine pour obtenir cette partie. »)

## Questions à poser au recruteur
(2 ou 3 questions utiles.)

## Mon conseil
(Commence par l'un de ces trois verdicts : « Postulez », « Postulez en adaptant votre CV », ou « Offre peu adaptée ». Puis explique en 2 phrases.)`,
    message: (d) =>
      "OFFRE D'EMPLOI" + (d.entreprise ? " – " + d.entreprise : "") + (d.poste ? " – " + d.poste : "") + " :\n" + d.offre +
      (d.cv ? "\n\nCV DE LA PERSONNE :\n" + d.cv : "\n\n(Pas de CV fourni.)")
  }
  ,
  extraire_annonce: {
    max_tokens: 1800,
    consigne: () => `On te donne le texte brut d'une page web qui contient une offre d'emploi, avec des menus, des boutons et d'autres annonces autour.
Recopie UNIQUEMENT le texte de l'offre d'emploi principale, fidèlement, dans sa langue d'origine, sans rien résumer ni inventer.
Garde : intitulé du poste, entreprise, lieu, contrat, salaire, description, missions, profil recherché, avantages, comment postuler (y compris une adresse e-mail si elle figure).
Supprime : menus, cookies, boutons, offres similaires, pied de page.
Commence ta réponse par 3 lignes exactement :
POSTE: <intitulé ou vide>
ENTREPRISE: <nom ou vide>
LIEU: <lieu ou vide>
Puis une ligne vide, puis le texte de l'offre.
Si la page ne contient aucune offre d'emploi, réponds seulement : AUCUNE_OFFRE`,
    message: (d) => "PAGE WEB :\n" + d.page
  }
  // Les prochaines fonctions (CV et lettre, coach d'entretien, assistant) s'ajouteront ici.
};

/* ---------- Le serveur ---------- */
export default {
  async fetch(request, env) {
    const origine = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ORIGINES_AUTORISEES.includes(origine) ? origine : ORIGINES_AUTORISEES[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      "Vary": "Origin"
    };
    const repondre = (obj, statut = 200) =>
      new Response(JSON.stringify(obj), { status: statut, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method === "GET") return repondre({ ok: true, service: "Ferval IA", fournisseur: env.FOURNISSEUR || "cloudflare" });
    if (request.method !== "POST") return repondre({ erreur: "Méthode non autorisée." }, 405);
    if (!ORIGINES_AUTORISEES.includes(origine)) return repondre({ erreur: "Origine non autorisée." }, 403);

    // Protection anti-abus : nombre de demandes limité par personne (adresse IP)
    const ip = request.headers.get("CF-Connecting-IP") || "inconnue";
    if (!(await autoriser(env, ip))) {
      console.log("limite atteinte");
      return repondre({ erreur: "Trop de demandes en peu de temps. Attendez quelques minutes, puis réessayez." }, 429);
    }

    let corps;
    try { corps = await request.json(); } catch (e) { return repondre({ erreur: "Demande illisible." }, 400); }
    if (corps && corps.tache === "lire_annonce") {
      let hote = ""; try { hote = new URL(corps.donnees.url).hostname; } catch (x) {}
      try { const r = await lireAnnonce(env, corps.donnees && corps.donnees.url); console.log("lire_annonce OK", hote, r.source, r.texte.length); return repondre(r); }
      catch (e) {
        const msg = String(e && e.message || e);
        console.log("lire_annonce ECHEC", hote, msg);
        if (e && e.pourUtilisateur) return repondre({ erreur: msg }, 422);
        if (/quota|limit|neurons|429|3036|exceeded/i.test(msg)) return repondre({ erreur: "L'assistant IA a atteint sa limite du jour. Réessayez demain, ou collez le texte de l'annonce." }, 429);
        return repondre({ erreur: "Impossible de lire cette page. Copiez le texte de l'annonce et collez-le." }, 502);
      }
    }
    const tache = TACHES[corps && corps.tache] && corps.tache !== "extraire_annonce" ? TACHES[corps.tache] : null;
    if (!tache) return repondre({ erreur: "Fonction inconnue." }, 400);

    const langue = corps.langue === "en" ? "en" : "fr";
    const d = {};
    for (const [k, max] of Object.entries(TAILLE_MAX)) {
      const v = corps.donnees && corps.donnees[k];
      d[k] = typeof v === "string" ? v.slice(0, max).trim() : "";
    }
    if (corps.tache === "analyse_offre" && d.offre.length < 80) return repondre({ erreur: "Le texte de l'annonce est trop court." }, 400);

    const systeme = tache.consigne(langue);
    const message = tache.message(d);

    try {
      const texte = (env.FOURNISSEUR === "claude")
        ? await demanderClaude(env, systeme, message, tache.max_tokens)
        : await demanderCloudflare(env, systeme, message, tache.max_tokens);
      if (!texte) return repondre({ erreur: "L'IA n'a pas donné de réponse. Réessayez." }, 502);
      return repondre({ texte });
    } catch (e) {
      const msg = String(e && e.message || e);
      if (/quota|limit|neurons|429|3036|exceeded/i.test(msg))
        return repondre({ erreur: "L'assistant IA a atteint sa limite du jour. Réessayez demain." }, 429);
      return repondre({ erreur: "L'assistant IA est indisponible pour le moment. Réessayez dans quelques minutes." }, 502);
    }
  }
};

async function demanderCloudflare(env, systeme, message, max_tokens) {
  const entree = { messages: [{ role: "system", content: systeme }, { role: "user", content: message }], max_tokens, temperature: 0.3 };
  let r;
  try { r = await env.AI.run(MODELE_CLOUDFLARE, entree); }
  catch (e) {
    if (/quota|limit|neurons|429|3036|exceeded/i.test(String(e && e.message))) throw e;
    r = await env.AI.run(MODELE_SECOURS, entree);
  }
  return extraire(r);
}

function extraire(r) {
  if (!r) return "";
  if (typeof r === "string") return r.trim();
  if (typeof r.response === "string") return r.response.trim();
  const c = r.choices && r.choices[0];
  if (c && c.message && typeof c.message.content === "string") return c.message.content.trim();
  return "";
}

async function demanderClaude(env, systeme, message, max_tokens) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: env.MODELE_CLAUDE || MODELE_CLAUDE, max_tokens, system: systeme, messages: [{ role: "user", content: message }] })
  });
  if (!r.ok) throw new Error("claude " + r.status);
  const j = await r.json();
  return (j.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").trim();
}


/* ---------- Lire une annonce à partir de son lien ---------- */
const SITES_BLOQUES = {
  "linkedin.com": "LinkedIn", "indeed.com": "Indeed", "indeed.fr": "Indeed", "glassdoor.fr": "Glassdoor", "glassdoor.com": "Glassdoor"
};

function erreurUtilisateur(m) { const e = new Error(m); e.pourUtilisateur = true; return e; }

async function lireAnnonce(env, url) {
  let u;
  try { u = new URL(String(url || "").trim()); } catch (e) { throw erreurUtilisateur("Ce lien n'est pas valide. Copiez l'adresse complète de l'annonce, qui commence par https://"); }
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.|\[)/i.test(u.hostname) || !u.hostname.includes("."))
    throw erreurUtilisateur("Ce lien n'est pas valide. Copiez l'adresse complète de l'annonce.");
  const hote = u.hostname.toLowerCase();
  for (const [dom, nom] of Object.entries(SITES_BLOQUES))
    if (hote === dom || hote.endsWith("." + dom))
      throw erreurUtilisateur(nom + " ne permet pas la lecture automatique de ses annonces. Ouvrez l'annonce, copiez son texte et collez-le ici.");

  // France Travail : on passe par son service officiel (API « Offres d'emploi v2 »)
  const idFT = /(^|\.)francetravail\.fr$|(^|\.)pole-emploi\.fr$/.test(hote) && (u.pathname.match(/\/detail\/([A-Za-z0-9]{5,10})/) || [])[1];
  if (idFT) {
    if (!env.FT_CLIENT_ID || !env.FT_CLIENT_SECRET)
      throw erreurUtilisateur("La lecture des annonces France Travail n'est pas encore activée. Copiez le texte de l'annonce et collez-le ici.");
    return await lireOffreFranceTravail(env, idFT);
  }

  const ctrl = new AbortController(); const minuteur = setTimeout(() => ctrl.abort(), 15000);
  let r;
  try {
    r = await fetch(u.toString(), { redirect: "follow", signal: ctrl.signal, headers: {
      "User-Agent": "Mozilla/5.0 (compatible; FervalBot/1.0; +https://monferval.fr/)",
      "Accept": "text/html,application/xhtml+xml", "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.5" } });
  } catch (e) { throw erreurUtilisateur("Le site de l'annonce ne répond pas. Copiez le texte de l'annonce et collez-le ici."); }
  finally { clearTimeout(minuteur); }
  if (r.status === 404 || r.status === 410) throw erreurUtilisateur("Cette annonce n'existe plus sur le site : elle a peut-être été retirée.");
  if (!r.ok) { console.log("site refuse", u.hostname, r.status); throw erreurUtilisateur("Le site de l'annonce refuse la lecture automatique. Copiez le texte de l'annonce et collez-le ici."); }
  const type = r.headers.get("content-type") || "";
  if (!/html|text/i.test(type)) throw erreurUtilisateur("Ce lien ne mène pas à une page d'annonce. Copiez le texte de l'annonce et collez-le ici.");
  const html = (await r.text()).slice(0, 1500000);

  // 1) Le plus fiable : la fiche « JobPosting » que beaucoup de sites d'emploi cachent dans leur page
  const jp = trouverJobPosting(html);
  if (jp) {
    const desc = htmlEnTexte(String(jp.description || "").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&amp;/gi, "&")).trim();
    if (desc.length >= 120) {
      const org = jp.hiringOrganization;
      const entreprise = (typeof org === "string" ? org : (org && org.name)) || "";
      const lieu = lieuDe(jp.jobLocation);
      const lignes = [jp.title, entreprise, lieu, contratDe(jp.employmentType), salaireDe(jp.baseSalary)].filter(Boolean);
      return { texte: (lignes.join("\n") + "\n\n" + desc).slice(0, 12000), poste: nettoyer(jp.title), entreprise: nettoyer(entreprise), lieu: nettoyer(lieu), source: "fiche" };
    }
  }

  // 2) Sinon : texte de la page, puis l'IA isole l'annonce
  let page = htmlEnTexte(html.replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ").replace(/<(nav|footer)[\s\S]*?<\/\1>/gi, " "));
  const coupe = page.search(/D'autres offres peuvent vous intéresser|Offres similaires|Similar jobs|Vous aimerez aussi/i);
  if (coupe > 300) page = page.slice(0, coupe);
  page = page.slice(0, 12000);
  if (page.length < 200) throw erreurUtilisateur("Cette page ne contient pas le texte de l'annonce (le site l'affiche autrement). Copiez le texte de l'annonce et collez-le ici.");
  const t = TACHES.extraire_annonce;
  const sortie = (env.FOURNISSEUR === "claude")
    ? await demanderClaude(env, t.consigne(), t.message({ page }), t.max_tokens)
    : await demanderCloudflare(env, t.consigne(), t.message({ page }), t.max_tokens);
  if (!sortie || /AUCUNE_OFFRE/.test(sortie.slice(0, 40))) throw erreurUtilisateur("Je n'ai pas trouvé d'offre d'emploi sur cette page. Vérifiez le lien, ou collez le texte de l'annonce.");
  const champ = (nom) => { const m = sortie.match(new RegExp("^\\s*" + nom + "\\s*:\\s*(.*)$", "mi")); return m ? nettoyer(m[1]) : ""; };
  const texte = sortie.replace(/^\s*(POSTE|ENTREPRISE|LIEU)\s*:.*$/gmi, "").trim();
  if (texte.length < 80) throw erreurUtilisateur("Je n'ai pas réussi à lire l'annonce sur cette page. Collez son texte ici.");
  return { texte: texte.slice(0, 12000), poste: champ("POSTE"), entreprise: champ("ENTREPRISE"), lieu: champ("LIEU"), source: "ia" };
}

function nettoyer(v) { return String(v || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 200); }

function trouverJobPosting(html) {
  const re = /<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    let d; try { d = JSON.parse(m[1].trim()); } catch (e) { continue; }
    const pile = [d];
    while (pile.length) {
      const x = pile.pop();
      if (!x || typeof x !== "object") continue;
      if (Array.isArray(x)) { pile.push(...x); continue; }
      const t = x["@type"]; if (t === "JobPosting" || (Array.isArray(t) && t.includes("JobPosting"))) return x;
      if (x["@graph"]) pile.push(x["@graph"]);
    }
  }
  return null;
}

function lieuDe(l) {
  const un = Array.isArray(l) ? l[0] : l; const a = un && un.address;
  if (!a) return "";
  if (typeof a === "string") return a;
  return [a.addressLocality, a.postalCode, a.addressRegion].filter(Boolean).join(", ");
}
function contratDe(t) {
  const v = [].concat(t || []).join(" ").toUpperCase();
  const fr = { FULL_TIME: "Temps plein", PART_TIME: "Temps partiel", CONTRACTOR: "Indépendant", TEMPORARY: "CDD / intérim", INTERN: "Stage", PER_DIEM: "À la journée", OTHER: "" };
  return v ? "Contrat : " + v.split(/\s+/).map((x) => fr[x] != null ? fr[x] : x).filter(Boolean).join(", ") : "";
}
function salaireDe(s) {
  if (!s || typeof s !== "object") return "";
  const v = s.value || {}; const min = v.minValue != null ? v.minValue : v.value; const max = v.maxValue;
  if (min == null) return "";
  const unite = { YEAR: "par an", MONTH: "par mois", HOUR: "de l'heure", DAY: "par jour", WEEK: "par semaine" }[String(v.unitText || "").toUpperCase()] || "";
  return "Salaire : " + min + (max && max !== min ? " à " + max : "") + " " + (s.currency || "") + " " + unite;
}

function htmlEnTexte(h) {
  return h
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<\/(p|div|section|article|h[1-6]|ul|ol|tr|header)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;|&apos;|&rsquo;|&#8217;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&eacute;/gi, "é").replace(/&egrave;/gi, "è").replace(/&agrave;/gi, "à").replace(/&ccedil;/gi, "ç").replace(/&ecirc;/gi, "ê").replace(/&ocirc;/gi, "ô").replace(/&euro;/gi, "€")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/[ \t\r\f\v]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}


/* ---------- France Travail : API officielle « Offres d'emploi v2 » ---------- */
let jetonFT = null, finJetonFT = 0;
async function jetonFranceTravail(env) {
  if (jetonFT && Date.now() < finJetonFT - 60000) return jetonFT;
  const r = await fetch("https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: env.FT_CLIENT_ID, client_secret: env.FT_CLIENT_SECRET, scope: "api_offresdemploiv2 o2dsoffre" })
  });
  if (!r.ok) { console.log("FT jeton refusé", r.status); throw erreurUtilisateur("Le service France Travail refuse la connexion de Ferval. Copiez le texte de l'annonce et collez-le ici."); }
  const j = await r.json();
  jetonFT = j.access_token; finJetonFT = Date.now() + (j.expires_in || 1400) * 1000;
  return jetonFT;
}
async function lireOffreFranceTravail(env, id) {
  const jeton = await jetonFranceTravail(env);
  const r = await fetch("https://api.francetravail.io/partenaire/offresdemploi/v2/offres/" + encodeURIComponent(id), { headers: { Authorization: "Bearer " + jeton, Accept: "application/json" } });
  if (r.status === 204 || r.status === 404) throw erreurUtilisateur("Cette annonce n'existe plus sur France Travail : elle a peut-être été pourvue ou retirée.");
  if (r.status === 429) throw erreurUtilisateur("France Travail est très sollicité. Réessayez dans une minute.");
  if (!r.ok) { console.log("FT offre refusée", r.status); throw erreurUtilisateur("Le service France Travail ne répond pas. Copiez le texte de l'annonce et collez-le ici."); }
  const o = await r.json();
  const ent = (o.entreprise && o.entreprise.nom) || "";
  const lieu = (o.lieuTravail && o.lieuTravail.libelle) || "";
  const l = [];
  l.push(o.intitule || "", ent, lieu);
  if (o.typeContratLibelle) l.push("Contrat : " + o.typeContratLibelle + (o.dureeTravailLibelleConverti ? ", " + o.dureeTravailLibelleConverti : ""));
  if (o.dureeTravailLibelle) l.push("Horaires : " + o.dureeTravailLibelle);
  if (o.salaire && (o.salaire.libelle || o.salaire.commentaire)) l.push("Salaire : " + [o.salaire.libelle, o.salaire.commentaire].filter(Boolean).join(" – "));
  if (o.experienceLibelle) l.push("Expérience : " + o.experienceLibelle);
  l.push("", o.description || "");
  const comp = (o.competences || []).map((c) => "- " + c.libelle + (c.exigence === "E" ? " (exigé)" : ""));
  if (comp.length) l.push("", "Compétences :", ...comp);
  const form = (o.formations || []).map((f) => "- " + [f.niveauLibelle, f.domaineLibelle].filter(Boolean).join(", ") + (f.exigence === "E" ? " (exigé)" : ""));
  if (form.length) l.push("", "Formation :", ...form);
  const sav = (o.qualitesProfessionnelles || []).map((q) => "- " + q.libelle);
  if (sav.length) l.push("", "Qualités professionnelles :", ...sav);
  if (ent && o.entreprise.description) l.push("", "L'entreprise : " + o.entreprise.description);
  const c = o.contact || {};
  const post = [c.nom, c.courriel ? "E-mail : " + c.courriel : "", c.urlPostulation ? "Postuler : " + c.urlPostulation : "", c.coordonnees1].filter(Boolean);
  if (post.length) l.push("", "Pour postuler :", ...post);
  l.push("", "Offre France Travail n° " + id);
  return { texte: l.filter((x, i) => x || l[i - 1]).join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 12000), poste: nettoyer(o.intitule), entreprise: nettoyer(ent), lieu: nettoyer(lieu), courriel: c.courriel || "", source: "france-travail" };
}


/* ---------- Limite de demandes par personne ----------
 * 20 demandes par tranche de 10 minutes et 150 par jour, pour chaque adresse IP.
 * Si une liaison « Rate limiting » nommée LIMITE est ajoutée dans Cloudflare, elle est utilisée en plus.
 * Le compteur en mémoire est approximatif (Cloudflare peut lancer plusieurs copies du cerveau),
 * mais il suffit à bloquer un robot qui enverrait des centaines de demandes. */
const COMPTEURS = new Map();
async function autoriser(env, ip) {
  if (env.LIMITE && typeof env.LIMITE.limit === "function") {
    try { const { success } = await env.LIMITE.limit({ key: ip }); if (!success) return false; } catch (e) {}
  }
  const maintenant = Date.now(), tranche = Math.floor(maintenant / 600000), jour = Math.floor(maintenant / 86400000);
  let c = COMPTEURS.get(ip);
  if (!c || c.jour !== jour) c = { jour, nJour: 0, tranche, nTranche: 0 };
  if (c.tranche !== tranche) { c.tranche = tranche; c.nTranche = 0; }
  c.nJour++; c.nTranche++;
  COMPTEURS.set(ip, c);
  if (COMPTEURS.size > 5000) { for (const [k, v] of COMPTEURS) if (v.jour !== jour) COMPTEURS.delete(k); if (COMPTEURS.size > 5000) COMPTEURS.clear(); }
  return c.nTranche <= 20 && c.nJour <= 150;
}
