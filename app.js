(function () {
  "use strict";

  /* ================= Données et réglages ================= */
  var APP_NOM = "Mes Candidatures"; /* nom provisoire : à changer ici, dans index.html (<title>, .marque) et manifest.webmanifest */
  var CLE = "suivi-candidatures-valerie-v1", CLE_SAUV = "suivi-candidatures-valerie-derniere-sauvegarde", CLE_REG = "suivi-candidatures-valerie-reglages", CLE_NOTIF = "suivi-candidatures-valerie-notif-jour";
  var CLE_PROFIL = "suivi-candidatures-valerie-profil";
  var PROFIL = { prenom: "", nom: "", tel: "", mail: "", metier: "", ville: "", mobilite: "", linkedin: "" };
  var TYPES_FINANCE = ["Contrôle de gestion", "Gestion financière", "Comptabilité fournisseurs", "Comptabilité cabinet", "Cash control", "Autre"];
  var TYPES_GENERIQUES = ["Finance et comptabilité", "Commerce et vente", "Administratif et RH", "Informatique et numérique", "Santé et social", "Autre"];
  var TYPES = TYPES_GENERIQUES.slice();
  var STATUTS = ["À chercher", "Prête à envoyer", "Envoyée", "Relancée", "Entretien", "Offre reçue", "Refusée", "Abandonnée"];
  var ACTIFS = ["Envoyée", "Relancée"], REPONSES = ["Entretien", "Offre reçue", "Refusée"], CLOS = ["Refusée", "Abandonnée"];
  var PRIOS = { "Haute": 0, "Normale": 1, "Basse": 2 };
  var CLS_STATUT = { "À chercher": "s-chercher", "Prête à envoyer": "s-prete", "Envoyée": "s-envoyee", "Relancée": "s-relancee", "Entretien": "s-entretien", "Offre reçue": "s-offre", "Refusée": "s-refusee", "Abandonnée": "s-abandon" };
  var CLS_TYPE = { "Contrôle de gestion": "t-cg", "Gestion financière": "t-gf", "Comptabilité fournisseurs": "t-cf", "Comptabilité cabinet": "t-cab", "Cash control": "t-cash", "Autre": "t-autre" };


  function nouvelId() { return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function vierge() { return { id: nouvelId(), entreprise: "", poste: "", type: TYPES[0], statut: "Prête à envoyer", priorite: "Normale", preparee: "", envoyee: "", relance: "", entretien: "", lieu: "", contrat: "", salaire: "", canal: "", contact: "", documents: "", url: "", points: "", notes: "", nbRelances: 0, historique: [], questions: [], simulations: [], offre: "", cvAdapte: null }; }
  function normaliser(c) { var v = vierge(); Object.keys(v).forEach(function (k) { if (c[k] == null) c[k] = v[k]; }); if (!Array.isArray(c.historique)) c.historique = []; if (!Array.isArray(c.questions)) c.questions = []; if (!Array.isArray(c.simulations)) c.simulations = []; return c; }
  function depart() { return []; }
  var stockageOk = true;
  function lireLS(k) { try { return localStorage.getItem(k); } catch (e) { stockageOk = false; return null; } }
  function ecrireLS(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { stockageOk = false; return false; } }
  function charger() { var b = lireLS(CLE); if (b) { try { var d = JSON.parse(b); if (Array.isArray(d)) return d.map(normaliser); } catch (e) {} } return depart(); }
  function enregistrer() { if (!ecrireLS(CLE, JSON.stringify(liste))) annoncer("Attention : l'enregistrement a échoué. Faites une sauvegarde depuis Réglages."); majCompteur(); }

  var REG = { d1: 7, d2: 7, max: 2, heure: "09:00", types: null };
  try { var r0 = JSON.parse(lireLS(CLE_REG) || "null"); if (r0) Object.keys(REG).forEach(function (k) { if (r0[k] != null && r0[k] !== "") REG[k] = r0[k]; }); } catch (e) {}
  try { var p0 = JSON.parse(lireLS(CLE_PROFIL) || "null"); if (p0) Object.keys(PROFIL).forEach(function (k) { if (p0[k]) PROFIL[k] = p0[k]; }); } catch (e) {}
  var liste = charger(); ecrireLS(CLE, JSON.stringify(liste));
  if (Array.isArray(REG.types) && REG.types.length) TYPES = REG.types.slice();
  else if (liste.some(function (c) { return c.type !== "Autre" && TYPES_FINANCE.indexOf(c.type) >= 0; })) TYPES = TYPES_FINANCE.slice();
  if (!PROFIL.prenom && PROFIL.nom) PROFIL.prenom = PROFIL.nom.split(" ")[0];
  if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }

  /* ================= Outils ================= */
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, attrs, enfants) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k]; if (v == null || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (k === "style") e.setAttribute("style", v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    (enfants || []).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function annoncer(t) { var a = $("annonce"); a.textContent = ""; setTimeout(function () { a.textContent = t; }, 80); }
  function aujourdHui() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function enDate(s) { if (!s) return null; var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function lisible(s, court) { var d = enDate(s); return d ? d.toLocaleDateString("fr-FR", { day: "numeric", month: court ? "short" : "long", year: "numeric" }) : ""; }
  function plusJours(s, n) { var d = enDate(s); d.setDate(d.getDate() + n); return iso(d); }
  function ecart(a, b) { return Math.round((enDate(b) - enDate(a)) / 86400000); }
  function trouver(id) { return liste.find(function (x) { return x.id === id; }); }
  function relanceDue(c) { return ACTIFS.indexOf(c.statut) >= 0 && c.relance && enDate(c.relance) <= aujourdHui(); }
  function journal(c, texte, date) { c.historique.unshift({ date: date || iso(aujourdHui()), texte: texte }); }
  function emailDe(t) { var m = (t || "").match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i); return m ? m[0] : ""; }
  function telDe(t) { var m = (t || "").match(/(\+?\d[\d .-]{7,}\d)/); return m ? m[1].replace(/[ .-]/g, "") : ""; }

  /* ================= Règles des relances ================= */
  function enregistrerRelance(c) {
    c.nbRelances = (+c.nbRelances || 0) + 1;
    journal(c, "Relance n° " + c.nbRelances + " envoyée");
    if (c.statut !== "Relancée") { var a = c.statut; c.statut = "Relancée"; journal(c, "Statut : " + a + " → Relancée"); }
    if (c.nbRelances < +REG.max) { c.relance = plusJours(iso(aujourdHui()), +REG.d2); return "Relance suivante programmée le " + lisible(c.relance) + "."; }
    c.relance = ""; return "C'était la dernière relance prévue.";
  }
  function changerStatut(c, nouveau) {
    var ancien = c.statut; if (ancien === nouveau) return "";
    var info = "";
    if (nouveau === "Relancée") { c.statut = "Relancée"; journal(c, "Statut : " + ancien + " → Relancée"); c.nbRelances = (+c.nbRelances || 0) + 1; journal(c, "Relance n° " + c.nbRelances + " envoyée");
      if (c.nbRelances < +REG.max) { c.relance = plusJours(iso(aujourdHui()), +REG.d2); info = "Relance suivante programmée le " + lisible(c.relance) + "."; } else { c.relance = ""; info = "C'était la dernière relance prévue."; }
      return info; }
    c.statut = nouveau;
    if (nouveau === "Envoyée" && !c.envoyee) c.envoyee = iso(aujourdHui());
    if (nouveau === "Envoyée" && !c.relance && c.envoyee) { c.relance = plusJours(c.envoyee, +REG.d1); info = "Première relance programmée le " + lisible(c.relance) + "."; }
    if (CLOS.indexOf(nouveau) >= 0 || nouveau === "Offre reçue" || nouveau === "Entretien") c.relance = "";
    journal(c, "Statut : " + ancien + " → " + nouveau);
    return info;
  }
  function planRelances(c, pourAgenda) {
    var p = []; if (ACTIFS.indexOf(c.statut) < 0 || !c.relance) return p;
    var n = (+c.nbRelances || 0) + 1, d = c.relance;
    if (pourAgenda && enDate(d) < aujourdHui()) d = iso(aujourdHui());
    while (n <= +REG.max) { p.push({ n: n, date: d }); d = plusJours(d, +REG.d2); n++; }
    return p;
  }
  function prochaineAction(c) {
    if (relanceDue(c)) return { texte: "Relance à faire (prévue le " + lisible(c.relance, true) + ")", urgent: true };
    if (c.entretien && CLOS.indexOf(c.statut) < 0 && enDate(c.entretien) >= aujourdHui()) return { texte: "Entretien le " + lisible(c.entretien, true) };
    if (ACTIFS.indexOf(c.statut) >= 0 && c.relance) return { texte: "Relance " + ((+c.nbRelances || 0) + 1) + "/" + REG.max + " le " + lisible(c.relance, true) };
    if (ACTIFS.indexOf(c.statut) >= 0) return { texte: "Relances terminées : appeler ou clôturer" };
    if (c.statut === "Prête à envoyer") return { texte: "À envoyer" };
    if (c.statut === "À chercher") return { texte: "Offre à trouver" };
    if (c.statut === "Entretien") return { texte: "Entretien : date à noter" };
    if (c.statut === "Offre reçue") return { texte: "Offre à étudier" };
    return { texte: "Candidature close" };
  }
  function cleAction(c) {
    if (relanceDue(c)) return "0" + c.relance;
    if (c.entretien && CLOS.indexOf(c.statut) < 0 && enDate(c.entretien) >= aujourdHui()) return "1" + c.entretien;
    if (ACTIFS.indexOf(c.statut) >= 0 && c.relance) return "2" + c.relance;
    if (c.statut === "Prête à envoyer") return "3" + (c.preparee || "");
    if (ACTIFS.indexOf(c.statut) >= 0) return "4";
    if (c.statut === "À chercher") return "5";
    return "6";
  }

  /* ================= Petits composants ================= */
  function badge(statut) { return h("span", { class: "badge " + (CLS_STATUT[statut] || "s-chercher"), text: statut }); }
  var CLS_ORDRE = ["t-cg", "t-gf", "t-cf", "t-cab", "t-cash", "t-autre"];
  function typeTag(t) { var i = TYPES.indexOf(t); return h("span", { class: "type " + (CLS_TYPE[t] || (i >= 0 ? CLS_ORDRE[Math.min(i, 5)] : "t-autre")), text: t }); }
  function carte(titre, enfants, cls) { return h("section", { class: "carte " + (cls || ""), "aria-label": titre || null }, (titre ? [h("h2", { text: titre })] : []).concat(enfants)); }
  function lienCand(c) {
    var pa = prochaineAction(c);
    var nom = h("span", { class: "nom" }, [c.entreprise, c.priorite === "Haute" ? h("span", { class: "prio", text: "Prioritaire" }) : null]);
    return h("a", { class: "cand " + (CLS_TYPE[c.type] || "t-autre"), href: "#fiche-" + c.id, "aria-label": c.entreprise + ", " + c.poste + ". Statut : " + c.statut + ". " + pa.texte + "." }, [
      h("span", { class: "haut" }, [h("span", null, [nom, h("span", { class: "poste", text: c.poste })]), badge(c.statut)]),
      h("span", { class: "bas" }, [typeTag(c.type), h("span", { class: "prochaine" + (pa.urgent ? " late" : ""), text: pa.texte })])
    ]);
  }
  function selectStatut(c, id) {
    var sel = h("select", { id: id, class: "statut " + (CLS_STATUT[c.statut] || "s-chercher") });
    STATUTS.forEach(function (v) { var o = h("option", { value: v, text: v }); if (v === c.statut) o.selected = true; sel.appendChild(o); });
    sel.addEventListener("change", function () {
      var info = changerStatut(c, sel.value); enregistrer(); rendre();
      annoncer("Statut : " + c.statut + ". " + info);
      var n = $(id); if (n) n.focus();
    });
    return sel;
  }

  /* ================= Écrans ================= */
  function ecranAccueil() {
    var dues = liste.filter(relanceDue);
    var envoyees = liste.filter(function (c) { return !!c.envoyee; });
    var repondues = envoyees.filter(function (c) { return REPONSES.indexOf(c.statut) >= 0; });
    var delais = [];
    repondues.forEach(function (c) {
      var hh = c.historique.slice().reverse().find(function (e) { return REPONSES.some(function (r) { return e.texte.indexOf("→ " + r) >= 0; }); });
      if (hh && hh.date >= c.envoyee) delais.push(ecart(c.envoyee, hh.date));
    });
    var moy = delais.length ? Math.round(delais.reduce(function (a, b) { return a + b; }, 0) / delais.length) : null;
    var taux = envoyees.length ? Math.round(100 * repondues.length / envoyees.length) : null;
    var nb = function (f) { return liste.filter(f).length; };
    var out = [];
    var bonjour = h("p", { class: "muted", style: "margin:0 0 12px" }, ["Bonjour" + (PROFIL.prenom ? " " + PROFIL.prenom : "") + ". Nous sommes le " + lisible(iso(aujourdHui())) + "."]);
    out.push(bonjour);
    out.push(h("nav", { class: "raccourcis", "aria-label": "Raccourcis" }, [["#offres", "Chercher des offres", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3"], ["#profil", "Mon profil", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"], ["#cv", "Mon CV", "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6"], ["#entrainement", "S'entraîner", "M4 5h16v11H8l-4 4zM9 10h6"]].map(function (x) {
      var ic = document.createElementNS("http://www.w3.org/2000/svg", "svg"); ic.setAttribute("viewBox", "0 0 24 24"); ic.setAttribute("aria-hidden", "true"); ic.setAttribute("fill", "none"); ic.setAttribute("stroke", "currentColor"); ic.setAttribute("stroke-width", "2");
      var pth = document.createElementNS("http://www.w3.org/2000/svg", "path"); pth.setAttribute("d", x[2]); ic.appendChild(pth);
      return h("a", { href: x[0], class: "raccourci" }, [ic, h("span", { text: x[1] })]); })));
    if (!VERR.actif) out.push(h("div", { class: "alert", role: "note" }, [h("strong", { text: "Protégez vos données : " }), "créez un code de connexion. ", h("a", { href: "#profil", text: "Le faire dans Mon profil" })]));
    if (!liste.length) {
      out.push(carte("Bienvenue", [
        h("p", { style: "margin:0 0 12px", text: "Aucune candidature sur ce téléphone pour l'instant. Si vous avez reçu un fichier de départ ou une sauvegarde, importez-le depuis Réglages. Sinon, ajoutez votre première candidature." }),
        h("div", { class: "boutons" }, [h("a", { class: "bouton primary full", href: "#reglages", text: "Importer mes candidatures" }), h("a", { class: "bouton full", href: "#ajouter", text: "Ajouter une candidature" })])
      ]));
    }
    if (dues.length) out.push(h("div", { class: "alert", role: "note" }, [h("strong", { text: dues.length > 1 ? dues.length + " relances à faire aujourd'hui." : "1 relance à faire aujourd'hui." }), " Elles sont en tête de la liste « À faire » ci-dessous."]));
    if (GM.propositions.length) out.push(h("div", { class: "alert", role: "note" }, [h("strong", { text: GM.propositions.length > 1 ? GM.propositions.length + " réponses reçues par e-mail à valider. " : "1 réponse reçue par e-mail à valider. " }), h("a", { href: "#emails", text: "Voir les réponses" })]));
    var dSauv = lireLS(CLE_SAUV);
    if (!dSauv || ecart(dSauv, iso(aujourdHui())) > 7) out.push(h("div", { class: "alert", role: "note" }, [h("strong", { text: dSauv ? "Dernière sauvegarde il y a plus d'une semaine. " : "Aucune sauvegarde pour l'instant. " }), h("a", { href: "#reglages", text: "Faire une sauvegarde" })]));

    var stats = [
      ["Candidatures suivies", liste.length, "", "var(--link)", "var(--accent)"],
      ["Prêtes à envoyer", nb(function (c) { return c.statut === "Prête à envoyer"; }), "", "var(--s-prete-fg)", "var(--b-prete)"],
      ["Envoyées", envoyees.length, "", "var(--s-envoyee-fg)", "var(--b-envoyee)"],
      ["En attente de réponse", nb(function (c) { return ACTIFS.indexOf(c.statut) >= 0; }), "", "var(--s-relancee-fg)", "var(--b-relancee)"],
      ["Entretiens", nb(function (c) { return c.statut === "Entretien"; }), "", "var(--s-entretien-fg)", "var(--b-entretien)"],
      ["Offres reçues", nb(function (c) { return c.statut === "Offre reçue"; }), "", "var(--s-offre-fg)", "var(--b-offre)"],
      ["Relances à faire", dues.length, "", dues.length ? "var(--danger)" : "var(--muted)", "var(--b-refusee)"],
      ["Taux de réponse", taux == null ? "—" : taux + " %", taux == null ? "rien d'envoyé" : repondues.length + " sur " + envoyees.length, "var(--ok)", "var(--b-envoyee)"],
      ["Délai de réponse", moy == null ? "—" : moy + " j", moy == null ? "pas encore de réponse" : "en moyenne", "var(--link)", "var(--b-prete)"]
    ];
    var ul = h("ul", { class: "stats" });
    stats.forEach(function (s) { var li = h("li", { style: "--c:" + s[3] + ";--cb:" + s[4] }, [h("strong", { text: String(s[1]) }), s[0], s[2] ? h("small", { text: s[2] }) : null]); ul.appendChild(li); });
    out.push(carte("Tableau de bord", [ul]));

    var auj = aujourdHui(), dans7 = new Date(auj); dans7.setDate(dans7.getDate() + 7);
    var blocs = [
      ["Relances en retard ou du jour", "var(--b-refusee)", dues.map(function (c) { return [c, "Prévue le " + lisible(c.relance), true]; }), "Aucune relance en retard."],
      ["Relances des 7 prochains jours", "var(--b-relancee)", liste.filter(function (c) { var r = enDate(c.relance); return ACTIFS.indexOf(c.statut) >= 0 && r && r > auj && r <= dans7; }).map(function (c) { return [c, "Le " + lisible(c.relance), true]; }), "Aucune relance cette semaine."],
      ["Entretiens à venir", "var(--b-entretien)", liste.filter(function (c) { var e = enDate(c.entretien); return e && e >= auj && CLOS.indexOf(c.statut) < 0; }).sort(function (a, b) { return a.entretien < b.entretien ? -1 : 1; }).map(function (c) { return [c, "Le " + lisible(c.entretien), "sim"]; }), "Aucun entretien prévu."],
      ["Sans réponse après les relances", "var(--b-abandon)", liste.filter(function (c) { return ACTIFS.indexOf(c.statut) >= 0 && !c.relance && (+c.nbRelances || 0) >= +REG.max; }).map(function (c) { return [c, "Appeler, ou passer en « Abandonnée »"]; }), "Aucune."],
      ["Prêtes à envoyer depuis plus de 3 jours", "var(--b-prete)", liste.filter(function (c) { return c.statut === "Prête à envoyer" && c.preparee && ecart(c.preparee, iso(auj)) > 3; }).map(function (c) { return [c, "Prête depuis " + ecart(c.preparee, iso(auj)) + " jours"]; }), "Rien en attente."]
    ];
    var todo = [h("h2", { text: "À faire" })];
    blocs.forEach(function (b, i) {
      var cont = [h("h3", { id: "todo-" + i, text: b[0] + " (" + b[2].length + ")" })];
      if (!b[2].length) cont.push(h("p", { class: "vide", text: b[3] }));
      else {
        var u = h("ul", { "aria-labelledby": "todo-" + i });
        b[2].forEach(function (it) {
          var c = it[0];
          u.appendChild(h("li", null, [
            h("span", null, [h("strong", { text: c.entreprise }), ", " + c.poste, h("span", { class: "quand", text: it[1] })]),
            it[2] === "sim" ? h("a", { class: "bouton small", href: "#simulation-" + c.id, text: "S'entraîner", "aria-label": "S'entraîner pour l'entretien " + c.entreprise + ", " + c.poste })
              : h("a", { class: "bouton small", href: it[2] ? "#relance-" + c.id : "#fiche-" + c.id, text: it[2] ? "Relancer" : "Ouvrir", "aria-label": (it[2] ? "Préparer la relance de " : "Ouvrir la fiche de ") + c.entreprise + ", " + c.poste })
          ]));
        });
        cont.push(u);
      }
      todo.push(h("div", { class: "carte todo", style: "--tc:" + b[1] + ";margin:0 0 12px" }, cont));
    });
    out.push(h("section", { "aria-label": "À faire" }, todo));
    out.push(carte("Trouver des offres", [h("p", { style: "margin:0 0 12px", text: "Cherchez sur France Travail, Indeed, HelloWork, l'APEC, Welcome to the Jungle ou LinkedIn en un geste, puis ajoutez les annonces qui vous plaisent." }), h("a", { class: "bouton primary", href: "#offres", text: "Chercher des offres" })]));
    out.push(carte("Mon CV vitrine", [h("p", { style: "margin:0 0 12px", text: cvVide() ? "Créez ou importez votre CV vitrine : l'application l'adaptera ensuite à chaque offre, avec une lettre de motivation." : "Votre CV vitrine contient " + CV.experiences.length + " expérience(s). Ouvrez une candidature, puis « Adapter mon CV et ma lettre »." }), h("a", { class: "bouton primary", href: "#cv", text: cvVide() ? "Créer mon CV vitrine" : "Voir ou modifier mon CV vitrine" })]));
    if (liste.length && GM.clientId) out.push(carte("Réponses par e-mail", [h("p", { style: "margin:0 0 12px", text: GM.clientId ? "Retrouvez dans votre boîte Gmail les réponses des entreprises, puis validez-les en un geste." : "Reliez votre boîte Gmail pour retrouver les réponses des entreprises." }), h("a", { class: "bouton primary", href: "#emails", text: GM.clientId ? "Vérifier mes e-mails" : "Configurer Gmail" })]));
    out.push(carte("Simulations d'entretien", [h("p", { style: "margin:0 0 12px", text: "Entraînez-vous aux questions des recruteurs, pour chaque poste où vous avez postulé." }), h("a", { class: "bouton primary", href: "#entrainement", text: "S'entraîner aux entretiens" })]));

    function barres(cles, champ, cls) {
      var n = function (k) { return liste.filter(function (c) { return c[champ] === k; }).length; };
      var max = Math.max(1, Math.max.apply(null, cles.map(n)));
      var u = h("ul", { class: "bars" });
      cles.forEach(function (k) { var v = n(k); if (!v) return; u.appendChild(h("li", { class: cls[k] }, [h("span", { text: k }), h("span", { class: "bar", "aria-hidden": "true" }, [h("span", { style: "width:" + (100 * v / max) + "%" })]), h("b", { text: String(v) })])); });
      return u;
    }
    out.push(carte("Répartition", [h("h3", { text: "Par statut" }), barres(STATUTS, "statut", CLS_STATUT), h("h3", { text: "Par type de poste", style: "margin-top:14px" }), barres(TYPES, "type", CLS_TYPE)]));
    return { titre: "Accueil", onglet: "accueil", contenu: out };
  }

  var filtres = { texte: "", statut: "", type: "", tri: "action", closes: true };
  function ecranListe() {
    var champ = function (id, label, el) { return h("div", { class: "field" + (id === "f-texte" ? " full" : "") }, [h("label", { for: id, text: label }), el]); };
    var fTexte = h("input", { id: "f-texte", type: "search", placeholder: "Entreprise, poste, lieu…", value: filtres.texte });
    var fStatut = h("select", { id: "f-statut" }, [h("option", { value: "", text: "Tous" })].concat(STATUTS.map(function (s) { return h("option", { value: s, text: s }); })));
    var fType = h("select", { id: "f-type" }, [h("option", { value: "", text: "Tous" })].concat(TYPES.map(function (s) { return h("option", { value: s, text: s }); })));
    var fTri = h("select", { id: "f-tri" }, [["action", "Le plus urgent d'abord"], ["prio", "Priorité"], ["preparee", "Les plus récentes"], ["entreprise", "Entreprise, de A à Z"]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
    fStatut.value = filtres.statut; fType.value = filtres.type; fTri.value = filtres.tri;
    var fClos = h("input", { id: "f-closes", type: "checkbox" }); fClos.checked = filtres.closes;
    var liste_ = h("ul", { class: "liste", id: "liste-cand", "aria-label": "Candidatures" });
    var legende = h("p", { class: "muted petit", id: "legende", style: "margin:0 0 10px" });
    function maj(annonce) {
      filtres = { texte: fTexte.value.trim(), statut: fStatut.value, type: fType.value, tri: fTri.value, closes: fClos.checked };
      var t = filtres.texte.toLowerCase();
      var r = liste.filter(function (c) {
        if (filtres.statut && c.statut !== filtres.statut) return false;
        if (filtres.type && c.type !== filtres.type) return false;
        if (!filtres.closes && !filtres.statut && CLOS.indexOf(c.statut) >= 0) return false;
        if (t && [c.entreprise, c.poste, c.lieu, c.canal, c.points, c.notes, c.contact].join(" ").toLowerCase().indexOf(t) < 0) return false;
        return true;
      });
      var cmp = function (a, b) { return a < b ? -1 : a > b ? 1 : 0; };
      r.sort(function (a, b) {
        if (filtres.tri === "entreprise") return a.entreprise.localeCompare(b.entreprise, "fr");
        if (filtres.tri === "prio") return (PRIOS[a.priorite] - PRIOS[b.priorite]) || cmp(cleAction(a), cleAction(b));
        if (filtres.tri === "preparee") return cmp(b.preparee || "", a.preparee || "");
        return cmp(cleAction(a), cleAction(b)) || (PRIOS[a.priorite] - PRIOS[b.priorite]);
      });
      liste_.innerHTML = "";
      r.forEach(function (c) { liste_.appendChild(h("li", null, [lienCand(c)])); });
      legende.textContent = r.length + (r.length > 1 ? " candidatures affichées" : " candidature affichée") + " sur " + liste.length + ".";
      if (!r.length) liste_.appendChild(h("li", { class: "vide", text: "Aucune candidature ne correspond à ces filtres." }));
      if (annonce) annoncer(legende.textContent);
    }
    [fTexte, fStatut, fType, fTri].forEach(function (e) { e.addEventListener("input", function () { maj(true); }); });
    fClos.addEventListener("change", function () { maj(true); });
    var filtresBox = h("div", { class: "filtres", role: "search", "aria-label": "Rechercher et filtrer" }, [
      champ("f-texte", "Rechercher", fTexte), champ("f-statut", "Statut", fStatut), champ("f-type", "Type de poste", fType),
      h("div", { class: "field full" }, [h("label", { for: "f-tri", text: "Trier" }), fTri]),
      h("label", { class: "check full", for: "f-closes" }, [fClos, "Afficher les candidatures closes"])
    ]);
    maj(false);
    return { titre: "Candidatures", onglet: "candidatures", contenu: [filtresBox, legende, liste_] };
  }

  function ecranFiche(id) {
    var c = trouver(id); if (!c) return ecranIntrouvable();
    var pa = prochaineAction(c);
    var infos = [["Poste", c.poste], ["Type", c.type], ["Priorité", c.priorite], ["Lieu", c.lieu], ["Contrat", c.contrat], ["Salaire", c.salaire], ["Canal", c.canal], ["Contact", c.contact], ["Documents", c.documents], ["Préparée le", lisible(c.preparee)], ["Envoyée le", c.envoyee ? lisible(c.envoyee) : "Pas encore"], ["Entretien", lisible(c.entretien)]]
      .filter(function (x) { return x[1] && x[1] !== "Non précisé"; });
    var dl = h("dl", { class: "infos" }); infos.forEach(function (x) { dl.appendChild(h("dt", { text: x[0] })); dl.appendChild(h("dd", { text: x[1] })); });
    var out = [];
    out.push(carte(null, [
      h("p", { style: "margin:0 0 4px" }, [typeTag(c.type), c.priorite === "Haute" ? h("span", { class: "prio", text: "Prioritaire" }) : null]),
      h("p", { style: "margin:0 0 12px", class: "prochaine" + (pa.urgent ? " late" : "") }, ["Prochaine étape : " + pa.texte]),
      h("div", { class: "field", style: "margin-bottom:12px" }, [h("label", { for: "fiche-statut", text: "Statut" }), selectStatut(c, "fiche-statut")]),
      h("div", { class: "boutons" }, [
        ACTIFS.indexOf(c.statut) >= 0 ? h("a", { class: "bouton primary full", href: "#relance-" + c.id, text: "Préparer une relance" }) : null,
        c.statut === "Prête à envoyer" ? h("button", { type: "button", class: "primary full", text: "Marquer envoyée aujourd'hui", onclick: function () { var info = changerStatut(c, "Envoyée"); enregistrer(); rendre(); annoncer("Candidature marquée envoyée. " + info); } }) : null,
        h("a", { class: "bouton", href: "#modifier-" + c.id, text: "Modifier" }),
        c.url ? h("a", { class: "bouton", href: c.url, target: "_blank", rel: "noopener", text: "Voir l'offre" }) : h("button", { type: "button", text: "Dupliquer", onclick: function () { dupliquer(c); } }),
        emailDe(c.contact) ? h("a", { class: "bouton", href: "mailto:" + emailDe(c.contact), text: "Écrire au contact" }) : null,
        telDe(c.contact) ? h("a", { class: "bouton", href: "tel:" + telDe(c.contact), text: "Appeler le contact" }) : null
      ])
    ]));
    out.push(carte("Informations", [dl]));
    if (c.points) out.push(carte("Points à surveiller", [h("p", { style: "margin:0", text: c.points })]));
    if (c.notes) out.push(carte("Notes", [h("p", { style: "margin:0;white-space:pre-wrap", text: c.notes })]));

    var plan = planRelances(c);
    var planCont = [];
    if (plan.length) {
      var ulp = h("ul", { class: "plan" });
      plan.forEach(function (r) {
        ulp.appendChild(h("li", null, [h("span", null, [h("strong", { text: "Relance " + r.n + "/" + REG.max }), " : " + lisible(r.date)]),
          h("a", { class: "bouton small", href: lienGoogleAgenda(c, r), target: "_blank", rel: "noopener", text: "Google Agenda", "aria-label": "Ajouter la relance " + r.n + " du " + lisible(r.date) + " à Google Agenda" })]));
      });
      planCont.push(ulp);
    } else planCont.push(h("p", { class: "vide", text: ACTIFS.indexOf(c.statut) >= 0 ? "Toutes les relances prévues ont été faites." : "Les relances seront programmées quand la candidature passera en « Envoyée »." }));
    if (c.entretien && enDate(c.entretien) >= aujourdHui()) planCont.push(h("p", { style: "margin:12px 0 0" }, [h("a", { class: "bouton small", href: lienGoogleAgendaEntretien(c), target: "_blank", rel: "noopener", text: "Ajouter l'entretien à Google Agenda" })]));
    if (plan.length || c.entretien) planCont.push(h("p", { style: "margin:12px 0 0" }, [h("button", { type: "button", class: "small", text: "Télécharger les rappels (fichier agenda)", onclick: function () { exporterICS([c]); } })]));
    out.push(carte("Relances programmées", planCont));
    var sims = c.simulations || [], ds = sims[0];
    out.push(carte("Préparation à l'entretien", [
      h("p", { style: "margin:0 0 12px", text: sims.length ? sims.length + " simulation(s) faite(s). Dernière le " + lisible(ds.date) + " : " + ds.aise + " à l'aise sur " + ds.n + ", " + ds.retravailler + " à retravailler" + (ds.points != null ? ", " + ds.points + " % des points attendus abordés" : "") + "." : "Aucune simulation pour l'instant. " + ((c.questions || []).length ? c.questions.length + " question(s) préparée(s) spécialement pour cette offre." : "") }),
      ds && ds.aRevoir && ds.aRevoir.length ? h("details", null, [h("summary", { text: "Questions à retravailler" }), h("ul", null, ds.aRevoir.map(function (t) { return h("li", { text: t }); }))]) : null,
      h("a", { class: "bouton primary", href: "#simulation-" + c.id, text: "S'entraîner à l'entretien" })
    ]));

    var ca = c.cvAdapte;
    out.push(carte("CV et lettre pour cette offre", [
      h("p", { style: "margin:0 0 12px", text: ca ? "CV adapté le " + lisible(ca.date) + " : correspondance de " + ca.score + " % avec l'offre." + (ca.lettre ? " Lettre de motivation prête." : " Lettre de motivation pas encore générée.") : "Adaptez votre CV vitrine et générez une lettre de motivation pour cette offre." }),
      h("a", { class: "bouton primary", href: "#adapter-" + c.id, text: ca ? "Voir ou refaire mon CV et ma lettre" : "Adapter mon CV et ma lettre" })
    ]));

    var histo = h("ul", { class: "histo", "aria-label": "Historique, du plus récent au plus ancien" });
    (c.historique.length ? c.historique : [{ date: "", texte: "Aucun échange enregistré." }]).forEach(function (e) { histo.appendChild(h("li", null, [e.date ? h("time", { datetime: e.date, text: lisible(e.date, true) }) : null, e.texte])); });
    var hDate = h("input", { id: "h-date", type: "date", value: iso(aujourdHui()) }), hTexte = h("input", { id: "h-texte", placeholder: "Appel, mail, réponse…" });
    var ajoutH = function () {
      var t = hTexte.value.trim(); if (!t) { annoncer("Écrivez d'abord l'échange."); hTexte.focus(); return; }
      c.historique.unshift({ date: hDate.value || iso(aujourdHui()), texte: t });
      c.historique.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
      enregistrer(); rendre(); annoncer("Échange ajouté à l'historique."); var n = $("h-texte"); if (n) n.focus();
    };
    hTexte.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ajoutH(); } });
    out.push(carte("Historique des échanges", [histo, h("div", { class: "champs deux" }, [
      h("div", { class: "field" }, [h("label", { for: "h-date", text: "Date" }), hDate]),
      h("div", { class: "field" }, [h("label", { for: "h-texte", text: "Nouvel échange" }), hTexte]),
      h("button", { type: "button", class: "full", text: "Ajouter à l'historique", onclick: ajoutH })])]));

    out.push(carte(null, [h("div", { class: "boutons" }, [
      c.url ? h("button", { type: "button", text: "Dupliquer", onclick: function () { dupliquer(c); } }) : null,
      h("button", { type: "button", class: "danger" + (c.url ? "" : " full"), text: "Supprimer", onclick: function () { supprimer(c); } })])]));
    return { titre: c.entreprise, retour: true, onglet: "candidatures", contenu: out };
  }

  function ecranFormulaire(id) {
    var c = id ? trouver(id) : null; if (id && !c) return ecranIntrouvable();
    var v = c || (function () { var x = vierge(); x.preparee = iso(aujourdHui()); return x; })();
    var f = function (k, label, type, opts) {
      var el;
      if (type === "select") { el = h("select", { id: "c-" + k }, opts.map(function (o) { return h("option", { value: o, text: o }); })); el.value = v[k]; }
      else if (type === "textarea") { el = h("textarea", { id: "c-" + k }); el.value = v[k] || ""; }
      else { el = h("input", { id: "c-" + k, type: type || "text", value: v[k] || "", placeholder: opts || null, inputmode: type === "url" ? "url" : null, autocomplete: "off" }); }
      return h("div", { class: "field" + (type === "textarea" ? " full" : "") }, [h("label", { for: "c-" + k, text: label }), el]);
    };
    var err = h("p", { class: "late", role: "alert", id: "erreur", hidden: true });
    var form = h("form", { novalidate: true }, [
      carte("L'offre", [h("div", { class: "champs deux" }, [
        f("entreprise", "Entreprise (obligatoire)"), f("poste", "Poste (obligatoire)"),
        f("type", "Type de poste", "select", TYPES), f("priorite", "Priorité", "select", ["Haute", "Normale", "Basse"]),
        f("lieu", "Lieu"), f("contrat", "Contrat", "text", "CDI, CDD, intérim…"), f("salaire", "Salaire"), f("url", "Lien de l'offre", "url", "https://…")])]),
      carte("Suivi", [h("div", { class: "champs deux" }, [
        f("statut", "Statut", "select", STATUTS), f("preparee", "Préparée le", "date"), f("envoyee", "Envoyée le", "date"),
        f("relance", "Prochaine relance (automatique si vide)", "date"), f("entretien", "Date d'entretien", "date"),
        f("canal", "Canal ou intermédiaire", "text", "Site, cabinet, agence…"), f("contact", "Contact (nom, e-mail, téléphone)"), f("documents", "Documents envoyés", "text", "CV, lettre…")])]),
      carte("Notes", [h("div", { class: "champs" }, [f("points", "Points à surveiller", "textarea"), f("notes", "Notes", "textarea")])]),
      err,
      h("div", { class: "boutons" }, [h("a", { class: "bouton", href: c ? "#fiche-" + c.id : "#candidatures", text: "Annuler" }), h("button", { type: "submit", class: "primary", text: "Enregistrer" })])
    ]);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = {}; ["entreprise", "poste", "type", "priorite", "lieu", "contrat", "salaire", "url", "statut", "preparee", "envoyee", "relance", "entretien", "canal", "contact", "documents", "points", "notes"].forEach(function (k) { d[k] = $("c-" + k).value.trim(); });
      if (!d.entreprise || !d.poste) { err.textContent = "Indiquez au moins l'entreprise et le poste."; err.hidden = false; (d.entreprise ? $("c-poste") : $("c-entreprise")).focus(); return; }
      if (d.url && !/^https?:\/\//i.test(d.url)) d.url = "https://" + d.url;
      var cible = c, nouveau = !c;
      if (nouveau) { cible = vierge(); liste.push(cible); }
      var ancien = cible.statut;
      Object.keys(d).forEach(function (k) { if (k !== "statut") cible[k] = d[k]; });
      if (nouveau) { cible.statut = d.statut; journal(cible, "Candidature ajoutée au suivi"); }
      else if (d.statut !== ancien) changerStatut(cible, d.statut);
      if (cible.envoyee && cible.statut === "Prête à envoyer") changerStatut(cible, "Envoyée");
      if (cible.envoyee && !cible.relance && ACTIFS.indexOf(cible.statut) >= 0 && (+cible.nbRelances || 0) < +REG.max) cible.relance = plusJours(cible.envoyee, +REG.d1);
      enregistrer(); location.hash = "#fiche-" + cible.id; setTimeout(function () { annoncer("Candidature " + cible.entreprise + " enregistrée."); }, 150);
    });
    return { titre: c ? "Modifier " + c.entreprise : "Nouvelle candidature", retour: true, onglet: c ? "candidatures" : "ajouter", contenu: [form], focus: "c-entreprise" };
  }

  function texteRelance(c) {
    var n = (+c.nbRelances || 0) + 1, der = n >= +REG.max;
    var envoi = c.envoyee ? ", envoyée le " + lisible(c.envoyee) : "";
    return {
      n: n,
      objet: (n === 1 ? "Relance" : "Relance n° " + n) + " – Candidature au poste de " + c.poste,
      corps: ["Madame, Monsieur,", "",
        n === 1 ? "Je me permets de revenir vers vous au sujet de ma candidature au poste de " + c.poste + envoi + "."
          : "Je me permets de vous relancer " + (der ? "une dernière fois " : "") + "au sujet de ma candidature au poste de " + c.poste + envoi + ", restée sans réponse à ce jour.",
        "Ce poste m'intéresse toujours vivement : mon expérience en contrôle de gestion et en suivi financier correspond aux missions proposées.",
        "Je reste à votre disposition pour un échange, à la date et sous la forme qui vous conviendront.", "",
        "Je vous remercie par avance de votre retour.", "", "Bien cordialement,", "", PROFIL.nom || "[Votre nom]", PROFIL.tel, PROFIL.mail].filter(function (l, i, a) { return l !== "" || i < a.length - 3; }).join("\n")
    };
  }
  function ecranRelance(id) {
    var c = trouver(id); if (!c) return ecranIntrouvable();
    var t = texteRelance(c), mail = emailDe(c.contact);
    var objet = h("input", { id: "msg-objet", value: t.objet }), corps = h("textarea", { id: "msg-corps", style: "min-height:300px" }); corps.value = t.corps;
    var lienMail = h("a", { class: "bouton", id: "lien-mail", text: "Ouvrir dans ma messagerie" });
    var majMail = function () { lienMail.href = "mailto:" + mail + "?subject=" + encodeURIComponent(objet.value) + "&body=" + encodeURIComponent(corps.value); };
    objet.addEventListener("input", majMail); corps.addEventListener("input", majMail); majMail();
    var boutons = [];
    if (navigator.share) boutons.push(h("button", { type: "button", class: "primary full", text: "Envoyer par Gmail, WhatsApp…", onclick: function () {
      navigator.share({ title: objet.value, text: corps.value }).then(function () { annoncer("Message partagé. Pensez à appuyer sur « J'ai envoyé la relance »."); }, function () {});
    } }));
    boutons.push(lienMail);
    boutons.push(h("button", { type: "button", text: "Copier le message", onclick: function () {
      var txt = "Objet : " + objet.value + "\n\n" + corps.value;
      var ok = function () { annoncer("Objet et message copiés."); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { corps.select(); try { document.execCommand("copy"); } catch (e) {} ok(); });
      else { corps.select(); try { document.execCommand("copy"); } catch (e) {} ok(); }
    } }));
    boutons.push(h("button", { type: "button", class: "primary full", text: "J'ai envoyé la relance", onclick: function () {
      var info = enregistrerRelance(c); enregistrer(); location.hash = "#fiche-" + c.id; setTimeout(function () { annoncer("Relance enregistrée. " + info); }, 150);
    } }));
    return { titre: "Relance " + t.n + "/" + REG.max + " : " + c.entreprise, retour: true, onglet: "accueil", focus: "msg-corps", contenu: [
      carte(null, [h("p", { style: "margin:0" }, [c.poste + (c.canal ? " (via " + c.canal + ")" : "") + ". ", mail ? "Destinataire : " + mail + "." : "Aucune adresse e-mail dans le contact : choisissez le destinataire dans votre messagerie."])]),
      carte("Message", [h("div", { class: "champs" }, [h("div", { class: "field" }, [h("label", { for: "msg-objet", text: "Objet" }), objet]), h("div", { class: "field" }, [h("label", { for: "msg-corps", text: "Message (modifiable)" }), corps])])]),
      h("div", { class: "boutons" }, boutons)
    ] };
  }

  var installEvt = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; if (routeCourante === "reglages") rendre(); });
  function ecranReglages() {
    var out = [];
    var estInstallee = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
    var inst = [];
    if (estInstallee) inst.push(h("p", { style: "margin:0", text: "L'application est installée sur cet appareil." }));
    else if (installEvt) inst.push(h("button", { type: "button", class: "primary", text: "Installer l'application sur ce téléphone", onclick: function () { installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; rendre(); }); } }));
    else inst.push(h("p", { style: "margin:0", text: "Pour l'installer : dans Chrome, ouvrez le menu (les trois points en haut à droite), puis « Ajouter à l'écran d'accueil » ou « Installer l'application »." }));
    out.push(carte("Installation", inst));

    var champ = function (k, label, type, min, max) {
      var el = h("input", { id: "r-" + k, type: type, min: min, max: max, value: REG[k], inputmode: type === "number" ? "numeric" : null });
      el.addEventListener("change", function () {
        var v = el.value; if (type === "number") { v = Math.max(min, Math.min(max, parseInt(v, 10) || REG[k])); el.value = v; }
        REG[k] = v; ecrireLS(CLE_REG, JSON.stringify(REG)); annoncer("Réglage enregistré.");
      });
      return h("div", { class: "field" }, [h("label", { for: "r-" + k, text: label }), el]);
    };
    out.push(carte("Relances automatiques", [
      h("p", { class: "muted petit", style: "margin:0 0 12px", text: "Chaque candidature envoyée reçoit son calendrier de relances selon ces réglages." }),
      h("div", { class: "champs deux" }, [champ("d1", "Première relance, jours après l'envoi", "number", 1, 60), champ("d2", "Relances suivantes, jours d'écart", "number", 1, 60), champ("max", "Nombre maximum de relances", "number", 1, 5), champ("heure", "Heure des rappels", "time")])
    ]));

    var notifEtat = !("Notification" in window) ? "indisponible" : Notification.permission;
    out.push(carte("Rappels", [
      h("p", { class: "petit", style: "margin:0 0 12px", text: "Le plus fiable : ajouter les relances à votre agenda. Votre téléphone vous préviendra même quand l'application est fermée." }),
      h("div", { class: "boutons" }, [
        h("button", { type: "button", class: "primary full", text: "Ajouter toutes les relances et entretiens à mon agenda", onclick: function () { exporterICS(liste); } }),
        notifEtat === "default" ? h("button", { type: "button", class: "full", text: "Activer les notifications de l'application", onclick: function () { Notification.requestPermission().then(function (p) { rendre(); annoncer(p === "granted" ? "Notifications activées. Vous serez prévenue des relances du jour à l'ouverture de l'application." : "Notifications refusées."); verifierNotif(true); }); } }) : null
      ]),
      h("p", { class: "muted petit", style: "margin:12px 0 0", text: notifEtat === "granted" ? "Notifications activées : à l'ouverture de l'application, une notification rappelle les relances du jour." : notifEtat === "denied" ? "Notifications bloquées dans les réglages du navigateur." : notifEtat === "indisponible" ? "Ce navigateur ne gère pas les notifications." : "" }),
      h("p", { class: "muted petit", style: "margin:8px 0 0", text: "Sur un Samsung : ouvrez le fichier téléchargé et choisissez « Agenda Samsung » pour importer les rappels. Pour une seule relance, le bouton « Google Agenda » de chaque fiche crée l'événement directement." })
    ]));

    var champP = function (k, label, type) {
      var el = h("input", { id: "p-" + k, type: type || "text", value: PROFIL[k], autocomplete: k === "nom" ? "name" : k === "prenom" ? "given-name" : k === "tel" ? "tel" : k === "mail" ? "email" : k === "ville" ? "address-level2" : "off" });
      el.addEventListener("change", function () { PROFIL[k] = el.value.trim(); ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); annoncer("Profil enregistré."); });
      return h("div", { class: "field" }, [h("label", { for: "p-" + k, text: label }), el]);
    };
    out.push(carte("Mon profil et connexion", [h("p", { style: "margin:0 0 12px", text: "Vos informations, votre métier recherché, votre CV vitrine et votre code de connexion sont réunis dans Mon profil." }), h("a", { class: "bouton primary", href: "#profil", text: "Ouvrir Mon profil" })]));
    var typesTa = h("textarea", { id: "r-types", rows: 6 }); typesTa.value = TYPES.join("\n");
    typesTa.addEventListener("change", function () { var t = typesTa.value.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); if (t.indexOf("Autre") < 0) t.push("Autre"); TYPES = t; REG.types = t; ecrireLS(CLE_REG, JSON.stringify(REG)); typesTa.value = t.join("\n"); annoncer("Catégories enregistrées."); });
    out.push(carte("Catégories de postes", [h("div", { class: "field" }, [h("label", { for: "r-types", text: "Une catégorie par ligne" }), typesTa]), h("p", { class: "muted petit", style: "margin:8px 0 0", text: "Elles servent à classer et filtrer vos candidatures. Les six premières ont chacune leur couleur." })]));
    var gmChamp = h("input", { id: "g-client", type: "text", value: GM.clientId, autocomplete: "off", spellcheck: "false", "aria-describedby": "g-aide" });
    gmChamp.addEventListener("change", function () { GM.clientId = gmChamp.value.trim(); gmSauver(); rendre(); annoncer(GM.clientId ? "Identifiant Google enregistré." : "Identifiant Google effacé."); });
    out.push(carte("Réponses par e-mail (Gmail, option avancée)", [
      h("div", { class: "field" }, [h("label", { for: "g-client", text: "Identifiant client Google" }), gmChamp]),
      h("p", { id: "g-aide", class: "muted petit", style: "margin:8px 0 12px", text: "Option réservée aux personnes qui ont créé leur propre accès Google. Il se termine par « .apps.googleusercontent.com ». L'accès à Gmail est en lecture seule." }),
      h("div", { class: "boutons" }, [
        GM.clientId ? h("a", { class: "bouton primary full", href: "#emails", text: "Vérifier mes e-mails" }) : null,
        gmJeton ? h("button", { type: "button", class: "full", text: "Se déconnecter de Gmail", onclick: function () { try { google.accounts.oauth2.revoke(gmJeton, function () {}); } catch (x) {} gmJeton = null; rendre(); annoncer("Déconnectée de Gmail."); } }) : null])
    ]));
    var dSauv = lireLS(CLE_SAUV);
    var imp = h("input", { id: "f-import", type: "file", accept: ".json,application/json" });
    imp.addEventListener("change", importer);
    out.push(carte("Sauvegarde", [
      h("p", { class: "petit", style: "margin:0 0 12px", text: (dSauv ? "Dernière sauvegarde le " + lisible(dSauv) + ". " : "Aucune sauvegarde pour l'instant. ") + "Les candidatures sont enregistrées sur ce téléphone. Une sauvegarde permet de les retrouver sur un autre appareil, par exemple l'outil sur ordinateur, ou après un changement de téléphone." }),
      h("div", { class: "boutons" }, [
        h("button", { type: "button", class: "primary full", text: "Télécharger une sauvegarde", onclick: sauvegarder }),
        h("button", { type: "button", class: "full", text: "Exporter en tableau (CSV)", onclick: exporterCSV })
      ]),
      h("div", { class: "field", style: "margin-top:12px" }, [h("label", { for: "f-import", text: "Restaurer une sauvegarde (fichier .json)" }), imp])
    ]));
    out.push(carte("Écran de bienvenue", [h("a", { class: "bouton", href: "#bienvenue", text: "Revoir l'écran de bienvenue" })]));
    out.push(carte("À propos", [h("p", { class: "muted petit", style: "margin:0 0 8px", text: APP_NOM + ", version 4. Fonctionne sans connexion. Vos données restent sur ce téléphone : elles ne sont envoyées à aucun serveur." }), h("a", { href: "#confidentialite", text: "Confidentialité et mentions légales" })]));
    return { titre: "Réglages", onglet: "reglages", contenu: out };
  }
  /* ================= Réponses par e-mail (Gmail, lecture seule) ================= */
  var CLE_GMAIL = "suivi-candidatures-valerie-gmail";
  var GM = { clientId: "", vus: [], propositions: [], derniere: "" };
  try { var g0 = JSON.parse(lireLS(CLE_GMAIL) || "null"); if (g0) Object.keys(GM).forEach(function (k) { if (g0[k] != null) GM[k] = g0[k]; }); } catch (e) {}
  function gmSauver() { ecrireLS(CLE_GMAIL, JSON.stringify(GM)); }
  var gmJeton = null, gmExpire = 0, gmEnCours = false, gmMessage = "";
  var GM_API = "https://gmail.googleapis.com/gmail/v1/users/me/";

  function sansAccents(t) { return (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function nomCourt(entreprise) { return (entreprise || "").replace(/\(.*?\)/g, " ").replace(/\b(sa|sas|sarl|groupe|group|france|cabinet|the)\b/gi, " ").replace(/\s+/g, " ").trim(); }
  var GENERIQUES = /^(d'|l'|(de|du|des|la|le|les|un|une|mutuelle|cabinet|societe|banque|groupe|entreprise|client|a definir)(\s|$))/;
  function motCle(c) {
    var n = nomCourt(c.entreprise); if (!n || GENERIQUES.test(sansAccents(n))) return "";
    var m1 = n.split(" ")[0]; return m1.length >= 4 && !GENERIQUES.test(sansAccents(m1)) ? m1 : n;
  }
  function domaineDe(c) { var m = emailDe(c.contact); if (!m) return ""; var d = m.split("@")[1].toLowerCase(); return /gmail|yahoo|hotmail|outlook|live|orange|free|laposte|icloud/.test(d) ? "" : d; }
  function suivies() { return liste.filter(function (c) { return c.entreprise && ["À chercher", "Abandonnée"].indexOf(c.statut) < 0; }); }

  function classer(texte) {
    var t = sansAccents(texte);
    if (/regret|pas (ete )?retenu|ne pas donner suite|ne pouvons pas donner suite|pas pu etre retenue|ne correspond pas|autre candidat|candidature n.a pas|pas ete selectionne|unfortunately|not been selected/.test(t)) return { type: "Refus", statut: "Refusée" };
    if (/promesse d.embauche|proposition d.embauche|proposition de contrat|offre d.emploi qui vous|heureux de vous proposer le poste|job offer/.test(t)) return { type: "Offre", statut: "Offre reçue" };
    if (/entretien|rencontrer|echange telephonique|echanger avec vous|vos disponibilites|rendez-vous|convocation|visio|teams|interview/.test(t)) return { type: "Entretien", statut: "Entretien" };
    if (/bien recu|accuse de reception|avons recu votre candidature|merci pour votre candidature|merci de votre candidature|candidature a bien ete/.test(t)) return { type: "Accusé de réception", statut: "" };
    return { type: "Réponse à lire", statut: "" };
  }
  function candidaturesPour(m) {
    var texte = sansAccents(m.de + " " + m.sujet + " " + m.extrait), dom = (emailDe(m.de) || "").split("@")[1] || "";
    return suivies().filter(function (c) {
      var d = domaineDe(c); if (d && dom && (dom === d || dom.slice(-d.length - 1) === "." + d)) return true;
      var k = sansAccents(motCle(c)); if (k.length < 3) return false;
      return new RegExp("(^|[^a-z0-9])" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)").test(texte);
    }).map(function (c) { return c.id; });
  }
  function requeteGmail() {
    var cs = suivies(), termes = [];
    cs.forEach(function (c) {
      var t = motCle(c); if (t.length >= 3 && termes.indexOf('"' + t + '"') < 0) termes.push('"' + t + '"');
      var d = domaineDe(c); if (d && termes.indexOf("from:" + d) < 0) termes.push("from:" + d);
    });
    var plusAncienne = cs.map(function (c) { return c.envoyee || c.preparee; }).filter(Boolean).sort()[0];
    var jours = plusAncienne ? Math.min(180, Math.max(7, ecart(plusAncienne, iso(aujourdHui())) + 2)) : 60;
    if (GM.derniere) jours = Math.min(jours, Math.max(3, ecart(GM.derniere.slice(0, 10), iso(aujourdHui())) + 2));
    if (!termes.length) return "";
    return "newer_than:" + jours + "d -in:sent -in:chats -in:drafts {" + termes.join(" ") + "}";
  }

  function gmChargerGoogle() {
    return new Promise(function (ok, ko) {
      if (window.google && google.accounts && google.accounts.oauth2) return ok();
      var ex = document.getElementById("gis-script");
      if (ex) { ex.addEventListener("load", function () { ok(); }); ex.addEventListener("error", function () { ko(new Error("reseau")); }); return; }
      var s = document.createElement("script"); s.id = "gis-script"; s.src = "https://accounts.google.com/gsi/client"; s.async = true;
      s.onload = function () { ok(); }; s.onerror = function () { s.remove(); ko(new Error("reseau")); };
      document.head.appendChild(s);
    });
  }
  function gmJetonValide() { return gmJeton && Date.now() < gmExpire - 60000; }
  function gmConnecter() {
    return new Promise(function (ok, ko) {
      if (gmJetonValide()) return ok(gmJeton);
      if (!(window.google && google.accounts && google.accounts.oauth2)) return ko(new Error("Le service de connexion Google n'est pas encore chargé. Vérifiez la connexion internet, puis touchez de nouveau le bouton."));
      var client = google.accounts.oauth2.initTokenClient({
        client_id: GM.clientId, scope: "https://www.googleapis.com/auth/gmail.readonly", hint: PROFIL.mail || undefined,
        callback: function (r) { if (r.error) return ko(new Error("Google a refusé la connexion (" + r.error + ").")); gmJeton = r.access_token; gmExpire = Date.now() + (+r.expires_in || 3600) * 1000; ok(gmJeton); },
        error_callback: function (e) { ko(new Error(e && e.type === "popup_closed" ? "La fenêtre de connexion Google a été fermée." : e && e.type === "popup_failed_to_open" ? "La fenêtre de connexion Google n'a pas pu s'ouvrir. Autorisez les fenêtres pour cette application." : "Connexion à Google impossible.")); }
      });
      client.requestAccessToken({ prompt: "" });
    });
  }
  function gmApi(chemin) {
    return fetch(GM_API + chemin, { headers: { Authorization: "Bearer " + gmJeton } }).then(function (r) {
      if (r.status === 401) { gmJeton = null; throw new Error("La connexion à Gmail a expiré. Touchez de nouveau « Vérifier mes e-mails »."); }
      if (r.status === 403) throw new Error("Gmail refuse l'accès. Vérifiez que l'API Gmail est activée et que cette adresse est bien ajoutée comme utilisatrice test.");
      if (!r.ok) throw new Error("Gmail ne répond pas (erreur " + r.status + "). Réessayez plus tard.");
      return r.json();
    });
  }
  function entete(msg, nom) { var hs = (msg.payload && msg.payload.headers) || []; for (var i = 0; i < hs.length; i++) if (hs[i].name.toLowerCase() === nom.toLowerCase()) return hs[i].value; return ""; }
  function decoder(t) { var d = document.createElement("textarea"); d.innerHTML = t || ""; return d.value; }

  function verifierEmails() {
    if (gmEnCours) return;
    if (!GM.clientId) { annoncer("Ajoutez d'abord l'identifiant client Google dans Réglages."); return; }
    if (!suivies().length) { annoncer("Aucune candidature à surveiller pour l'instant."); return; }
    gmEnCours = true; gmMessage = "Connexion à Gmail…"; rendre(); annoncer("Connexion à Gmail en cours.");
    gmConnecter().then(function () {
      gmMessage = "Recherche des réponses…"; rendre();
      if (!requeteGmail()) return { messages: [] };
      return gmApi("messages?maxResults=50&q=" + encodeURIComponent(requeteGmail()));
    }).then(function (res) {
      var ids = (res.messages || []).map(function (m) { return m.id; }).filter(function (id) { return GM.vus.indexOf(id) < 0; });
      return Promise.all(ids.map(function (id) { return gmApi("messages/" + id + "?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date"); }));
    }).then(function (msgs) {
      var nouvelles = 0;
      msgs.forEach(function (msg) {
        GM.vus.push(msg.id);
        var m = { id: msg.id, fil: msg.threadId, de: entete(msg, "From"), sujet: entete(msg, "Subject") || "(sans objet)", extrait: decoder(msg.snippet), date: iso(new Date(+msg.internalDate || Date.now())) };
        if (PROFIL.mail && sansAccents(m.de).indexOf(sansAccents(PROFIL.mail)) >= 0) return;
        m.cands = candidaturesPour(m); if (!m.cands.length) return;
        var cl = classer(m.sujet + " " + m.extrait); m.type = cl.type; m.statut = cl.statut;
        GM.propositions.push(m); nouvelles++;
      });
      if (GM.vus.length > 800) GM.vus = GM.vus.slice(-800);
      GM.derniere = new Date().toISOString(); gmSauver();
      gmEnCours = false; gmMessage = ""; rendre();
      annoncer(nouvelles ? (nouvelles > 1 ? nouvelles + " nouvelles réponses trouvées. Elles sont listées ci-dessous, à valider." : "1 nouvelle réponse trouvée. Elle est listée ci-dessous, à valider.") : "Aucune nouvelle réponse des entreprises.");
    }).catch(function (err) {
      gmEnCours = false; gmMessage = err.message === "reseau" ? "Impossible de joindre Google. Vérifiez la connexion internet." : err.message; rendre(); annoncer(gmMessage);
    });
  }
  function libelleDate(isoStr) { return isoStr ? new Date(isoStr).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : ""; }

  function ecranEmails() {
    var out = [];
    if (!GM.clientId) {
      out.push(carte("Connexion à Gmail", [
        h("p", { style: "margin:0 0 12px", text: "Pour retrouver automatiquement les réponses des entreprises dans votre boîte Gmail, ajoutez d'abord l'identifiant client Google dans Réglages." }),
        h("a", { class: "bouton primary", href: "#reglages", text: "Aller aux réglages" })]));
      return { titre: "Réponses par e-mail", onglet: "accueil", retour: true, contenu: out };
    }
    gmChargerGoogle().catch(function () {});
    out.push(carte("Vérifier mes e-mails", [
      h("p", { class: "petit", style: "margin:0 0 12px", text: "L'application lit votre boîte Gmail en lecture seule et cherche les réponses des entreprises de vos candidatures. Rien n'est modifié dans Gmail, et rien n'est enregistré sans votre accord." }),
      h("button", { type: "button", id: "btn-verif-mails", class: "primary full", text: gmEnCours ? "Vérification en cours…" : "Vérifier mes e-mails", disabled: gmEnCours, onclick: verifierEmails }),
      gmMessage ? h("p", { class: "petit", role: "status", style: "margin:12px 0 0", text: gmMessage }) : null,
      h("p", { class: "muted petit", style: "margin:12px 0 0", text: GM.derniere ? "Dernière vérification : " + libelleDate(GM.derniere) + "." : "Aucune vérification pour l'instant." })
    ]));

    if (!GM.propositions.length) out.push(carte("Réponses à valider", [h("p", { class: "vide", style: "margin:0", text: "Aucune réponse en attente." })]));
    else {
      out.push(h("h2", { id: "rep-titre", class: "sous-titre", text: GM.propositions.length + (GM.propositions.length > 1 ? " réponses à valider" : " réponse à valider") }));
      GM.propositions.forEach(function (m, i) {
        var cs = m.cands.map(trouver).filter(Boolean);
        var selC = h("select", { id: "rep-c-" + i }, (cs.length ? cs : suivies()).map(function (c) { return h("option", { value: c.id, text: c.entreprise + " – " + c.poste }); }));
        var selS = h("select", { id: "rep-s-" + i }, [h("option", { value: "", text: "Garder le statut actuel" })].concat(STATUTS.map(function (s) { var o = h("option", { value: s, text: s }); if (s === m.statut) o.selected = true; return o; })));
        var nomAff = cs.length === 1 ? cs[0].entreprise : (cs[0] ? nomCourt(cs[0].entreprise) : "Entreprise");
        out.push(h("section", { class: "carte reponse", "aria-labelledby": "rep-h-" + i }, [
          h("h3", { id: "rep-h-" + i, style: "margin:0 0 6px", text: nomAff + " : " + m.type }),
          h("p", { class: "petit", style: "margin:0 0 4px" }, [h("strong", { text: "Reçu le " }), lisible(m.date), h("br"), h("strong", { text: "De : " }), m.de, h("br"), h("strong", { text: "Objet : " }), m.sujet]),
          h("p", { class: "muted petit", style: "margin:0 0 12px", text: "« " + m.extrait + " »" }),
          h("div", { class: "champs deux" }, [
            h("div", { class: "field" }, [h("label", { for: "rep-c-" + i, text: "Candidature concernée" }), selC]),
            h("div", { class: "field" }, [h("label", { for: "rep-s-" + i, text: "Nouveau statut" }), selS])]),
          h("div", { class: "boutons", style: "margin-top:12px" }, [
            h("button", { type: "button", class: "primary", text: "Enregistrer", "aria-label": "Enregistrer la réponse de " + nomAff, onclick: function () { validerReponse(i, selC.value, selS.value); } }),
            h("button", { type: "button", text: "Ignorer", "aria-label": "Ignorer la réponse de " + nomAff, onclick: function () { ignorerReponse(i); } }),
            h("a", { class: "bouton", href: "https://mail.google.com/mail/u/0/#all/" + m.fil, target: "_blank", rel: "noopener", text: "Lire dans Gmail", "aria-label": "Lire l'e-mail de " + nomAff + " dans Gmail" })])
        ]));
      });
    }
    out.push(carte(null, [h("p", { class: "muted petit", style: "margin:0", text: "La détection se fait d'après le nom de l'entreprise et des mots comme « entretien » ou « regret ». Elle peut se tromper, surtout avec les cabinets et les agences d'intérim : vérifiez toujours la candidature et le statut avant d'enregistrer." })]));
    return { titre: "Réponses par e-mail", onglet: "accueil", retour: true, contenu: out };
  }
  function focusApres(i) {
    setTimeout(function () { var b = document.querySelector('[id^="rep-h-"]'); var t = $("btn-verif-mails"); if (b) { b.setAttribute("tabindex", "-1"); b.focus(); } else if (t) t.focus(); }, 50);
  }
  function validerReponse(i, idC, statut) {
    var m = GM.propositions[i], c = trouver(idC); if (!m || !c) return;
    journal(c, "Réponse par e-mail (" + m.type.toLowerCase() + ") : « " + m.sujet + " »", m.date);
    var info = statut ? changerStatut(c, statut) : "";
    GM.propositions.splice(i, 1); gmSauver(); enregistrer(); rendre();
    annoncer("Réponse enregistrée pour " + c.entreprise + (statut ? ". Statut : " + c.statut + ". " + info : ".")); focusApres(i);
  }
  function ignorerReponse(i) { GM.propositions.splice(i, 1); gmSauver(); rendre(); annoncer("Réponse ignorée."); focusApres(i); }

  /* ================= CV vitrine et adaptation aux offres ================= */
  var CLE_CV = "suivi-candidatures-valerie-cv";
  function cvVierge() { return { nom: "", titre: "", ville: "", mobilite: "", tel: "", mail: "", linkedin: "", accord: "f", profil: "", experiences: [], formations: [], competences: "", qualites: "", langues: "" }; }
  function expVierge() { return { poste: "", entreprise: "", lieu: "", debut: "", fin: "", missions: "" }; }
  function formVierge() { return { diplome: "", ecole: "", debut: "", fin: "", detail: "" }; }
  function cvNormaliser(d) {
    var v = cvVierge(); d = d || {};
    Object.keys(v).forEach(function (k) { if (d[k] != null) v[k] = d[k]; });
    v.experiences = (Array.isArray(d.experiences) ? d.experiences : []).map(function (e) { var x = expVierge(); Object.keys(x).forEach(function (k) { if (e[k] != null) x[k] = Array.isArray(e[k]) ? e[k].join("\n") : String(e[k]); }); return x; });
    v.formations = (Array.isArray(d.formations) ? d.formations : []).map(function (e) { var x = formVierge(); Object.keys(x).forEach(function (k) { if (e[k] != null) x[k] = String(e[k]); }); return x; });
    ["competences", "qualites", "langues"].forEach(function (k) { if (Array.isArray(v[k])) v[k] = v[k].join("\n"); });
    return v;
  }
  var CV = cvVierge();
  try { var cv0 = JSON.parse(lireLS(CLE_CV) || "null"); if (cv0) CV = cvNormaliser(cv0); } catch (e) {}
  function cvSauver() { if (!ecrireLS(CLE_CV, JSON.stringify(CV))) annoncer("Attention : le CV n'a pas pu être enregistré."); }
  function cvVide() { return !CV.nom && !CV.experiences.length && !CV.profil; }
  function F(f, m) { return CV.accord === "m" ? m : f; }

  /* ---------- Mots-clés ---------- */
  var KW = [
    ["contrôle de gestion", 3, ["controle de gestion", "controleur de gestion", "controleuse de gestion"]],
    ["analyse financière", 3, ["analyse financiere", "analyste financier", "analyste financiere", "analyses financieres"]],
    ["data analyse", 2, ["data analyse", "data analyst", "data analysis", "analyse de donnees", "analyse des donnees", "traitement de donnees", "traitement et l'analyse de donnees"]],
    ["budget", 3, ["budget", "budgets", "budgetaire", "budgetaires", "processus budgetaire", "processus budgetaires"]],
    ["forecasts", 2, ["forecast", "forecasts", "prevision", "previsions", "reprevision", "reprevisions", "projeter", "projection", "projections", "reestimation", "reestimations"]],
    ["reporting", 3, ["reporting", "reportings"]],
    ["tableaux de bord", 3, ["tableau de bord", "tableaux de bord", "dashboard", "dashboards"]],
    ["analyse des écarts", 2, ["ecart", "ecarts", "analyse des ecarts"]],
    ["indicateurs de performance (KPI)", 2, ["kpi", "indicateurs de performance", "indicateurs"]],
    ["pilotage de la performance", 2, ["pilotage", "piloter", "performance financiere", "pilotage de la performance"]],
    ["clôture des comptes", 3, ["cloture", "clotures", "closing", "arrete des comptes", "arretes comptables"]],
    ["consolidation", 2, ["consolidation", "consolide", "consolides"]],
    ["comptabilité", 2, ["comptabilite", "comptable", "comptables", "ecritures", "ecritures comptables", "saisie comptable"]],
    ["comptabilité fournisseurs", 3, ["comptabilite fournisseurs", "comptable fournisseurs", "comptable fournisseur", "fournisseurs", "fournisseur", "accounts payable"]],
    ["recouvrement client", 2, ["recouvrement", "poste clients", "encours clients", "relances clients", "credit management", "comptabilite clients"]],
    ["rapprochements bancaires", 2, ["rapprochement bancaire", "rapprochements bancaires"]],
    ["lettrage", 2, ["lettrage", "lettrer", "pointage", "pointer"]],
    ["facturation", 2, ["facture", "factures", "facturation"]],
    ["TVA et fiscalité", 2, ["tva", "fiscalite", "declarations fiscales"]],
    ["trésorerie", 2, ["tresorerie", "cash management", "cash"]],
    ["BFR", 1, ["bfr", "besoin en fonds de roulement"]],
    ["DSO", 1, ["dso", "delais de paiement"]],
    ["frais généraux", 2, ["frais generaux", "depenses de fonctionnement", "charges", "couts", "depenses"]],
    ["rentabilité et marge", 2, ["rentabilite", "marge", "marges", "profitabilite"]],
    ["chiffre d'affaires", 2, ["chiffre d'affaires", "chiffres d'affaires", "recettes"]],
    ["immobilisations", 1, ["immobilisation", "immobilisations", "amortissements"]],
    ["contrôle interne", 2, ["controle interne", "mise sous controle", "audit"]],
    ["amélioration des processus", 2, ["amelioration des processus", "amelioration continue", "process", "processus", "optimisation"]],
    ["automatisation", 2, ["automatisation", "automatiser", "digitalisation", "fiabilisation", "fiabiliser"]],
    ["Excel", 3, ["excel"]], ["Power BI", 2, ["power bi", "powerbi"]], ["ERP", 2, ["erp"]], ["SAP", 2, ["sap"]], ["Sage", 2, ["sage"]], ["Cegid", 2, ["cegid"]], ["Oracle", 2, ["oracle"]],
    ["VBA", 1, ["vba", "macros"]], ["SQL", 1, ["sql"]], ["Python", 1, ["python"]], ["Power Query", 1, ["power query"]], ["outils de reporting", 1, ["outils de reporting"]],
    ["administration des ventes (ADV)", 2, ["adv", "administration des ventes"]],
    ["paie", 2, ["paie"]],
    ["assurance", 1, ["assurance", "assurances", "iard", "mutuelle"]], ["Solvabilité 2", 1, ["solvabilite 2", "solvabilite ii"]],
    ["RSE", 1, ["rse", "indicateurs sociaux", "environnementaux"]],
    ["e-commerce et web", 1, ["e-commerce", "ecommerce", "web", "digital"]], ["marketing", 1, ["marketing"]],
    ["anglais", 1, ["anglais", "english"]],
    ["rigueur", 1, ["rigueur", "rigoureux", "rigoureuse"]], ["autonomie", 1, ["autonomie", "autonome"]],
    ["esprit d'analyse", 1, ["esprit d'analyse", "capacite d'analyse", "esprit critique", "analytique"]], ["esprit de synthèse", 1, ["synthese"]],
    ["organisation", 1, ["organisation", "organise", "organisee", "planification"]], ["aisance relationnelle", 1, ["relationnel", "relationnelle", "aisance relationnelle"]],
    ["communication", 1, ["communication", "communiquer"]], ["force de proposition", 1, ["force de proposition", "proactif", "proactive"]],
    ["travail en équipe", 1, ["esprit d'equipe", "travail en equipe", "collaboration"]], ["qualités rédactionnelles", 1, ["redactionnel", "redactionnelles", "redactionnels"]]
  ];
  var SOFT = ["rigueur", "autonomie", "esprit d'analyse", "esprit de synthèse", "organisation", "aisance relationnelle", "communication", "force de proposition", "travail en équipe", "qualités rédactionnelles"];
  var OUTILS = ["Excel", "Power BI", "ERP", "SAP", "Sage", "Cegid", "Oracle", "VBA", "SQL", "Python", "Power Query", "outils de reporting"];
  function nrm(t) { return (t || "").replace(/[’‘]/g, "'").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\*\*/g, ""); }
  function reVar(v) { return new RegExp("(^|[^a-z0-9])" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-z0-9])"); }
  KW.forEach(function (k) { k.push(k[2].map(reVar)); });
  function trouveKW(k, texteNrm) { return k[3].some(function (r) { return r.test(texteNrm); }); }
  function kwDans(texte) { var t = nrm(texte); return KW.filter(function (k) { return trouveKW(k, t); }); }
  var ACC = { a: "[aàâä]", e: "[eéèêë]", i: "[iîï]", o: "[oôö]", u: "[uùûü]", c: "[cç]", "'": "['’]" };
  function reOrig(v) { return v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[aeiouc']/g, function (ch) { return ACC[ch]; }); }
  function marquer(texte, kws) {
    texte = (texte || "").replace(/\*\*/g, "");
    var vars = []; kws.forEach(function (k) { k[2].forEach(function (v) { if (v.length >= 3) vars.push(v); }); });
    if (!vars.length) return texte;
    vars.sort(function (a, b) { return b.length - a.length; });
    var re = new RegExp("(?<![\\p{L}\\d])(" + vars.map(reOrig).join("|") + ")(?![\\p{L}\\d])", "giu");
    return texte.replace(re, "**$1**");
  }
  function lignes(t) { return (t || "").split(/\r?\n/).map(function (l) { return l.replace(/^[\s•●▪◦*·\-–]+/, "").trim(); }).filter(Boolean); }
  function cvTexteComplet() {
    var p = [CV.titre, CV.profil, CV.competences, CV.qualites, CV.langues];
    CV.experiences.forEach(function (e) { p.push(e.poste, e.entreprise, e.missions); });
    CV.formations.forEach(function (f) { p.push(f.diplome, f.detail); });
    return p.join("\n");
  }
  function cvEnTexte() {
    var o = [CV.nom, CV.titre, [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : "", CV.tel, CV.mail, CV.linkedin].filter(Boolean).join(" | "), "", "PROFIL", CV.profil, "", "EXPÉRIENCES PROFESSIONNELLES"];
    CV.experiences.forEach(function (e) { o.push(e.poste + " – " + e.entreprise + (e.lieu ? ", " + e.lieu : "") + " (" + [e.debut, e.fin].filter(Boolean).join(" – ") + ")"); lignes(e.missions).forEach(function (m) { o.push("- " + m); }); });
    o.push("", "FORMATION"); CV.formations.forEach(function (f) { o.push(f.diplome + " – " + f.ecole + " (" + [f.debut, f.fin].filter(Boolean).join(" – ") + ")" + (f.detail ? " : " + f.detail : "")); });
    o.push("", "COMPÉTENCES"); lignes(CV.competences).forEach(function (l) { o.push("- " + l); });
    if (CV.qualites) o.push("Qualités : " + lignes(CV.qualites).join(", "));
    if (CV.langues) o.push("", "LANGUES", lignes(CV.langues).join(" | "));
    return o.join("\n");
  }
  function titrePoste(c) { var p = (c.poste || "").replace(/\(?\s*[hf]\s*\/\s*[hfx]\s*\)?/gi, "").replace(/\s+/g, " ").replace(/[\s–-]+$/, "").trim(); return p || CV.titre; }
  function majuscule(t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

  function adapter(c) {
    var offreKW = kwDans(c.offre), cvN = nrm(cvTexteComplet());
    var presents = offreKW.filter(function (k) { return trouveKW(k, cvN); }), manquants = offreKW.filter(function (k) { return !trouveKW(k, cvN); });
    var total = offreKW.reduce(function (s, k) { return s + k[1]; }, 0), ok = presents.reduce(function (s, k) { return s + k[1]; }, 0);
    var exps = CV.experiences.map(function (e, i) {
      var ms = lignes(e.missions).map(function (m, j) { var n = nrm(m); return { t: m, j: j, s: presents.reduce(function (s, k) { return s + (trouveKW(k, n) ? k[1] : 0); }, 0) }; });
      var cap = i === 0 ? 6 : i < 3 ? 3 : 2;
      var choisies = ms.slice().sort(function (a, b) { return b.s - a.s || a.j - b.j; }).slice(0, cap);
      return { poste: e.poste, entreprise: e.entreprise, lieu: e.lieu, debut: e.debut, fin: e.fin, puces: choisies.map(function (m) { return marquer(m.t, presents); }), notes: choisies.map(function (m) { return m.s; }), score: choisies.reduce(function (s, m) { return s + m.s; }, 0) };
    });
    var comp = lignes(CV.competences).map(function (l) {
      var i = l.indexOf(":"), cat = i > 0 ? l.slice(0, i).trim() : "", items = (i > 0 ? l.slice(i + 1) : l).split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
      items.sort(function (a, b) { return (kwDans(b).some(function (k) { return presents.indexOf(k) >= 0; }) ? 1 : 0) - (kwDans(a).some(function (k) { return presents.indexOf(k) >= 0; }) ? 1 : 0); });
      return { cat: cat, texte: marquer(items.join(", "), presents) };
    });
    var qual = lignes(CV.qualites).join(", ").split(/[,;]/).map(function (x) { return x.trim(); }).filter(Boolean);
    qual.sort(function (a, b) { return (kwDans(b).some(function (k) { return presents.indexOf(k) >= 0; }) ? 1 : 0) - (kwDans(a).some(function (k) { return presents.indexOf(k) >= 0; }) ? 1 : 0); });
    var cles = presents.filter(function (k) { return SOFT.indexOf(k[0]) < 0; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 4).map(function (k) { return k[0]; });
    var titre = titrePoste(c);
    var res = {
      date: iso(aujourdHui()), score: total ? Math.round(100 * ok / total) : 0,
      presents: presents.map(function (k) { return k[0]; }), manquants: manquants.map(function (k) { return k[0]; }), ajoutes: [],
      titre: titre, motsCles: majuscule(cles.join(", ")),
      profil: (CV.profil || "").trim() + (CV.profil ? " " : "") + "Je souhaite aujourd'hui mettre ces compétences au service de votre équipe, sur le poste de " + titre.charAt(0).toLowerCase() + titre.slice(1) + ".",
      experiences: exps, competences: comp, qualites: marquer(qual.join(", "), presents), pourquoi: "", lettre: ""
    };
    ajusterPage(res);
    return res;
  }
  /* Estimation du nombre de lignes, pour tenir sur une page A4 */
  function nbL(t, large) { return Math.max(1, Math.ceil((t || "").replace(/\*\*/g, "").length / (large ? 125 : 112))); }
  function estimer(ad) {
    var n = 5 + (ad.motsCles ? 1 : 0) + (ad.profil ? 1.6 + nbL(ad.profil, true) : 0);
    n += 1.6; ad.experiences.forEach(function (e) { n += 1 + (e.entreprise || e.lieu ? 1 : 0); e.puces.forEach(function (p) { n += nbL(p); }); });
    n += 1.6; CV.formations.forEach(function (f) { n += 1.1 + (f.detail ? 1 : 0); });
    n += 1.6; ad.competences.forEach(function (c) { n += nbL((c.cat || "") + c.texte); }); if (ad.ajoutes.length) n += 1; if (ad.qualites) n += nbL("Qualités : " + ad.qualites);
    if (CV.langues) n += 2.6;
    return n;
  }
  var LIGNES_PAGE = 60;
  function ajusterPage(ad) {
    var garde = 0;
    while (estimer(ad) > LIGNES_PAGE && garde++ < 40) {
      var cible = null, pire = Infinity;
      ad.experiences.forEach(function (e, i) {
        var min = i === 0 ? 3 : 1; if (e.puces.length <= min) return;
        var k = e.puces.length - 1, sc = (e.notes ? e.notes[k] : 0) + (i === 0 ? 2 : 0) - i * 0.1;
        if (sc < pire) { pire = sc; cible = e; }
      });
      if (!cible) break;
      cible.puces.pop(); if (cible.notes) cible.notes.pop();
    }
  }
  function kwParNom(n) { return KW.filter(function (k) { return k[0] === n; }); }

  function elide(mot) { return /^[aeiouyhâàéèêëîïôöûü]/i.test(mot); }
  function genererLettre(c, ad) {
    var ent = (c.entreprise || "").replace(/\(.*?\)/g, "").trim() || "votre entreprise";
    var pres = ad.presents.map(function (n) { return kwParNom(n)[0]; }).filter(Boolean);
    var outils = ad.presents.filter(function (n) { return OUTILS.indexOf(n) >= 0; }).concat(ad.ajoutes.filter(function (n) { return OUTILS.indexOf(n) >= 0; }));
    var metier = ad.presents.filter(function (n) { return OUTILS.indexOf(n) < 0 && SOFT.indexOf(n) < 0; }).concat(ad.ajoutes.filter(function (n) { return OUTILS.indexOf(n) < 0 && SOFT.indexOf(n) < 0; }));
    var soft = ad.presents.filter(function (n) { return SOFT.indexOf(n) >= 0; });
    var liste2 = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1]; };
    var nettoie = function (t) { t = t.replace(/\*\*/g, "").replace(/\.\s*$/, ""); return t.charAt(0).toLowerCase() + t.slice(1); };
    var p = [];
    p.push("Madame, Monsieur,");
    p.push((ad.pourquoi ? ad.pourquoi.trim() + " " : "[Écrivez ici une ou deux phrases sur ce qui vous attire chez " + ent + ".] ") + "C'est pourquoi je vous adresse ma candidature au poste de " + ad.titre.charAt(0).toLowerCase() + ad.titre.slice(1) + ".");
    var e0 = ad.experiences[0], e1 = ad.experiences[1];
    if (e0) {
      var p0 = e0.poste.replace(/\s*\(.*?\)/g, "").toLowerCase();
      var t = "Au cours de mon expérience " + (elide(p0) ? "d'" : "de ") + p0 + " chez " + e0.entreprise.replace(/\s*\(.*?\)/g, "") + ", mes principales réalisations ont été les suivantes : " + e0.puces.slice(0, 3).map(nettoie).join(" ; ") + ".";
      if (e1) { var k1 = kwDans(e1.puces.join(" ")).filter(function (k) { return pres.indexOf(k) >= 0 && SOFT.indexOf(k[0]) < 0; }).map(function (k) { return k[0]; }).slice(0, 3); var p1 = e1.poste.replace(/\s*\(.*?\)/g, "").toLowerCase(); t += " Auparavant, en tant " + (elide(p1) ? "qu'" : "que ") + p1 + " chez " + e1.entreprise.replace(/\s*\(.*?\)/g, "") + (k1.length ? ", j'ai développé mes compétences en " + liste2(k1) : ", j'ai consolidé mes bases") + "."; }
      p.push(t);
    }
    var t2 = [];
    if (outils.length) t2.push("Je maîtrise " + liste2(outils.slice(0, 4)) + ".");
    if (metier.length) t2.push("Je suis à l'aise avec les sujets au cœur de votre offre : " + liste2(metier.slice(0, 5)) + ".");
    if (CV.formations[0]) t2.push("Ma formation, " + CV.formations[0].diplome.replace(/\s*\(.*?\)/g, "") + ", m'a donné des bases solides pour ce poste.");
    if (t2.length) p.push(t2.join(" "));
    if (soft.length) p.push(majuscule(liste2(soft.slice(0, 4))) + " : ces qualités que vous recherchez sont celles que je mets en œuvre au quotidien.");
    p.push("Je serais " + F("heureuse", "heureux") + " de vous présenter mon parcours lors d'un entretien. Je vous remercie de l'attention portée à ma candidature et vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.");
    p.push(CV.nom);
    return p.join("\n\n");
  }
  function demandeClaude(c) {
    return "Bonjour Claude. Adapte mon CV et rédige ma lettre de motivation pour l'offre ci-dessous.\n\n" +
      "Règles :\n- CV d'une seule page, compatible avec les logiciels de tri (ATS) : une colonne, sans tableau, sans image, titres de rubriques classiques.\n" +
      "- Reprends naturellement les mots-clés de l'offre, avec des phrases naturelles et des verbes d'action.\n" +
      "- N'invente rien : aucune expérience, aucun chiffre, aucune compétence qui ne figure pas dans mon CV vitrine. Si un élément important de l'offre manque, signale-le-moi au lieu de l'ajouter.\n" +
      "- Lettre de motivation naturelle, d'une page, qui parle concrètement de l'entreprise et du poste.\n- Donne-moi le CV et la lettre en fichiers Word et PDF.\n\n" +
      "=== OFFRE : " + (c.entreprise || "") + " – " + (c.poste || "") + " ===\n" + (c.offre || "(colle ici le texte de l'offre)") + "\n\n=== MON CV VITRINE ===\n" + cvEnTexte();
  }

  /* ---------- Import d'un CV (Word, PDF, JSON) ---------- */
  function chargerScript(src) {
    return new Promise(function (ok, ko) {
      if (document.querySelector('script[data-lib="' + src + '"]')) return ok();
      var s = document.createElement("script"); s.src = src; s.setAttribute("data-lib", src);
      s.onload = function () { ok(); }; s.onerror = function () { s.remove(); ko(new Error("Impossible de charger " + src + ". Vérifiez la connexion internet pour la première utilisation.")); };
      document.head.appendChild(s);
    });
  }
  var RE_DATE = /((janv|fevr|févr|mars|avr|mai|juin|juil|aout|août|sept|oct|nov|dec|déc)[a-zéû]*\.?\s*)?(19|20)\d{2}\s*(–|-|—|à|au)\s*((janv|fevr|févr|mars|avr|mai|juin|juil|aout|août|sept|oct|nov|dec|déc)[a-zéû]*\.?\s*)?((19|20)\d{2}|aujourd'hui|aujourd’hui|présent|present|en cours)|((janv|fevr|févr|mars|avr|mai|juin|juil|aout|août|sept|oct|nov|dec|déc)[a-zéû]*\.?\s*)?(19|20)\d{2}/i;
  function sectionDe(l) {
    var n = nrm(l).replace(/[^a-z' ]/g, "").trim(); if (n.length > 40) return "";
    if (/^(profil|resume|a propos|presentation|objectif)/.test(n)) return "profil";
    if (/^(experiences?|parcours professionnel)/.test(n)) return "exp";
    if (/^(formations?|etudes|diplomes|education)/.test(n)) return "form";
    if (/^(competences|outils|logiciels|savoir faire|informatique)/.test(n)) return "comp";
    if (/^(qualites|savoir etre|aptitudes)/.test(n)) return "qual";
    if (/^langues?/.test(n)) return "lang";
    if (/^(centres d'interet|loisirs|interets)/.test(n)) return "ignorer";
    return "";
  }
  function analyserTexteCV(texte) {
    var d = cvVierge(), ls = texte.split(/\r?\n/).map(function (l) { return l.replace(/\t+/g, "   ").replace(/\s+$/, ""); }).filter(function (l) { return l.trim(); });
    var tout = texte;
    var mail = tout.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i); if (mail) d.mail = mail[0];
    var tel = tout.match(/(\+33\s?[1-9](?:[\s.]?\d{2}){4}|0[1-9](?:[\s.]?\d{2}){4})/); if (tel) d.tel = tel[1];
    var li = tout.match(/linkedin\.com\/in\/[A-Za-z0-9\-_%]+/i); if (li) d.linkedin = li[0];
    var mob = tout.match(/mobilit[ée]\s*:\s*([^|\n]+)/i); if (mob) d.mobilite = mob[1].trim();
    var sec = "debut", cur = null, curF = null, entete = [];
    ls.forEach(function (brut) {
      var l = brut.trim(), s = sectionDe(l);
      if (s) { sec = s; cur = null; curF = null; return; }
      var puce = /^[•●▪◦*·\-–]\s*/.test(l); l = l.replace(/^[•●▪◦*·\-–]\s*/, "");
      if (sec === "debut") { entete.push(l); return; }
      if (sec === "profil") { d.profil += (d.profil ? " " : "") + l; return; }
      if (sec === "exp") {
        var m = !puce && l.length < 130 && l.match(RE_DATE);
        if (m && !(m.index <= 2 || m.index + m[0].length >= l.length - 3)) m = null;
        if (m) {
          var dates = m[0], tt = l.replace(dates, "").replace(/[\s|,–—-]+$/, "").replace(/^[\s|,–—-]+/, "").trim(), dd = dates.split(/\s*(?:–|—|\s-\s|-(?=\s*[A-Za-z0-9])|\sà\s|\sau\s)\s*/);
          cur = expVierge(); cur.debut = (dd[0] || "").trim(); cur.fin = (dd[1] || "").trim();
          var parts = tt.split(/\s+[–—|]\s+|\s{3,}/); if (parts.length > 1 && parts[parts.length - 1].trim().length <= 12) { parts = [parts.join(" – ")]; } cur.poste = (parts[0] || "").trim(); if (parts[1]) cur.entreprise = parts.slice(1).join(", ").trim();
          if (!cur.poste && d.experiences.length && !lignes(d.experiences[d.experiences.length - 1].missions).length) { /* rien */ }
          d.experiences.push(cur); return;
        }
        if (cur && !cur.entreprise && !puce && !lignes(cur.missions).length && l.length < 90) { var p2 = l.split(/,\s*/); cur.entreprise = p2[0]; if (p2.length > 1) cur.lieu = p2.slice(1).join(", "); return; }
        if (!cur) { cur = expVierge(); cur.poste = l; d.experiences.push(cur); return; }
        cur.missions += (cur.missions ? "\n" : "") + l; return;
      }
      if (sec === "form") {
        var mf = l.match(RE_DATE);
        if (mf && !puce) { curF = formVierge(); var df = mf[0].split(/\s*(?:–|—|-|à|au)\s*/); curF.debut = (df[0] || "").trim(); curF.fin = (df[1] || "").trim(); var tf = l.replace(mf[0], "").replace(/[\s|,–—-]+$/, "").trim(), pf = tf.split(/\s+[–—|]\s+|\s{3,}|,\s+/); curF.diplome = pf[0] || ""; curF.ecole = pf.slice(1).join(", "); d.formations.push(curF); return; }
        if (curF && !curF.ecole && l.length < 80) { curF.ecole = l; return; }
        if (curF) { curF.detail += (curF.detail ? " " : "") + l; return; }
        curF = formVierge(); curF.diplome = l; d.formations.push(curF); return;
      }
      if (sec === "comp") { d.competences += (d.competences ? "\n" : "") + l; return; }
      if (sec === "qual") { d.qualites += (d.qualites ? "\n" : "") + l; return; }
      if (sec === "lang") { d.langues += (d.langues ? "\n" : "") + l.replace(/\s*\|\s*/g, "\n"); return; }
    });
    var ent = entete.filter(function (l) { return !/@|\+33|\d{2}[\s.]\d{2}[\s.]\d{2}|linkedin/i.test(l); });
    if (ent[0]) d.nom = ent[0]; if (ent[1]) d.titre = ent[1];
    var villeL = entete.find(function (l) { return /mobilit|\(\d{2}\)|\|/.test(l); }); if (villeL) { var v = villeL.split("|")[0].replace(/mobilit[ée].*/i, "").trim(); if (v && v.length < 40 && !/@/.test(v)) d.ville = v; }
    if (/contr[ôo]leuse|assistante|charg[ée]e|comptable|gestionnaire/i.test(d.titre || "") && /euse|ante|ée\b/i.test(d.titre || "")) d.accord = "f";
    return d;
  }
  function lireFichierCV(f) {
    var nom = (f.name || "").toLowerCase();
    if (/\.json$/.test(nom)) return f.text().then(function (t) { var d = JSON.parse(t); return cvNormaliser(d.cv || d); });
    if (/\.docx$/.test(nom)) return chargerScript("lib-mammoth.js").then(function () { return f.arrayBuffer(); }).then(function (b) { return mammoth.extractRawText({ arrayBuffer: b }); }).then(function (r) { return analyserTexteCV(r.value); });
    if (/\.pdf$/.test(nom)) return chargerScript("lib-pdf.js").then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = "lib-pdf-worker.js"; return f.arrayBuffer();
    }).then(function (b) { return pdfjsLib.getDocument({ data: b }).promise; }).then(function (pdf) {
      var pages = []; for (var i = 1; i <= pdf.numPages; i++) pages.push(pdf.getPage(i).then(function (p) { return p.getTextContent(); }));
      return Promise.all(pages).then(function (tcs) {
        var txt = ""; tcs.forEach(function (tc) { var y = null; tc.items.forEach(function (it) { var yy = Math.round(it.transform[5]); if (y !== null && Math.abs(yy - y) > 2) txt += "\n"; else if (y !== null && it.str && !/\s$/.test(txt)) txt += (Math.abs(yy - y) <= 2 && it.transform[4] > 300 ? "   " : ""); txt += it.str; y = yy; }); txt += "\n"; });
        return analyserTexteCV(txt);
      });
    });
    return Promise.reject(new Error("Format non reconnu. Choisissez un fichier Word (.docx), PDF ou un CV vitrine (.json)."));
  }

  /* ---------- Export Word ---------- */
  function slug(t) { return (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\([^)]*\)/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, ""); }
  function telechargerBlob(nom, blob) { var url = URL.createObjectURL(blob); var a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); }
  function docxCV(ad, nomFichier) {
    return chargerScript("lib-docx.js").then(function () {
      var D = window.docx, BLEU = "1F3864";
      var rich = function (t, size) { return (t || "").split("**").map(function (x, i) { return new D.TextRun({ text: x, size: size || 20, bold: i % 2 === 1 }); }); };
      var section = function (t) { return new D.Paragraph({ spacing: { before: 150, after: 60 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: BLEU, space: 2 } }, children: [new D.TextRun({ text: t, bold: true, size: 22, color: BLEU })] }); };
      var job = function (titre, droite) { return new D.Paragraph({ spacing: { before: 90, after: 0 }, tabStops: [{ type: D.TabStopType.RIGHT, position: 10546 }], children: [new D.TextRun({ text: titre, bold: true, size: 21 }), new D.TextRun({ text: "\t" + droite, size: 20, color: "444444" })] }); };
      var sub = function (t) { return new D.Paragraph({ spacing: { after: 40 }, children: [new D.TextRun({ text: t, italics: true, size: 20, color: "444444" })] }); };
      var puce = function (t, tete) { return new D.Paragraph({ numbering: { reference: "b", level: 0 }, spacing: { after: 20 }, children: (tete ? [new D.TextRun({ text: tete, bold: true, size: 20, color: BLEU })] : []).concat(rich(t)) }); };
      var centre = function (enfants, apres) { return new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: apres || 0 }, children: enfants }); };
      var ch = [];
      ch.push(centre([new D.TextRun({ text: CV.nom, bold: true, size: 32, color: BLEU })], 20));
      ch.push(centre([new D.TextRun({ text: ad.titre, bold: true, size: 24 })], 20));
      if (ad.motsCles) ch.push(centre([new D.TextRun({ text: ad.motsCles, size: 20, color: BLEU })], 40));
      var l1 = [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : ""].filter(Boolean).join("  |  "), l2 = [CV.tel, CV.mail].filter(Boolean).join("  |  ");
      if (l1) ch.push(centre([new D.TextRun({ text: l1, size: 19 })]));
      var c2 = [new D.TextRun({ text: l2 + (CV.linkedin ? "  |  " : ""), size: 19 })];
      if (CV.linkedin) c2.push(new D.ExternalHyperlink({ link: /^https?:/.test(CV.linkedin) ? CV.linkedin : "https://www." + CV.linkedin.replace(/^www\./, ""), children: [new D.TextRun({ text: CV.linkedin.replace(/^https?:\/\/(www\.)?/, ""), size: 19, color: "0563C1", underline: {} })] }));
      ch.push(centre(c2));
      if (ad.profil) { ch.push(section("Profil")); ch.push(new D.Paragraph({ spacing: { after: 40 }, alignment: D.AlignmentType.JUSTIFIED, children: rich(ad.profil) })); }
      if (ad.experiences.length) { ch.push(section("Expériences professionnelles")); ad.experiences.forEach(function (e) { ch.push(job(e.poste, [e.debut, e.fin].filter(Boolean).join(" – "))); if (e.entreprise || e.lieu) ch.push(sub([e.entreprise, e.lieu].filter(Boolean).join(", "))); e.puces.forEach(function (p) { ch.push(puce(p)); }); }); }
      if (CV.formations.length) { ch.push(section("Formation")); CV.formations.forEach(function (f) { ch.push(job([f.diplome, f.ecole].filter(Boolean).join(" – "), [f.debut, f.fin].filter(Boolean).join(" – "))); if (f.detail) ch.push(sub(f.detail)); }); }
      var comps = ad.competences.slice(); if (ad.ajoutes.length) comps.push({ cat: "Autres", texte: ad.ajoutes.map(function (x) { return "**" + x + "**"; }).join(", ") });
      if (comps.length || ad.qualites) { ch.push(section("Compétences")); comps.forEach(function (c) { ch.push(puce(c.texte, c.cat ? c.cat + " : " : "")); }); if (ad.qualites) ch.push(puce(ad.qualites, "Qualités : ")); }
      if (CV.langues) { ch.push(section("Langues")); ch.push(puce(lignes(CV.langues).join("  |  "))); }
      var doc = new D.Document({ creator: CV.nom, title: "CV - " + ad.titre, styles: { default: { document: { run: { font: "Calibri", size: 20 } } } },
        numbering: { config: [{ reference: "b", levels: [{ level: 0, format: D.LevelFormat.BULLET, text: "•", alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 340, hanging: 220 } } } }] }] },
        sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 560, bottom: 500, left: 680, right: 680 } } }, children: ch }] });
      return D.Packer.toBlob(doc).then(function (b) { telechargerBlob(nomFichier, b); });
    });
  }
  function docxLettre(texte, c, nomFichier) {
    return chargerScript("lib-docx.js").then(function () {
      var D = window.docx, BLEU = "1F3864";
      var ligne = function (t, o) { o = o || {}; return new D.Paragraph({ spacing: { after: 0 }, alignment: o.align, children: [new D.TextRun({ text: t, size: 22, bold: o.bold, color: o.color })] }); };
      var vide = function (n) { return new D.Paragraph({ spacing: { after: n || 200 }, children: [] }); };
      var ch = [ligne(CV.nom, { bold: true, color: BLEU })];
      [[CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : ""].filter(Boolean).join("  |  "), CV.tel, CV.mail].filter(Boolean).forEach(function (t) { ch.push(ligne(t)); });
      ch.push(vide(240)); ch.push(ligne((c.entreprise || "").replace(/\(.*?\)/g, "").trim(), { align: D.AlignmentType.RIGHT, bold: true }));
      ch.push(vide(240)); ch.push(ligne((CV.ville ? CV.ville.replace(/\s*\(\d+\)/, "") + ", le " : "Le ") + new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }), { align: D.AlignmentType.RIGHT }));
      ch.push(vide(240));
      ch.push(new D.Paragraph({ spacing: { after: 240 }, children: [new D.TextRun({ text: "Objet : ", bold: true, size: 22 }), new D.TextRun({ text: "Candidature au poste de " + titrePoste(c).charAt(0).toLowerCase() + titrePoste(c).slice(1), size: 22 })] }));
      var ps = texte.split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean);
      ps.forEach(function (p, i) {
        if (i === ps.length - 1 && p === CV.nom) { ch.push(vide(120)); ch.push(ligne(p, { align: D.AlignmentType.RIGHT, bold: true })); }
        else ch.push(new D.Paragraph({ spacing: { after: 160, line: 276 }, alignment: D.AlignmentType.JUSTIFIED, children: [new D.TextRun({ text: p.replace(/\*\*/g, ""), size: 22 })] }));
      });
      var doc = new D.Document({ creator: CV.nom, title: "Lettre de motivation", styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
        sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 } } }, children: ch }] });
      return D.Packer.toBlob(doc).then(function (b) { telechargerBlob(nomFichier, b); });
    });
  }

  /* ---------- Rendu HTML d'un CV adapté ---------- */
  function richHTML(t) { return (t || "").split("**").map(function (x, i) { return i % 2 ? h("strong", { text: x }) : document.createTextNode(x); }); }
  function apercuCV(ad) {
    var f = h("article", { class: "feuille", "aria-label": "Aperçu du CV adapté" });
    f.appendChild(h("h2", { class: "f-nom", text: CV.nom || "Votre nom" }));
    f.appendChild(h("p", { class: "f-titre", text: ad.titre }));
    if (ad.motsCles) f.appendChild(h("p", { class: "f-cles", text: ad.motsCles }));
    f.appendChild(h("p", { class: "f-contact", text: [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : "", CV.tel, CV.mail, CV.linkedin].filter(Boolean).join(" | ") }));
    var sec = function (t) { f.appendChild(h("h3", { text: t })); };
    if (ad.profil) { sec("Profil"); f.appendChild(h("p", null, richHTML(ad.profil))); }
    if (ad.experiences.length) { sec("Expériences professionnelles"); ad.experiences.forEach(function (e) { f.appendChild(h("h4", null, [e.poste, h("span", { class: "f-dates", text: [e.debut, e.fin].filter(Boolean).join(" – ") })])); if (e.entreprise) f.appendChild(h("p", { class: "f-sub", text: [e.entreprise, e.lieu].filter(Boolean).join(", ") })); f.appendChild(h("ul", null, e.puces.map(function (p) { return h("li", null, richHTML(p)); }))); }); }
    if (CV.formations.length) { sec("Formation"); f.appendChild(h("ul", { class: "f-form" }, CV.formations.map(function (x) { return h("li", null, [h("strong", { text: [x.diplome, x.ecole].filter(Boolean).join(" – ") }), " " + [x.debut, x.fin].filter(Boolean).join(" – "), x.detail ? h("span", { class: "f-sub", text: " " + x.detail }) : null]); }))); }
    var comps = ad.competences.slice(); if (ad.ajoutes.length) comps.push({ cat: "Autres", texte: ad.ajoutes.map(function (x) { return "**" + x + "**"; }).join(", ") });
    if (comps.length || ad.qualites) { sec("Compétences"); f.appendChild(h("ul", null, comps.map(function (c) { return h("li", null, [c.cat ? h("span", { class: "f-cat", text: c.cat + " : " }) : null].concat(richHTML(c.texte))); }).concat(ad.qualites ? [h("li", null, [h("span", { class: "f-cat", text: "Qualités : " })].concat(richHTML(ad.qualites)))] : []))); }
    if (CV.langues) { sec("Langues"); f.appendChild(h("p", { text: lignes(CV.langues).join(" | ") })); }
    return f;
  }

  /* ---------- Écran : Mon CV vitrine ---------- */
  var cvFocus = null;
  function ecranCV() {
    var out = [];
    var imp = h("input", { id: "cv-import", type: "file", accept: ".docx,.pdf,.json,application/pdf,application/json,application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    imp.addEventListener("change", function () {
      var f = imp.files && imp.files[0]; if (!f) return;
      if (!cvVide() && !window.confirm("Remplacer votre CV vitrine actuel par celui du fichier « " + f.name + " » ?")) { imp.value = ""; return; }
      annoncer("Lecture du fichier en cours.");
      lireFichierCV(f).then(function (d) { CV = d; syncIdentite(false); syncIdentite(true); cvFocus = "cv-h-ident"; rendre(); annoncer("CV importé. Vérifiez chaque rubrique : l'import automatique peut mal placer certaines lignes."); })
        .catch(function (err) { annoncer(err.message || "Ce fichier n'a pas pu être lu."); }).then(function () { imp.value = ""; });
    });
    out.push(carte(cvVide() ? "Créer votre CV vitrine" : "Votre CV vitrine", [
      h("p", { class: "petit", style: "margin:0 0 12px", text: "Le CV vitrine rassemble toute votre expérience réelle. Pour chaque offre, l'application en tire un CV adapté et une lettre de motivation. Écrivez une mission par ligne : l'application choisira les plus utiles pour chaque offre." }),
      h("div", { class: "field" }, [h("label", { for: "cv-import", text: "Importer un CV existant (Word, PDF ou fichier CV vitrine)" }), imp]),
      h("div", { class: "boutons", style: "margin-top:12px" }, [
        !cvVide() ? h("button", { type: "button", class: "full", text: "Télécharger mon CV vitrine en Word", onclick: function () { var ad = adapter({ poste: CV.titre, offre: "" }); ad.profil = CV.profil; ad.motsCles = ""; ad.experiences = CV.experiences.map(function (e) { return { poste: e.poste, entreprise: e.entreprise, lieu: e.lieu, debut: e.debut, fin: e.fin, puces: lignes(e.missions) }; }); docxCV(ad, "CV_vitrine_" + slug(CV.nom) + ".docx").then(function () { annoncer("CV vitrine téléchargé."); }).catch(function (e) { annoncer(e.message); }); } }) : null,
        !cvVide() ? h("button", { type: "button", class: "full", text: "Sauvegarder le CV vitrine (fichier .json)", onclick: function () { telecharger("cv-vitrine-" + slug(CV.nom).toLowerCase() + ".json", JSON.stringify({ cv: CV }, null, 2), "application/json"); annoncer("CV vitrine sauvegardé dans Téléchargements."); } }) : null
      ])
    ]));
    var champ = function (obj, k, label, opts) {
      opts = opts || {}; var id = opts.id || "cv-" + k;
      var el = opts.multi ? h("textarea", { id: id, rows: opts.rows || 4 }) : h("input", { id: id, type: opts.type || "text", autocomplete: opts.auto || "off" });
      el.value = obj[k] || "";
      el.addEventListener("change", function () { obj[k] = el.value; cvSauver(); });
      return h("div", { class: "field" + (opts.full ? " full" : "") }, [h("label", { for: id, text: label }), el, opts.aide ? h("p", { class: "muted petit", style: "margin:4px 0 0", text: opts.aide }) : null]);
    };
    var acc = h("select", { id: "cv-accord" }, [h("option", { value: "f", text: "Au féminin (heureuse, formée…)" }), h("option", { value: "m", text: "Au masculin (heureux, formé…)" })]); acc.value = CV.accord;
    acc.addEventListener("change", function () { CV.accord = acc.value; cvSauver(); annoncer("Réglage enregistré."); });
    out.push(h("section", { class: "carte", "aria-labelledby": "cv-h-ident" }, [h("h2", { id: "cv-h-ident", tabindex: "-1", text: "En-tête du CV" }),
      h("p", { style: "margin:0 0 4px" }, [h("strong", { text: PROFIL.nom || "Nom à compléter" })]),
      h("p", { class: "muted petit", style: "margin:0 0 8px", text: [PROFIL.ville, PROFIL.mobilite ? "Mobilité : " + PROFIL.mobilite : "", PROFIL.tel, PROFIL.mail, PROFIL.linkedin].filter(Boolean).join(" | ") || "Coordonnées à compléter" }),
      h("a", { href: "#profil", text: "Modifier mes coordonnées dans Mon profil" }),
      h("div", { class: "champs deux", style: "margin-top:12px" }, [champ(CV, "titre", "Titre du CV (métier visé)"), h("div", { class: "field" }, [h("label", { for: "cv-accord", text: "Accords dans les textes" }), acc])])]));
    out.push(h("section", { class: "carte", "aria-labelledby": "cv-h-profil" }, [h("h2", { id: "cv-h-profil", text: "Profil" }), champ(CV, "profil", "Présentation en 3 ou 4 phrases, sans nommer d'entreprise visée", { multi: true, rows: 6, full: true, aide: "L'application ajoutera à la fin une phrase sur le poste visé." })]));

    var bloc = function (liste0, i, type) {
      var e = liste0[i], estExp = type === "exp", n = i + 1;
      var titre = estExp ? (e.poste || "Nouvelle expérience") + (e.entreprise ? ", " + e.entreprise : "") : (e.diplome || "Nouvelle formation");
      var pre = (estExp ? "exp-" : "form-") + i + "-";
      var bouger = function (d) { var j = i + d; if (j < 0 || j >= liste0.length) return; var t = liste0[i]; liste0[i] = liste0[j]; liste0[j] = t; cvSauver(); cvFocus = (estExp ? "exp-" : "form-") + j + "-titre"; rendre(); annoncer("Déplacé en position " + (j + 1) + "."); };
      var champs = estExp ? [champ(e, "poste", "Intitulé du poste", { id: pre + "poste" }), champ(e, "entreprise", "Entreprise", { id: pre + "entreprise" }), champ(e, "lieu", "Lieu", { id: pre + "lieu" }), champ(e, "debut", "Début (ex. : Sept. 2025)", { id: pre + "debut" }), champ(e, "fin", "Fin (ex. : Sept. 2026, ou Aujourd'hui)", { id: pre + "fin" }),
        champ(e, "missions", "Missions et résultats, une par ligne", { id: pre + "missions", multi: true, rows: 7, full: true, aide: "Mettez toutes vos missions réelles, avec vos chiffres. L'application choisira les plus utiles pour chaque offre." })]
        : [champ(e, "diplome", "Diplôme", { id: pre + "diplome" }), champ(e, "ecole", "École ou université", { id: pre + "ecole" }), champ(e, "debut", "Début (année)", { id: pre + "debut" }), champ(e, "fin", "Fin (année)", { id: pre + "fin" }), champ(e, "detail", "Matières principales (facultatif)", { id: pre + "detail", full: true })];
      return h("div", { class: "bloc-cv" }, [h("h3", { id: pre + "titre", tabindex: "-1", text: (estExp ? "Expérience " : "Formation ") + n + " : " + titre })].concat([h("div", { class: "champs deux" }, champs),
        h("div", { class: "boutons", style: "margin-top:10px" }, [
          i > 0 ? h("button", { type: "button", class: "small", text: "Monter", "aria-label": "Monter « " + titre + " »", onclick: function () { bouger(-1); } }) : null,
          i < liste0.length - 1 ? h("button", { type: "button", class: "small", text: "Descendre", "aria-label": "Descendre « " + titre + " »", onclick: function () { bouger(1); } }) : null,
          h("button", { type: "button", class: "small", text: "Supprimer", "aria-label": "Supprimer « " + titre + " »", onclick: function () { if (!window.confirm("Supprimer « " + titre + " » ?")) return; liste0.splice(i, 1); cvSauver(); cvFocus = estExp ? "cv-h-exp" : "cv-h-form"; rendre(); annoncer("« " + titre + " » supprimée."); } })])]));
    };
    out.push(h("section", { class: "carte", "aria-labelledby": "cv-h-exp" }, [h("h2", { id: "cv-h-exp", tabindex: "-1", text: "Expériences professionnelles (" + CV.experiences.length + ")" }), h("p", { class: "muted petit", style: "margin:0 0 8px", text: "De la plus récente à la plus ancienne." })]
      .concat(CV.experiences.map(function (e, i) { return bloc(CV.experiences, i, "exp"); }))
      .concat([h("button", { type: "button", class: "primary", text: "Ajouter une expérience", onclick: function () { CV.experiences.push(expVierge()); cvSauver(); cvFocus = "exp-" + (CV.experiences.length - 1) + "-poste"; rendre(); annoncer("Nouvelle expérience ajoutée."); } })])));
    out.push(h("section", { class: "carte", "aria-labelledby": "cv-h-form" }, [h("h2", { id: "cv-h-form", tabindex: "-1", text: "Formation (" + CV.formations.length + ")" })]
      .concat(CV.formations.map(function (e, i) { return bloc(CV.formations, i, "form"); }))
      .concat([h("button", { type: "button", class: "primary", text: "Ajouter une formation", onclick: function () { CV.formations.push(formVierge()); cvSauver(); cvFocus = "form-" + (CV.formations.length - 1) + "-diplome"; rendre(); annoncer("Nouvelle formation ajoutée."); } })])));
    out.push(h("section", { class: "carte", "aria-labelledby": "cv-h-comp" }, [h("h2", { id: "cv-h-comp", text: "Compétences, qualités et langues" }),
      champ(CV, "competences", "Compétences, une catégorie par ligne", { multi: true, rows: 5, full: true, aide: "Exemple : Outils : Excel avancé, Power BI, ERP Genesys" }),
      champ(CV, "qualites", "Qualités, séparées par des virgules", { multi: true, rows: 2, full: true }),
      champ(CV, "langues", "Langues, une par ligne", { multi: true, rows: 3, full: true, aide: "Exemple : Anglais : intermédiaire (B2)" })]));
    return { titre: "Mon CV vitrine", onglet: "accueil", retour: true, contenu: out };
  }

  /* ---------- Écran : adapter le CV et la lettre à une offre ---------- */
  function ecranAdapter(id) {
    var c = trouver(id); if (!c) return ecranIntrouvable();
    var out = [], ad = c.cvAdapte;
    if (cvVide()) {
      out.push(carte("Commencez par votre CV vitrine", [h("p", { style: "margin:0 0 12px", text: "Pour adapter un CV à cette offre, l'application a besoin de votre CV vitrine, avec toute votre expérience." }), h("a", { class: "bouton primary", href: "#cv", text: "Créer ou importer mon CV vitrine" })]));
      return { titre: "CV et lettre : " + c.entreprise, retour: true, onglet: "candidatures", contenu: out };
    }
    var ta = h("textarea", { id: "offre-texte", rows: 8, "aria-describedby": "offre-aide" }); ta.value = c.offre || "";
    ta.addEventListener("change", function () { c.offre = ta.value; enregistrer(); });
    out.push(h("section", { class: "carte", "aria-labelledby": "ad-h-offre" }, [h("h2", { id: "ad-h-offre", text: "1. L'offre" }),
      h("div", { class: "field" }, [h("label", { for: "offre-texte", text: "Texte de l'annonce" }), ta, h("p", { id: "offre-aide", class: "muted petit", style: "margin:4px 0 0", text: "Copiez tout le texte de l'annonce, puis collez-le ici." })]),
      h("button", { type: "button", class: "primary full", style: "margin-top:12px", text: ad ? "Refaire l'analyse et l'adaptation" : "Analyser l'offre et adapter mon CV", onclick: function () {
        c.offre = ta.value.trim(); if (c.offre.length < 80) { annoncer("Collez d'abord le texte complet de l'annonce."); ta.focus(); return; }
        var anc = c.cvAdapte; c.cvAdapte = adapter(c); if (anc) c.cvAdapte.pourquoi = anc.pourquoi || "";
        journal(c, "CV adapté à l'offre (correspondance " + c.cvAdapte.score + " %)"); enregistrer(); cvFocus = "ad-h-resultat"; rendre();
        annoncer("Analyse terminée. Correspondance avec votre CV : " + c.cvAdapte.score + " %. " + c.cvAdapte.manquants.length + " mot(s)-clé(s) de l'offre absent(s) de votre CV.");
      } })]));
    if (!ad) return { titre: "CV et lettre : " + c.entreprise, retour: true, onglet: "candidatures", contenu: out };

    var sauver = function () { enregistrer(); };
    var manq = ad.manquants.filter(function (n) { return ad.ajoutes.indexOf(n) < 0; });
    out.push(h("section", { class: "carte", "aria-labelledby": "ad-h-resultat" }, [h("h2", { id: "ad-h-resultat", tabindex: "-1", text: "2. Correspondance avec l'offre : " + ad.score + " %" }),
      h("p", { class: "petit", style: "margin:0 0 8px", text: ad.score >= 75 ? "Très bonne correspondance." : ad.score >= 50 ? "Correspondance correcte : vérifiez les mots-clés absents." : "Correspondance faible : cette offre demande des compétences peu présentes dans votre CV." }),
      h("h3", { text: "Mots-clés de l'offre présents dans votre CV (" + ad.presents.length + ")" }),
      ad.presents.length ? h("ul", { class: "liste-kw" }, ad.presents.map(function (n) { return h("li", { text: n }); })) : h("p", { class: "vide", text: "Aucun." }),
      h("h3", { text: "Mots-clés de l'offre absents de votre CV (" + manq.length + ")" }),
      h("p", { class: "muted petit", style: "margin:0 0 8px", text: "Ajoutez un mot-clé seulement si vous avez vraiment cette compétence : le recruteur vous interrogera dessus." }),
      manq.length ? h("ul", { class: "liste-kw" }, manq.map(function (n) { return h("li", null, [n + " ", h("button", { type: "button", class: "small", text: "Je le maîtrise : l'ajouter", "aria-label": "Je maîtrise « " + n + " » : l'ajouter au CV adapté", onclick: function () { ad.ajoutes.push(n); ajusterPage(ad); sauver(); cvFocus = "ad-h-resultat"; rendre(); annoncer("« " + n + " » ajouté au CV adapté, dans les compétences."); } })]); })) : h("p", { class: "vide", text: "Aucun : votre CV couvre toute l'offre." }),
      ad.ajoutes.length ? h("p", { class: "petit", style: "margin:8px 0 0", text: "Ajoutés par vous : " + ad.ajoutes.join(", ") + "." }) : null]));

    var ch = function (k, label, multi) { var el = multi ? h("textarea", { id: "ad-" + k, rows: 6 }) : h("input", { id: "ad-" + k, type: "text" }); el.value = ad[k] || ""; el.addEventListener("change", function () { ad[k] = el.value; sauver(); var a = document.querySelector(".feuille"); if (a) a.replaceWith(apercuCV(ad)); annoncer("Modification enregistrée."); }); return h("div", { class: "field full" }, [h("label", { for: "ad-" + k, text: label }), el]); };
    var nomCV = "CV_" + slug(CV.nom) + "_" + slug(c.entreprise) + ".docx";
    out.push(h("section", { class: "carte", "aria-labelledby": "ad-h-cv" }, [h("h2", { id: "ad-h-cv", text: "3. Votre CV adapté" }),
      h("p", { class: "muted petit", style: "margin:0 0 12px", text: "Les missions les plus utiles pour cette offre sont placées en premier, et les mots-clés de l'offre sont mis en gras. Pour changer une mission, modifiez votre CV vitrine puis refaites l'adaptation." }),
      h("div", { class: "champs" }, [ch("titre", "Titre du CV"), ch("motsCles", "Ligne de mots-clés sous le titre"), ch("profil", "Profil", true)]),
      h("div", { class: "boutons", style: "margin:12px 0" }, [
        h("button", { type: "button", class: "primary", text: "Télécharger le CV en Word", onclick: function () { annoncer("Préparation du fichier Word."); docxCV(ad, nomCV).then(function () { journal(c, "CV adapté téléchargé (Word)"); enregistrer(); annoncer("CV téléchargé dans le dossier Téléchargements."); }).catch(function (e) { annoncer(e.message); }); } }),
        h("a", { class: "bouton", href: "#imprimer-cv-" + c.id, text: "Version PDF" })]),
      h("details", null, [h("summary", { text: "Lire l'aperçu du CV adapté" }), apercuCV(ad)])]));

    var pq = h("textarea", { id: "ad-pourquoi", rows: 3, "aria-describedby": "pq-aide" }); pq.value = ad.pourquoi || "";
    pq.addEventListener("change", function () { ad.pourquoi = pq.value; sauver(); });
    var lt = h("textarea", { id: "ad-lettre", rows: 16 }); lt.value = ad.lettre || "";
    lt.addEventListener("change", function () { ad.lettre = lt.value; sauver(); annoncer("Lettre enregistrée."); });
    var ent = (c.entreprise || "").replace(/\(.*?\)/g, "").trim() || "cette entreprise";
    out.push(h("section", { class: "carte", "aria-labelledby": "ad-h-lettre" }, [h("h2", { id: "ad-h-lettre", text: "4. Votre lettre de motivation" }),
      h("div", { class: "field" }, [h("label", { for: "ad-pourquoi", text: "Pourquoi " + ent + " ? En une ou deux phrases" }), pq, h("p", { id: "pq-aide", class: "muted petit", style: "margin:4px 0 0", text: "C'est la phrase qui fait la différence : parlez de ce que fait l'entreprise, de ses valeurs ou de ses produits." })]),
      h("button", { type: "button", class: "primary full", style: "margin:12px 0", text: ad.lettre ? "Générer à nouveau la lettre" : "Générer la lettre", onclick: function () {
        ad.pourquoi = pq.value.trim(); if (ad.lettre && !window.confirm("Remplacer la lettre actuelle, y compris vos modifications ?")) return;
        ad.lettre = genererLettre(c, ad); sauver(); cvFocus = "ad-lettre"; rendre(); annoncer("Lettre générée. Relisez-la et modifiez-la si besoin : elle est enregistrée automatiquement."); } }),
      h("div", { class: "field" }, [h("label", { for: "ad-lettre", text: "Texte de la lettre (modifiable)" }), lt]),
      ad.lettre ? h("div", { class: "boutons", style: "margin-top:12px" }, [
        h("button", { type: "button", class: "primary", text: "Télécharger la lettre en Word", onclick: function () { ad.lettre = lt.value; sauver(); docxLettre(ad.lettre, c, "Lettre_" + slug(CV.nom) + "_" + slug(c.entreprise) + ".docx").then(function () { journal(c, "Lettre de motivation téléchargée (Word)"); enregistrer(); annoncer("Lettre téléchargée dans le dossier Téléchargements."); }).catch(function (e) { annoncer(e.message); }); } }),
        h("a", { class: "bouton", href: "#imprimer-lettre-" + c.id, text: "Version PDF" }),
        h("button", { type: "button", text: "Copier la lettre", onclick: function () { copierTexte(lt.value, "Lettre copiée."); } })]) : null]));

    out.push(h("section", { class: "carte", "aria-labelledby": "ad-h-claude" }, [h("h2", { id: "ad-h-claude", text: "5. Pour une offre importante : Claude" }),
      h("p", { class: "petit", style: "margin:0 0 12px", text: "Pour un CV et une lettre entièrement réécrits pour cette offre, copiez la demande préparée, puis collez-la dans Claude. Elle contient l'offre, votre CV vitrine et les consignes : une page, compatible ATS, rien d'inventé." }),
      h("div", { class: "boutons" }, [h("button", { type: "button", class: "primary", text: "Copier la demande pour Claude", onclick: function () { copierTexte(demandeClaude(c), "Demande copiée. Ouvrez Claude et collez-la."); } }), h("a", { class: "bouton", href: "https://claude.ai/new", target: "_blank", rel: "noopener", text: "Ouvrir Claude" })])]));
    return { titre: "CV et lettre : " + c.entreprise, retour: true, onglet: "candidatures", contenu: out };
  }
  function copierTexte(t, msg) {
    var ok = function () { annoncer(msg); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { secours(); }); else secours();
    function secours() { var z = h("textarea", { style: "position:fixed;left:-9999px", "aria-hidden": "true" }); z.value = t; document.body.appendChild(z); z.select(); try { document.execCommand("copy"); ok(); } catch (e) { annoncer("La copie a échoué."); } z.remove(); }
  }
  function ecranImprimer(type, id) {
    var c = trouver(id); if (!c || !c.cvAdapte) return ecranIntrouvable();
    var ad = c.cvAdapte, doc;
    if (type === "cv") doc = apercuCV(ad);
    else {
      doc = h("article", { class: "feuille lettre", "aria-label": "Lettre de motivation" }, [
        h("p", null, [h("strong", { text: CV.nom }), h("br"), [CV.ville, CV.tel, CV.mail].filter(Boolean).join(" | ")]),
        h("p", { class: "f-droite", text: (c.entreprise || "").replace(/\(.*?\)/g, "").trim() }),
        h("p", { class: "f-droite", text: (CV.ville ? CV.ville.replace(/\s*\(\d+\)/, "") + ", le " : "Le ") + new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) }),
        h("p", null, [h("strong", { text: "Objet : " }), "Candidature au poste de " + titrePoste(c).charAt(0).toLowerCase() + titrePoste(c).slice(1)])
      ].concat((ad.lettre || "").split(/\n\s*\n/).filter(function (x) { return x.trim(); }).map(function (p) { return h("p", { text: p.trim() }); })));
    }
    return { titre: type === "cv" ? "CV : " + c.entreprise : "Lettre : " + c.entreprise, retour: true, onglet: "candidatures", impression: true, contenu: [
      h("div", { class: "carte no-print" }, [h("p", { class: "petit", style: "margin:0 0 12px", text: "Touchez le bouton, puis choisissez « Enregistrer au format PDF » comme imprimante." }), h("button", { type: "button", class: "primary full", text: "Imprimer ou enregistrer en PDF", onclick: function () { window.print(); } })]), doc] };
  }

  /* ================= Recherche d'offres, partage, bienvenue, confidentialité ================= */
  var CLE_RECH = "suivi-candidatures-valerie-recherche", CLE_BIENV = "suivi-candidatures-valerie-bienvenue";
  var RECH = { q: "", l: "", c: "" };
  try { var rq0 = JSON.parse(lireLS(CLE_RECH) || "null"); if (rq0) Object.keys(RECH).forEach(function (k) { if (rq0[k] != null) RECH[k] = rq0[k]; }); } catch (e) {}
  if (!RECH.q) RECH.q = PROFIL.metier || ""; if (!RECH.l) RECH.l = PROFIL.ville || "";
  var PARTAGE = null, CLE_BROUILLON = "suivi-candidatures-valerie-brouillon-offre";
  var BROUILLON = { ent: "", poste: "", lien: "", texte: "" };
  try { var br0 = JSON.parse(lireLS(CLE_BROUILLON) || "null"); if (br0) Object.keys(BROUILLON).forEach(function (k) { if (br0[k]) BROUILLON[k] = br0[k]; }); } catch (e) {}
  function sauverBrouillon() { ecrireLS(CLE_BROUILLON, JSON.stringify(BROUILLON)); }
  function nettoyerLien(u) { return (u || "").replace(/#:~:text=.*$/, "").replace(/[)\].,;]+$/, ""); }
  (function () {
    try {
      var p = new URLSearchParams(location.search), t = p.get("titre") || "", x = p.get("texte") || "", u = p.get("lien") || "";
      if (t || x || u) {
        if (!u) { var mu = x.match(/https?:\/\/\S+/); if (mu) { u = mu[0]; x = x.replace(u, "").trim(); } }
        u = nettoyerLien(u);
        PARTAGE = { titre: t, texte: x, lien: u };
        if (u && !BROUILLON.lien) BROUILLON.lien = u;
        if (x.length > 150) BROUILLON.texte = BROUILLON.texte ? BROUILLON.texte + "\n\n" + x : x;
        if (!BROUILLON.poste) BROUILLON.poste = devinerPoste(t, x.length > 150 ? x : "");
        if (!BROUILLON.ent) BROUILLON.ent = devinerEntreprise(t, x.length > 150 ? x : "");
        sauverBrouillon();
        history.replaceState(null, "", location.pathname + "#offres");
      }
    } catch (e) {}
  })();
  var enc = encodeURIComponent;
  var CONTRATS = ["", "CDI", "CDD", "Alternance", "Stage", "Intérim", "Freelance"];
  var SITES = [
    ["France Travail", "Toutes les offres publiques et partenaires", function (q, l, c) { return "https://candidat.francetravail.fr/offres/recherche?motsCles=" + enc([q, c].filter(Boolean).join(" ")) + "&offresPartenaires=true"; }],
    ["Indeed", "Le plus grand nombre d'annonces", function (q, l, c) { return "https://fr.indeed.com/jobs?q=" + enc([q, c].filter(Boolean).join(" ")) + "&l=" + enc(l); }],
    ["HelloWork", "Annonces françaises, tous secteurs", function (q, l, c) { return "https://www.hellowork.com/fr-fr/emploi/recherche.html?k=" + enc([q, c].filter(Boolean).join(" ")) + "&l=" + enc(l); }],
    ["APEC", "Postes de cadres", function (q, l, c) { return "https://www.apec.fr/candidat/recherche-emploi.html/emploi?motsCles=" + enc([q, c, l].filter(Boolean).join(" ")); }],
    ["Welcome to the Jungle", "Start-up et entreprises qui recrutent", function (q, l, c) { return "https://www.welcometothejungle.com/fr/jobs?query=" + enc([q, c].filter(Boolean).join(" ")) + "&aroundQuery=" + enc(l); }],
    ["LinkedIn", "Offres et réseau professionnel", function (q, l, c) { return "https://www.linkedin.com/jobs/search/?keywords=" + enc([q, c].filter(Boolean).join(" ")) + "&location=" + enc(l); }],
    ["Google", "Regroupe les annonces de nombreux sites", function (q, l, c) { return "https://www.google.com/search?q=" + enc([q, c, "emploi", l].filter(Boolean).join(" ")) + "&ibp=htl;jobs"; }]
  ];
  function siteDe(url) {
    var u = (url || "").toLowerCase();
    var t = [["francetravail", "France Travail"], ["indeed", "Indeed"], ["hellowork", "HelloWork"], ["apec", "APEC"], ["welcometothejungle", "Welcome to the Jungle"], ["linkedin", "LinkedIn"], ["google", "Google"], ["jobteaser", "JobTeaser"], ["monster", "Monster"], ["cadremploi", "Cadremploi"]];
    for (var i = 0; i < t.length; i++) if (u.indexOf(t[i][0]) >= 0) return t[i][1];
    return u ? "Site de l'entreprise ou autre" : "";
  }
  function devinerPoste(titre, texte) {
    var t = (titre || "").split(/\s[-–|]\s/)[0].replace(/^(offre d'emploi|offre|emploi|job)\s*:?\s*/i, "").trim();
    if (t && t.length <= 90) return t;
    var l = (texte || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean)[0] || "";
    return l.length <= 90 ? l : "";
  }
  function devinerEntreprise(titre, texte) {
    var p = (titre || "").split(/\s[-–|]\s/); if (p.length >= 3) return p[1].trim();
    var m = (texte || "").match(/(?:^|\n)\s*(?:entreprise|soci[ée]t[ée]|employeur)\s*:\s*([^\n]{2,60})/i) || (texte || "").match(/\b([A-Z][\wÀ-ÿ&'.-]+(?:\s[A-Z][\wÀ-ÿ&'.-]+){0,3})\s+recrute\b/);
    return m ? m[1].trim() : "";
  }

  function ecranOffres() {
    var out = [];
    var sauverRech = function () { ecrireLS(CLE_RECH, JSON.stringify(RECH)); };
    var liens = h("ul", { class: "liste-sites", id: "liste-sites", "aria-live": "off" });
    var majLiens = function () {
      liens.innerHTML = "";
      SITES.forEach(function (s) {
        liens.appendChild(h("li", null, [h("a", { class: "bouton full", href: s[2](RECH.q, RECH.l, RECH.c), target: "_blank", rel: "noopener", "aria-label": "Chercher sur " + s[0] + " (s'ouvre dans le navigateur)" }, [h("strong", { text: s[0] }), h("span", { class: "muted petit", text: s[1] })])]));
      });
    };
    var iq = h("input", { id: "of-q", type: "search", value: RECH.q, autocomplete: "off", placeholder: "Ex. : contrôleur de gestion" });
    var il = h("input", { id: "of-l", type: "text", value: RECH.l, autocomplete: "address-level2", placeholder: "Ex. : Paris, Lyon, télétravail" });
    var ic = h("select", { id: "of-c" }, CONTRATS.map(function (c) { var o = h("option", { value: c, text: c || "Tous les contrats" }); if (c === RECH.c) o.selected = true; return o; }));
    [iq, il].forEach(function (el) { el.addEventListener("input", function () { RECH.q = iq.value.trim(); RECH.l = il.value.trim(); majLiens(); sauverRech(); }); });
    ic.addEventListener("change", function () { RECH.c = ic.value; majLiens(); sauverRech(); });
    majLiens();
    out.push(h("section", { class: "carte", "aria-labelledby": "of-h-rech" }, [h("h2", { id: "of-h-rech", text: "Chercher des offres" }),
      h("div", { class: "champs deux" }, [
        h("div", { class: "field" }, [h("label", { for: "of-q", text: "Métier ou mots-clés" }), iq]),
        h("div", { class: "field" }, [h("label", { for: "of-l", text: "Ville ou région" }), il]),
        h("div", { class: "field" }, [h("label", { for: "of-c", text: "Type de contrat" }), ic])]),
      h("p", { class: "muted petit", style: "margin:12px 0 8px", text: "Choisissez un site : la recherche s'ouvre déjà remplie. Quand une annonce vous plaît, utilisez le bouton « Partager » du navigateur et choisissez " + APP_NOM + ", ou copiez l'annonce dans le formulaire ci-dessous." }),
      liens]));

    var fe = h("input", { id: "of-ent", type: "text", value: BROUILLON.ent, autocomplete: "organization" });
    var fp = h("input", { id: "of-poste", type: "text", value: BROUILLON.poste, autocomplete: "off" });
    var fu = h("input", { id: "of-lien", type: "url", value: BROUILLON.lien, autocomplete: "url", inputmode: "url" });
    var ft = h("textarea", { id: "of-texte", rows: 8, "aria-describedby": "of-texte-aide" }); ft.value = BROUILLON.texte;
    var memo = function () { BROUILLON.ent = fe.value; BROUILLON.poste = fp.value; BROUILLON.lien = fu.value; BROUILLON.texte = ft.value; sauverBrouillon(); };
    [fe, fp, fu, ft].forEach(function (el) { el.addEventListener("change", memo); });
    var completer = function () { if (!fp.value) fp.value = devinerPoste("", ft.value); if (!fe.value) fe.value = devinerEntreprise("", ft.value); var mu = !fu.value && ft.value.match(/https?:\/\/\S+/); if (mu) fu.value = nettoyerLien(mu[0]); memo(); };
    var coller = function () {
      if (!(navigator.clipboard && navigator.clipboard.readText)) { ft.focus(); annoncer("Appuyez longuement dans le champ « Texte de l'annonce », puis choisissez « Coller »."); return; }
      navigator.clipboard.readText().then(function (t) {
        t = (t || "").trim();
        if (!t) { annoncer("Le presse-papiers est vide. Copiez d'abord le texte de l'annonce."); return; }
        if (/^https?:\/\/\S+$/.test(t)) { fu.value = nettoyerLien(t); memo(); annoncer("Lien collé. Copiez maintenant le texte de l'annonce, puis touchez de nouveau « Coller l'annonce »."); return; }
        ft.value = ft.value.trim() ? ft.value.trim() + "\n\n" + t : t; completer(); annoncer("Annonce collée (" + t.length + " caractères). Vérifiez l'entreprise et le poste."); fe.value ? fp.focus() : fe.focus();
      }, function () { ft.focus(); annoncer("L'application n'a pas pu lire le presse-papiers. Appuyez longuement dans le champ « Texte de l'annonce », puis choisissez « Coller »."); });
    };
    var ftype = h("select", { id: "of-type" }, TYPES.map(function (t) { return h("option", { value: t, text: t }); }));
    ft.addEventListener("change", completer);
    var ajouter = function (adapterEnsuite) {
      if (!fe.value.trim()) { annoncer("Indiquez le nom de l'entreprise."); fe.focus(); return; }
      if (!fp.value.trim()) { annoncer("Indiquez l'intitulé du poste."); fp.focus(); return; }
      var c = vierge(); c.entreprise = fe.value.trim(); c.poste = fp.value.trim(); c.url = fu.value.trim(); c.offre = ft.value.trim(); c.type = ftype.value;
      c.canal = siteDe(c.url); c.lieu = RECH.l || ""; c.contrat = RECH.c || ""; c.preparee = iso(aujourdHui());
      journal(c, "Annonce ajoutée" + (c.canal ? " depuis " + c.canal : ""));
      liste.push(c); enregistrer(); PARTAGE = null; BROUILLON = { ent: "", poste: "", lien: "", texte: "" }; sauverBrouillon();
      if (adapterEnsuite && c.offre.length < 80) { liste.pop(); enregistrer(); BROUILLON = { ent: c.entreprise, poste: c.poste, lien: c.url, texte: c.offre }; sauverBrouillon(); annoncer("Il manque le texte de l'annonce : copiez-le sur le site, puis touchez « Coller l'annonce »."); ft.focus(); return; }
      location.hash = adapterEnsuite ? "#adapter-" + c.id : "#fiche-" + c.id;
      setTimeout(function () { annoncer("Candidature " + c.entreprise + " ajoutée." + (adapterEnsuite && c.offre.length < 80 ? " Collez le texte de l'annonce pour adapter votre CV." : "")); }, 150);
    };
    out.push(h("section", { class: "carte", "aria-labelledby": "of-h-ajout" }, [h("h2", { id: "of-h-ajout", tabindex: "-1", text: PARTAGE ? "Annonce reçue : vérifiez et ajoutez-la" : "Ajouter une annonce trouvée" }),
      h("ol", { class: "etapes-ajout" }, [h("li", { text: "Sur le site, sélectionnez tout le texte de l'annonce, puis « Copier »." }), h("li", { text: "Revenez ici et touchez « Coller l'annonce »." }), h("li", { text: "Vérifiez l'entreprise et le poste, puis « Ajouter et adapter mon CV »." })]),
      h("button", { type: "button", class: "primary full", style: "margin:4px 0 12px", text: "Coller l'annonce", onclick: coller }),
      h("div", { class: "champs deux" }, [
        h("div", { class: "field" }, [h("label", { for: "of-ent", text: "Entreprise" }), fe]),
        h("div", { class: "field" }, [h("label", { for: "of-poste", text: "Intitulé du poste" }), fp]),
        h("div", { class: "field" }, [h("label", { for: "of-lien", text: "Lien de l'annonce" }), fu]),
        h("div", { class: "field" }, [h("label", { for: "of-type", text: "Catégorie" }), ftype]),
        h("div", { class: "field full" }, [h("label", { for: "of-texte", text: "Texte de l'annonce" }), ft, h("p", { id: "of-texte-aide", class: "muted petit", style: "margin:4px 0 0", text: "Indispensable pour adapter votre CV : le lien seul ne suffit pas, l'application ne peut pas lire les pages des sites d'emploi." })])]),
      h("div", { class: "boutons", style: "margin-top:12px" }, [
        h("button", { type: "button", class: "primary", text: "Ajouter et adapter mon CV", onclick: function () { ajouter(true); } }),
        h("button", { type: "button", text: "Ajouter seulement", onclick: function () { ajouter(false); } }),
        (BROUILLON.ent || BROUILLON.poste || BROUILLON.lien || BROUILLON.texte) ? h("button", { type: "button", text: "Tout effacer", onclick: function () { BROUILLON = { ent: "", poste: "", lien: "", texte: "" }; sauverBrouillon(); PARTAGE = null; rendre(); annoncer("Formulaire effacé."); } }) : null])]));
    if (PARTAGE) cvFocus = "of-h-ajout";
    return { titre: "Offres d'emploi", onglet: "offres", contenu: out };
  }

  function doitAccueillir() { return !PROFIL.prenom && !liste.length && cvVide() && !lireLS(CLE_BIENV); }
  function ecranBienvenue() {
    var champ = function (k, label, auto, ph) { var el = h("input", { id: "b-" + k, type: "text", autocomplete: auto, placeholder: ph || "" }); el.value = PROFIL[k] || ""; return h("div", { class: "field" }, [h("label", { for: "b-" + k, text: label }), el]); };
    var imp = h("input", { id: "b-import", type: "file", accept: "application/json,.json" }); imp.addEventListener("change", function (e) { ecrireLS(CLE_BIENV, "1"); importer(e); });
    return { titre: "Bienvenue", onglet: "accueil", contenu: [
      carte("Bienvenue dans " + APP_NOM, [
        h("p", { style: "margin:0 0 8px", text: "Votre recherche d'emploi, organisée au même endroit :" }),
        h("ul", { style: "margin:0 0 12px;padding-left:20px" }, ["trouver des offres sur les grands sites d'emploi ;", "suivre vos candidatures et ne jamais oublier une relance ;", "adapter votre CV et votre lettre à chaque offre ;", "vous entraîner aux entretiens avec des mises en situation."].map(function (t) { return h("li", { text: t }); })),
        h("p", { class: "muted petit", style: "margin:0", text: "Vos données restent sur votre téléphone. Aucun compte à créer : vous pourrez protéger l'application par un code dans Mon profil." })]),
      carte("Faisons connaissance", [h("div", { class: "champs deux" }, [champ("prenom", "Votre prénom", "given-name"), champ("metier", "Métier recherché", "off", "Ex. : comptable"), champ("ville", "Ville de recherche", "address-level2", "Ex. : Lyon")]),
        h("button", { type: "button", class: "primary full", style: "margin-top:12px", text: "Commencer", onclick: function () {
          ["prenom", "metier", "ville"].forEach(function (k) { PROFIL[k] = $("b-" + k).value.trim(); }); ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); ecrireLS(CLE_BIENV, "1");
          RECH.q = RECH.q || PROFIL.metier; RECH.l = RECH.l || PROFIL.ville; ecrireLS(CLE_RECH, JSON.stringify(RECH));
          location.hash = "#accueil"; rendre(true); annoncer("Bienvenue" + (PROFIL.prenom ? " " + PROFIL.prenom : "") + " ! Commencez par chercher des offres ou par créer votre CV vitrine."); } })]),
      carte("Vous avez déjà des données ?", [h("div", { class: "field" }, [h("label", { for: "b-import", text: "Restaurer une sauvegarde (.json)" }), imp])]),
      h("p", { class: "muted petit", style: "text-align:center;margin:8px 0" }, [h("a", { href: "#confidentialite", text: "Confidentialité et mentions légales" })])] };
  }

  var EDITEUR = { nom: "[Nom de l'éditrice ou de la structure]", contact: "[adresse e-mail de contact]" };
  function ecranConfidentialite() {
    var p = function (t) { return h("p", { style: "margin:0 0 10px", text: t }); };
    return { titre: "Confidentialité", retour: true, onglet: "reglages", contenu: [
      carte("Vos données restent chez vous", [p("Toutes vos informations (candidatures, CV, lettres, notes, simulations d'entretien) sont enregistrées uniquement sur votre appareil. Elles ne sont envoyées à aucun serveur de l'application : nous ne pouvons ni les lire, ni les vendre, ni les partager."), p("L'application ne contient ni publicité, ni outil de mesure d'audience, ni traceur."), p("Si vous désinstallez l'application ou effacez les données du navigateur, vos informations sont supprimées. Pensez à faire des sauvegardes depuis les Réglages.")]),
      carte("Services extérieurs", [p("Les boutons de recherche d'offres ouvrent des sites extérieurs (France Travail, Indeed, HelloWork, APEC, Welcome to the Jungle, LinkedIn, Google). Leur utilisation est soumise à leurs propres conditions et politiques de confidentialité."), p("Le bouton « Ouvrir Claude » ouvre le service d'Anthropic : seul le texte que vous choisissez d'y coller lui est transmis."), p("La connexion à Gmail est une option avancée, désactivée par défaut. Si vous l'activez, la lecture de vos e-mails se fait directement entre votre appareil et Google, en lecture seule.")]),
      carte("Vos droits", [p("Vous pouvez à tout moment exporter vos données (Réglages, Sauvegarder) ou les supprimer (désinstallation ou effacement des données)."), p("Éditeur : " + EDITEUR.nom + ". Contact : " + EDITEUR.contact + "."), p("Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).")])] };
  }

  /* ================= Connexion par code secret ou empreinte ================= */
  var CLE_VERROU = "suivi-candidatures-valerie-verrou";
  var VERR = { actif: false, sel: "", hash: "", question: "", selR: "", hashR: "", bio: "", delai: 5 };
  try { var v0 = JSON.parse(lireLS(CLE_VERROU) || "null"); if (v0) Object.keys(VERR).forEach(function (k) { if (v0[k] != null) VERR[k] = v0[k]; }); } catch (e) {}
  function verrSauver() { ecrireLS(CLE_VERROU, JSON.stringify(VERR)); }
  var VERROUILLE = !!VERR.actif, essais = 0, bloqueJusqua = 0, cacheDepuis = 0, verrMode = "code";
  var QUESTIONS = ["Quel est le prénom de votre meilleur(e) ami(e) d'enfance ?", "Dans quelle ville êtes-vous né(e) ?", "Quel était le nom de votre école primaire ?", "Quel est votre plat préféré ?", "Quel est le prénom de votre grand-mère ?"];
  function b64(buf) { var s = "", a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function deB64(t) { var s = atob(t), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function alea(n) { var a = new Uint8Array(n); crypto.getRandomValues(a); return a; }
  function hacher(texte, selB64) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(texte), "PBKDF2", false, ["deriveBits"]).then(function (k) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: deB64(selB64), iterations: 150000, hash: "SHA-256" }, k, 256);
    }).then(b64);
  }
  function normReponse(t) { return nrm(t).replace(/[^a-z0-9]/g, ""); }
  function codeValide(c) { return /^\d{4,12}$/.test(c); }
  function definirCode(code) { VERR.sel = b64(alea(16)); return hacher(code, VERR.sel).then(function (hs) { VERR.hash = hs; }); }
  function verifierCode(code) { return hacher(code, VERR.sel).then(function (hs) { return hs === VERR.hash; }); }
  function bioDispo() { return !!(window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }) : Promise.resolve(false); }
  function bioEnregistrer() {
    return navigator.credentials.create({ publicKey: {
      challenge: alea(32), rp: { name: APP_NOM, id: location.hostname },
      user: { id: alea(16), name: PROFIL.mail || PROFIL.prenom || "utilisateur", displayName: PROFIL.prenom || "Utilisateur" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, timeout: 60000, attestation: "none"
    } }).then(function (cr) { VERR.bio = b64(cr.rawId); verrSauver(); });
  }
  function bioVerifier() {
    return navigator.credentials.get({ publicKey: { challenge: alea(32), allowCredentials: [{ type: "public-key", id: deB64(VERR.bio), transports: ["internal"] }], userVerification: "required", timeout: 60000, rpId: location.hostname } })
      .then(function (a) { var d = new Uint8Array(a.response.authenticatorData); return !!(d[32] & 0x04); });
  }
  function deverrouiller() { VERROUILLE = false; essais = 0; verrMode = "code"; rendre(true); annoncer("Bienvenue" + (PROFIL.prenom ? " " + PROFIL.prenom : "") + "."); }
  document.addEventListener("visibilitychange", function () {
    if (!VERR.actif) return;
    if (document.hidden) cacheDepuis = Date.now();
    else if (!VERROUILLE && cacheDepuis && Date.now() - cacheDepuis >= VERR.delai * 60000) { VERROUILLE = true; rendre(true); }
  });

  function ecranVerrou() {
    var out = [];
    var entete = h("section", { class: "carte verrou-entete", "aria-labelledby": "v-h" }, [
      h("img", { src: "icon-192.png", alt: "", width: "72", height: "72", class: "verrou-logo" }),
      h("h2", { id: "v-h", text: APP_NOM }),
      h("p", { class: "muted", style: "margin:0", text: "Bonjour" + (PROFIL.prenom ? " " + PROFIL.prenom : "") + ". Saisissez votre code pour accéder à vos candidatures." })]);
    out.push(entete);
    if (verrMode === "code") {
      var ic = h("input", { id: "v-code", type: "password", inputmode: "numeric", autocomplete: "current-password", maxlength: "12", "aria-describedby": "v-msg" });
      var msg = h("p", { id: "v-msg", class: "petit", role: "status", style: "margin:8px 0 0" });
      var valider = function (ev) {
        if (ev) ev.preventDefault();
        var att = bloqueJusqua - Date.now();
        if (att > 0) { msg.textContent = "Trop d'essais. Réessayez dans " + Math.ceil(att / 1000) + " secondes."; return; }
        if (!ic.value) { msg.textContent = "Saisissez votre code."; ic.focus(); return; }
        verifierCode(ic.value).then(function (ok) {
          if (ok) return deverrouiller();
          essais++; ic.value = ""; ic.focus();
          if (essais >= 5) { bloqueJusqua = Date.now() + 30000 * Math.pow(2, essais - 5); msg.textContent = "Code incorrect. Trop d'essais : attendez " + Math.round((bloqueJusqua - Date.now()) / 1000) + " secondes."; }
          else msg.textContent = "Code incorrect. Il vous reste " + (5 - essais) + " essai(s) avant une pause.";
          annoncer(msg.textContent);
        });
      };
      out.push(h("form", { class: "carte", "aria-label": "Connexion", onsubmit: valider }, [
        h("div", { class: "field" }, [h("label", { for: "v-code", text: "Code secret" }), ic]), msg,
        h("button", { type: "submit", class: "primary full", style: "margin-top:12px", text: "Déverrouiller" }),
        VERR.bio ? h("button", { type: "button", class: "full", style: "margin-top:8px", text: "Utiliser mon empreinte", onclick: function () {
          bioVerifier().then(function (ok) { if (ok) deverrouiller(); else annoncer("Empreinte non reconnue. Utilisez votre code."); }).catch(function () { annoncer("Empreinte annulée ou indisponible. Utilisez votre code."); });
        } }) : null,
        h("button", { type: "button", class: "lien-discret", style: "margin-top:12px", text: "Code oublié ?", onclick: function () { verrMode = "oubli"; cvFocus = "v-rep"; rendre(); } })]));
      if (!cvFocus) cvFocus = "v-code";
    } else {
      var ir = h("input", { id: "v-rep", type: "text", autocomplete: "off" });
      var n1 = h("input", { id: "v-n1", type: "password", inputmode: "numeric", autocomplete: "new-password", maxlength: "12" });
      var n2 = h("input", { id: "v-n2", type: "password", inputmode: "numeric", autocomplete: "new-password", maxlength: "12" });
      var m2 = h("p", { class: "petit", role: "status", style: "margin:8px 0 0" });
      out.push(h("form", { class: "carte", "aria-label": "Code oublié", onsubmit: function (ev) {
        ev.preventDefault();
        if (!codeValide(n1.value)) { m2.textContent = "Le nouveau code doit contenir de 4 à 12 chiffres."; n1.focus(); return; }
        if (n1.value !== n2.value) { m2.textContent = "Les deux codes ne sont pas identiques."; n2.focus(); return; }
        hacher(normReponse(ir.value), VERR.selR).then(function (hs) {
          if (hs !== VERR.hashR) { essais++; m2.textContent = "Réponse incorrecte."; annoncer(m2.textContent); ir.focus(); return; }
          definirCode(n1.value).then(function () { verrSauver(); annoncer("Nouveau code enregistré."); deverrouiller(); });
        });
      } }, [h("h2", { text: "Code oublié" }),
        h("p", { style: "margin:0 0 8px", text: VERR.question || "Question de secours" }),
        h("div", { class: "field" }, [h("label", { for: "v-rep", text: "Votre réponse" }), ir]),
        h("div", { class: "field" }, [h("label", { for: "v-n1", text: "Nouveau code (4 à 12 chiffres)" }), n1]),
        h("div", { class: "field" }, [h("label", { for: "v-n2", text: "Confirmez le nouveau code" }), n2]), m2,
        h("button", { type: "submit", class: "primary full", style: "margin-top:12px", text: "Changer mon code" }),
        h("button", { type: "button", class: "full", style: "margin-top:8px", text: "Retour", onclick: function () { verrMode = "code"; rendre(); } })]));
      out.push(carte("Vous ne vous souvenez plus de la réponse ?", [
        h("p", { class: "petit", style: "margin:0 0 12px", text: "Dernier recours : effacer toutes les données de l'application sur ce téléphone. Vous pourrez ensuite restaurer une sauvegarde." }),
        h("button", { type: "button", class: "danger full", text: "Effacer toutes mes données", onclick: function () {
          if (!window.confirm("Effacer définitivement toutes les données de l'application sur ce téléphone ?")) return;
          if (!window.confirm("Dernière confirmation : vos candidatures, votre CV et vos lettres seront supprimés. Continuer ?")) return;
          try { Object.keys(localStorage).filter(function (k) { return k.indexOf("suivi-candidatures-valerie") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
          location.hash = "#accueil"; location.reload();
        } })]));
    }
    return { titre: "Connexion", contenu: out, verrou: true };
  }

  function carteSecurite() {
    var enfants = [];
    var msg = h("p", { class: "petit", role: "status", style: "margin:8px 0 0" });
    if (!VERR.actif) {
      var c1 = h("input", { id: "s-c1", type: "password", inputmode: "numeric", autocomplete: "new-password", maxlength: "12" });
      var c2 = h("input", { id: "s-c2", type: "password", inputmode: "numeric", autocomplete: "new-password", maxlength: "12" });
      var q = h("select", { id: "s-q" }, QUESTIONS.map(function (t) { return h("option", { value: t, text: t }); }));
      var r = h("input", { id: "s-r", type: "text", autocomplete: "off" });
      enfants.push(h("p", { style: "margin:0 0 12px", text: "Protégez l'application : un écran de connexion demandera votre code à chaque ouverture." }),
        h("div", { class: "champs deux" }, [
          h("div", { class: "field" }, [h("label", { for: "s-c1", text: "Choisissez un code (4 à 12 chiffres)" }), c1]),
          h("div", { class: "field" }, [h("label", { for: "s-c2", text: "Confirmez le code" }), c2]),
          h("div", { class: "field full" }, [h("label", { for: "s-q", text: "Question de secours, en cas d'oubli" }), q]),
          h("div", { class: "field full" }, [h("label", { for: "s-r", text: "Votre réponse" }), r])]), msg,
        h("button", { type: "button", class: "primary full", style: "margin-top:12px", text: "Activer l'écran de connexion", onclick: function () {
          if (!codeValide(c1.value)) { msg.textContent = "Le code doit contenir de 4 à 12 chiffres."; annoncer(msg.textContent); c1.focus(); return; }
          if (c1.value !== c2.value) { msg.textContent = "Les deux codes ne sont pas identiques."; annoncer(msg.textContent); c2.focus(); return; }
          if (normReponse(r.value).length < 2) { msg.textContent = "Indiquez une réponse à la question de secours."; annoncer(msg.textContent); r.focus(); return; }
          VERR.selR = b64(alea(16)); VERR.question = q.value;
          Promise.all([definirCode(c1.value), hacher(normReponse(r.value), VERR.selR).then(function (hs) { VERR.hashR = hs; })]).then(function () {
            VERR.actif = true; verrSauver(); cvFocus = "sec-h"; rendre(); annoncer("Écran de connexion activé. Votre code sera demandé à la prochaine ouverture.");
          });
        } }));
    } else {
      var cA = h("input", { id: "s-ca", type: "password", inputmode: "numeric", autocomplete: "current-password", maxlength: "12" });
      var cN = h("input", { id: "s-cn", type: "password", inputmode: "numeric", autocomplete: "new-password", maxlength: "12" });
      var dl = h("select", { id: "s-delai" }, [[0, "Dès que je quitte l'application"], [1, "Après 1 minute"], [5, "Après 5 minutes"], [15, "Après 15 minutes"], [60, "Après 1 heure"]].map(function (x) { var o = h("option", { value: x[0], text: x[1] }); if (+VERR.delai === x[0]) o.selected = true; return o; }));
      dl.addEventListener("change", function () { VERR.delai = +dl.value; verrSauver(); annoncer("Réglage enregistré."); });
      var avecCode = function (f) { if (!cA.value) { msg.textContent = "Saisissez d'abord votre code actuel."; annoncer(msg.textContent); cA.focus(); return; } verifierCode(cA.value).then(function (ok) { if (!ok) { msg.textContent = "Code actuel incorrect."; annoncer(msg.textContent); cA.focus(); return; } f(); }); };
      var bioBtn = h("button", { type: "button", class: "full", hidden: true, text: VERR.bio ? "Désactiver l'empreinte" : "Activer l'empreinte digitale", onclick: function () {
        if (VERR.bio) { VERR.bio = ""; verrSauver(); cvFocus = "sec-h"; rendre(); annoncer("Empreinte désactivée."); return; }
        bioEnregistrer().then(function () { cvFocus = "sec-h"; rendre(); annoncer("Empreinte activée. Vous pourrez l'utiliser sur l'écran de connexion."); }).catch(function () { annoncer("L'empreinte n'a pas pu être activée sur ce téléphone."); });
      } });
      bioDispo().then(function (ok) { if (ok || VERR.bio) bioBtn.hidden = false; });
      enfants.push(h("p", { style: "margin:0 0 12px", text: "Écran de connexion activé" + (VERR.bio ? ", avec l'empreinte digitale." : ".") }),
        h("div", { class: "field" }, [h("label", { for: "s-delai", text: "Redemander le code" }), dl]),
        h("div", { class: "boutons", style: "margin:12px 0" }, [bioBtn]),
        h("div", { class: "champs deux" }, [
          h("div", { class: "field" }, [h("label", { for: "s-ca", text: "Code actuel" }), cA]),
          h("div", { class: "field" }, [h("label", { for: "s-cn", text: "Nouveau code (pour le changer)" }), cN])]), msg,
        h("div", { class: "boutons", style: "margin-top:12px" }, [
          h("button", { type: "button", text: "Changer le code", onclick: function () { if (!codeValide(cN.value)) { msg.textContent = "Le nouveau code doit contenir de 4 à 12 chiffres."; annoncer(msg.textContent); cN.focus(); return; } avecCode(function () { definirCode(cN.value).then(function () { verrSauver(); cA.value = cN.value = ""; msg.textContent = "Code changé."; annoncer("Code changé."); }); }); } }),
          h("button", { type: "button", text: "Désactiver l'écran de connexion", onclick: function () { avecCode(function () { VERR = { actif: false, sel: "", hash: "", question: "", selR: "", hashR: "", bio: "", delai: 5 }; verrSauver(); cvFocus = "sec-h"; rendre(); annoncer("Écran de connexion désactivé."); }); } })]));
    }
    enfants.push(h("p", { class: "muted petit", style: "margin:12px 0 0", text: "Le code protège l'accès à l'application sur ce téléphone. Il n'est envoyé nulle part. Pensez aussi à verrouiller votre téléphone." }));
    return h("section", { class: "carte", "aria-labelledby": "sec-h" }, [h("h2", { id: "sec-h", tabindex: "-1", text: "Connexion et sécurité" })].concat(enfants));
  }

  /* ================= Mon profil ================= */
  var IDENT = ["nom", "tel", "mail", "ville", "mobilite", "linkedin"];
  function syncIdentite(versCV) {
    IDENT.forEach(function (k) {
      if (versCV) { if (PROFIL[k] != null) CV[k] = PROFIL[k]; }
      else if (!PROFIL[k] && CV[k]) PROFIL[k] = CV[k];
    });
    if (!PROFIL.prenom && PROFIL.nom) PROFIL.prenom = PROFIL.nom.split(" ")[0];
    if (!PROFIL.metier && CV.titre) PROFIL.metier = CV.titre;
    ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); if (versCV) cvSauver();
  }
  syncIdentite(false);
  function ecranProfil() {
    var out = [];
    var champP = function (k, label, type, auto, aide) {
      var el = h("input", { id: "pr-" + k, type: type || "text", autocomplete: auto || "off" }); el.value = PROFIL[k] || "";
      el.addEventListener("change", function () { PROFIL[k] = el.value.trim(); syncIdentite(true); annoncer("Profil enregistré."); });
      return h("div", { class: "field" }, [h("label", { for: "pr-" + k, text: label }), el, aide ? h("p", { class: "muted petit", style: "margin:4px 0 0", text: aide }) : null]);
    };
    out.push(h("section", { class: "carte", "aria-labelledby": "pr-h-id" }, [h("h2", { id: "pr-h-id", text: "Mes informations" }), h("div", { class: "champs deux" }, [
      champP("prenom", "Prénom (utilisé pour vous saluer)", "text", "given-name"), champP("nom", "Nom complet", "text", "name"),
      champP("tel", "Téléphone", "tel", "tel"), champP("mail", "E-mail", "email", "email"),
      champP("ville", "Ville", "text", "address-level2"), champP("mobilite", "Mobilité", "text", "off", "Ex. : Île-de-France, France entière"),
      champP("linkedin", "Profil LinkedIn", "url", "url")]),
      h("p", { class: "muted petit", style: "margin:8px 0 0", text: "Ces informations apparaissent dans vos CV, vos lettres et la signature de vos relances." })]));
    out.push(h("section", { class: "carte", "aria-labelledby": "pr-h-rech" }, [h("h2", { id: "pr-h-rech", text: "Ma recherche" }), h("div", { class: "champs deux" }, [
      champP("metier", "Métier recherché", "text", "off", "Il préremplit la recherche d'offres."),
      (function () { var el = h("input", { id: "pr-titre", type: "text" }); el.value = CV.titre || ""; el.addEventListener("change", function () { CV.titre = el.value.trim(); cvSauver(); annoncer("Titre du CV enregistré."); }); return h("div", { class: "field" }, [h("label", { for: "pr-titre", text: "Titre de mon CV" }), el]); })()])]));
    out.push(carte("Mon CV vitrine", [h("p", { style: "margin:0 0 12px", text: cvVide() ? "Pas encore de CV vitrine. Créez-le ou importez un CV existant : l'application l'adaptera à chaque offre." : CV.experiences.length + " expérience(s) et " + CV.formations.length + " formation(s). C'est la base de vos CV adaptés et de vos lettres." }), h("a", { class: "bouton primary", href: "#cv", text: cvVide() ? "Créer mon CV vitrine" : "Voir ou modifier mon CV vitrine" })]));
    out.push(carteSecurite());
    return { titre: "Mon profil", onglet: "accueil", retour: true, contenu: out };
  }

  function ecranIntrouvable() { return { titre: "Introuvable", retour: true, onglet: "candidatures", contenu: [carte(null, [h("p", { text: "Cette candidature n'existe plus." }), h("a", { class: "bouton", href: "#candidatures", text: "Retour à la liste" })])] }; }

  /* ================= Actions ================= */
  var corbeille = null, minuterie = null;
  function supprimer(c) {
    var i = liste.indexOf(c); if (i < 0) return;
    corbeille = { c: c, i: i }; liste.splice(i, 1); enregistrer();
    location.hash = "#candidatures";
    $("toast-texte").textContent = c.entreprise + " supprimée."; $("toast").hidden = false;
    setTimeout(function () { annoncer("Candidature " + c.entreprise + " supprimée. Le bouton Annuler reste disponible 15 secondes."); }, 200);
    clearTimeout(minuterie); minuterie = setTimeout(function () { $("toast").hidden = true; corbeille = null; }, 15000);
  }
  $("toast-annuler").addEventListener("click", function () {
    if (!corbeille) return; liste.splice(corbeille.i, 0, corbeille.c); var c = corbeille.c; corbeille = null; $("toast").hidden = true;
    enregistrer(); location.hash = "#fiche-" + c.id; setTimeout(function () { annoncer("Suppression annulée."); }, 150);
  });
  function dupliquer(c) {
    var d = JSON.parse(JSON.stringify(c)); d.id = nouvelId(); d.entreprise = c.entreprise + " (copie)";
    d.statut = "Prête à envoyer"; d.envoyee = ""; d.relance = ""; d.entretien = ""; d.nbRelances = 0; d.preparee = iso(aujourdHui());
    d.historique = []; d.simulations = []; journal(d, "Copie créée à partir de " + c.entreprise);
    liste.push(d); enregistrer(); location.hash = "#modifier-" + d.id;
  }
  function telecharger(nom, contenu, type) {
    var url = URL.createObjectURL(new Blob([contenu], { type: type }));
    var a = document.createElement("a"); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }
  function sauvegarder() {
    telecharger("sauvegarde-" + slug(APP_NOM).toLowerCase() + "-" + iso(aujourdHui()) + ".json", JSON.stringify({ version: 3, profil: PROFIL, reglages: REG, banque: BANQUE === BANQUE_DEFAUT ? undefined : BANQUE, gmail: { clientId: GM.clientId }, cv: cvVide() ? undefined : CV, candidatures: liste }, null, 2), "application/json");
    ecrireLS(CLE_SAUV, iso(aujourdHui())); annoncer("Sauvegarde téléchargée dans le dossier Téléchargements."); rendre();
  }
  function exporterCSV() {
    var cols = [["Entreprise", "entreprise"], ["Poste", "poste"], ["Type de poste", "type"], ["Statut", "statut"], ["Priorité", "priorite"], ["Préparée le", "preparee"], ["Envoyée le", "envoyee"], ["Relance le", "relance"], ["Entretien le", "entretien"], ["Lieu", "lieu"], ["Contrat", "contrat"], ["Salaire", "salaire"], ["Canal", "canal"], ["Contact", "contact"], ["Documents", "documents"], ["Lien de l'offre", "url"], ["Points à surveiller", "points"], ["Notes", "notes"]];
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var lignes = [cols.map(function (x) { return q(x[0]); }).concat(q("Historique")).join(";")].concat(liste.map(function (c) {
      return cols.map(function (x) { return q(c[x[1]]); }).concat(q(c.historique.map(function (e) { return e.date + " : " + e.texte; }).join(" | "))).join(";");
    }));
    telecharger(slug(APP_NOM).toLowerCase() + "-" + iso(aujourdHui()) + ".csv", "\uFEFF" + lignes.join("\r\n"), "text/csv;charset=utf-8");
    annoncer("Tableau CSV téléchargé.");
  }
  function importer(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result), arr = Array.isArray(d) ? d : d.candidatures;
        if (!Array.isArray(arr)) throw new Error("format");
        if (liste.length && !window.confirm("Remplacer les " + liste.length + " candidatures de ce téléphone par les " + arr.length + " de la sauvegarde ?")) { e.target.value = ""; return; }
        liste = arr.map(function (c) { c.id = c.id || nouvelId(); return normaliser(c); });
        if (d.profil) { Object.keys(PROFIL).forEach(function (k) { if (d.profil[k]) PROFIL[k] = d.profil[k]; }); ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); }
        if (d.banque && Array.isArray(d.banque.general)) { BANQUE = d.banque; ecrireLS(CLE_BANQUE, JSON.stringify(BANQUE)); }
        if (d.cv) { CV = cvNormaliser(d.cv); cvSauver(); }
        if (d.reglages && Array.isArray(d.reglages.types) && d.reglages.types.length) TYPES = d.reglages.types.slice();
        if (d.gmail && d.gmail.clientId) { GM.clientId = d.gmail.clientId; gmSauver(); }
        if (d.reglages) { Object.keys(REG).forEach(function (k) { if (d.reglages[k] != null) REG[k] = d.reglages[k]; }); ecrireLS(CLE_REG, JSON.stringify(REG)); }
        enregistrer(); rendre(); annoncer("Sauvegarde restaurée : " + liste.length + " candidatures.");
      } catch (err) { annoncer("Ce fichier n'est pas une sauvegarde valide."); }
      e.target.value = "";
    };
    r.readAsText(f);
  }

  /* ================= Agenda ================= */
  function horaire(dateIso, heure, plusMin) {
    var p = function (n) { return String(n).padStart(2, "0"); };
    var hh = (heure || "09:00").split(":"), d = enDate(dateIso); d.setHours(+hh[0], +hh[1] + (plusMin || 0), 0, 0);
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "T" + p(d.getHours()) + p(d.getMinutes()) + "00";
  }
  function descRelance(c) { return "Candidature : " + c.poste + (c.envoyee ? "\nEnvoyée le " + lisible(c.envoyee) : "") + (c.contact ? "\nContact : " + c.contact : "") + (c.canal ? "\nCanal : " + c.canal : "") + "\nOuvrir l'application " + APP_NOM + " et appuyer sur Relancer."; }
  function lienGoogleAgenda(c, r) {
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Relancer " + c.entreprise + " (relance " + r.n + "/" + REG.max + ")") +
      "&dates=" + horaire(r.date, REG.heure) + "/" + horaire(r.date, REG.heure, 15) + "&ctz=Europe/Paris&details=" + encodeURIComponent(descRelance(c));
  }
  function lienGoogleAgendaEntretien(c) {
    var fin = plusJours(c.entretien, 1).replace(/-/g, "");
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Entretien : " + c.entreprise + " – " + c.poste) +
      "&dates=" + c.entretien.replace(/-/g, "") + "/" + fin + "&details=" + encodeURIComponent((c.lieu ? "Lieu : " + c.lieu + "\n" : "") + (c.contact ? "Contact : " + c.contact + "\n" : "") + "Préparer : relire l'offre, le CV envoyé et les points à surveiller.");
  }
  function icsTexte(t) { return String(t || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function plier(l) { var out = [], s = l; while (s.length > 60) { out.push(s.slice(0, 60)); s = " " + s.slice(60); } out.push(s); return out.join("\r\n"); }
  function stamp() { var d = new Date(), p = function (n) { return String(n).padStart(2, "0"); }; return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + "T" + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + "Z"; }
  function exporterICS(cs) {
    var ev = [];
    cs.forEach(function (c) {
      planRelances(c, true).forEach(function (r) { ev.push({ uid: c.id + "-relance-" + r.n, debut: horaire(r.date, REG.heure), fin: horaire(r.date, REG.heure, 15), titre: "Relancer " + c.entreprise + " (relance " + r.n + "/" + REG.max + ")", desc: descRelance(c), alarme: "PT0M" }); });
      if (c.entretien && enDate(c.entretien) >= aujourdHui() && CLOS.indexOf(c.statut) < 0) ev.push({ uid: c.id + "-entretien", jour: c.entretien, titre: "Entretien : " + c.entreprise + " – " + c.poste, desc: (c.lieu ? "Lieu : " + c.lieu + "\n" : "") + "Préparer : relire l'offre, le CV envoyé et les points à surveiller.", alarme: "-PT15H" });
    });
    if (!ev.length) { annoncer("Aucune relance ni entretien à venir à ajouter."); return; }
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//" + slug(APP_NOM) + "//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + APP_NOM];
    ev.forEach(function (e) {
      L.push("BEGIN:VEVENT", "UID:" + e.uid + "@" + slug(APP_NOM).toLowerCase(), "DTSTAMP:" + stamp());
      if (e.jour) L.push("DTSTART;VALUE=DATE:" + e.jour.replace(/-/g, ""), "DTEND;VALUE=DATE:" + plusJours(e.jour, 1).replace(/-/g, ""));
      else L.push("DTSTART:" + e.debut, "DTEND:" + e.fin);
      L.push(plier("SUMMARY:" + icsTexte(e.titre)), plier("DESCRIPTION:" + icsTexte(e.desc)), "BEGIN:VALARM", "ACTION:DISPLAY", plier("DESCRIPTION:" + icsTexte(e.titre)), "TRIGGER:" + e.alarme, "END:VALARM", "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    var nom = cs.length === 1 ? "rappels-" + cs[0].entreprise.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".ics" : "rappels-candidatures-" + iso(aujourdHui()) + ".ics";
    telecharger(nom, L.join("\r\n") + "\r\n", "text/calendar;charset=utf-8");
    annoncer(ev.length + (ev.length > 1 ? " rappels exportés" : " rappel exporté") + ". Ouvrez le fichier téléchargé pour l'ajouter à votre agenda.");
  }

  /* ================= Notifications à l'ouverture ================= */
  function verifierNotif(force) {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var dues = liste.filter(relanceDue); if (!dues.length) return;
    var jour = iso(aujourdHui()); if (!force && lireLS(CLE_NOTIF) === jour) return;
    ecrireLS(CLE_NOTIF, jour);
    var titre = dues.length > 1 ? dues.length + " relances à faire aujourd'hui" : "1 relance à faire aujourd'hui";
    var corps = dues.map(function (c) { return c.entreprise; }).join(", ");
    if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (reg) { reg.showNotification(titre, { body: corps, icon: "icon-192.png", badge: "icon-192.png", tag: "relances-" + jour }); }).catch(function () {});
    else { try { new Notification(titre, { body: corps, icon: "icon-192.png" }); } catch (e) {} }
  }

  /* ================= Simulation d'entretien ================= */
  var CLE_BANQUE = "suivi-candidatures-valerie-banque";
  var BANQUE_DEFAUT = { general: [
    { id: "g1", cat: "Parcours et motivation", q: "Présentez-vous en deux minutes.", but: "Vérifier que vous savez résumer votre parcours et le relier au poste.", conseil: "Suivez un fil simple : formation, expériences, un résultat marquant, pourquoi ce poste. Deux minutes au maximum.", exemple: "" },
    { id: "g2", cat: "Parcours et motivation", q: "Pourquoi notre entreprise et pourquoi ce poste ?", but: "Mesurer votre motivation et ce que vous savez de l'entreprise.", conseil: "Citez deux éléments précis sur {entreprise} et reliez-les à ce que vous apportez.", exemple: "" },
    { id: "g4", cat: "Parcours et motivation", q: "Quelles sont vos principales qualités ?", but: "Vérifier que vos qualités correspondent au poste.", conseil: "Trois qualités au maximum, chacune prouvée par un exemple concret.", exemple: "" },
    { id: "g5", cat: "Parcours et motivation", q: "Quel est votre principal défaut ?", but: "Tester votre lucidité.", conseil: "Un vrai défaut, non bloquant pour le poste, avec ce que vous faites pour le corriger.", exemple: "" },
    { id: "g6", cat: "Parcours et motivation", q: "Parlez-moi d'une réussite dont vous êtes fière.", but: "Voir comment vous agissez et si vous obtenez des résultats.", conseil: "Méthode STAR : Situation, Tâche, Action, Résultat chiffré.", exemple: "" },
    { id: "g13", cat: "Parcours et motivation", q: "Avez-vous des questions à nous poser ?", but: "Mesurer votre intérêt réel pour le poste.", conseil: "Préparez deux ou trois questions sur les missions, les outils et l'équipe.", exemple: "" }
  ] };
  var BANQUE = BANQUE_DEFAUT;
  try { var b0 = JSON.parse(lireLS(CLE_BANQUE) || "null"); if (b0 && Array.isArray(b0.general)) BANQUE = b0; } catch (e) {}
  var NIVEAUX = ["À l'aise", "Moyen", "À retravailler"];
  var SIM = null, chrono = null;

  function remplir(t, c) {
    var lieu = c && c.lieu && c.lieu !== "Non précisé" ? c.lieu : "votre futur lieu de travail";
    var sal = c && c.salaire && c.salaire !== "Non précisé" ? c.salaire : "non précisée dans l'offre";
    return String(t || "").replace(/\{entreprise\}/g, c ? c.entreprise : "l'entreprise").replace(/\{poste\}/g, c ? c.poste : "ce poste").replace(/\{lieu\}/g, lieu).replace(/\{salaire\}/g, sal);
  }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function estCas(q) { return q.type === "cas" || q.type === "role"; }
  function questionsPour(c, type, n) {
    var gen = BANQUE.general || [], tech = BANQUE[type] || [], spec = (c && c.questions) || [];
    var premiere = gen.filter(function (q) { return q.id === "g1"; })[0], derniere = gen.filter(function (q) { return q.id === "g13"; })[0];
    var genQ = melanger(gen.filter(function (q) { return q !== premiere && q !== derniere && !estCas(q); }));
    var genCas = melanger(gen.filter(estCas));
    var techQ = melanger(tech.filter(function (q) { return !estCas(q); }));
    var techCas = melanger(tech.filter(function (q) { return q.type === "cas"; })), techRole = melanger(tech.filter(function (q) { return q.type === "role"; }));
    var specQ = spec.slice();
    var sel = [];
    if (n === "cas") sel = techCas.concat(techRole, genCas);
    else if (n === "toutes") sel = [premiere].concat(specQ, techQ, techCas, techRole, genQ, genCas, [derniere]);
    else if (n === "complet") {
      // Entretien complet : accueil, motivation, parcours, technique, cas pratiques, jeu de rôle, question difficile, fin
      var motiv = gen.filter(function (q) { return q.id === "g2"; })[0];
      var autres = genQ.filter(function (q) { return q !== motiv; });
      sel = [premiere, motiv].concat(autres.slice(0, 2), specQ.slice(0, 2), techQ.slice(0, 3), techCas.slice(0, 2), techRole.slice(0, 1), genCas.slice(0, 1), [derniere]);
    } else {
      var places = Math.max(1, n - 2), milieu = specQ.slice(0, Math.ceil(places / 3));
      if (n >= 8 && techCas.length) milieu.push(techCas[0]);
      var t = 0, g = 0;
      while (milieu.length < places && (t < techQ.length || g < genQ.length)) {
        if (t < techQ.length) milieu.push(techQ[t++]);
        if (milieu.length < places && g < genQ.length) milieu.push(genQ[g++]);
      }
      sel = [premiere].concat(milieu, [derniere]);
    }
    return sel.filter(Boolean).map(function (q) {
      return { id: q.id, cat: q.cat || "", lang: q.lang || "fr", type: q.type || "", titre: remplir(q.titre, c), contexte: remplir(q.contexte, c),
        donnees: q.donnees || null, q: remplir(q.q, c), but: remplir(q.but, c), conseil: remplir(q.conseil, c), exemple: remplir(q.exemple, c),
        relances: (q.relances || []).map(function (x) { return remplir(x, c); }), attendus: (q.attendus || []).map(function (x) { return remplir(x, c); }) };
    });
  }
  function nbDisponibles(c, type) { return ((c && c.questions) || []).length + (BANQUE[type] || []).length + (BANQUE.general || []).length; }
  function nbCas(type) { return (BANQUE[type] || []).concat(BANQUE.general || []).filter(estCas).length; }
  function parler(texte, lang) {
    if (!("speechSynthesis" in window)) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(texte); u.lang = lang === "en" ? "en-GB" : "fr-FR"; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
  }
  function arreterChrono() { if (chrono) { clearInterval(chrono); chrono = null; } }
  function fmt(s) { return Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; }

  function ecranEntrainement() {
    var auj = aujourdHui();
    var cands = liste.filter(function (c) { return CLOS.indexOf(c.statut) < 0 && c.statut !== "À chercher"; });
    var rang = function (c) { if (c.entretien && enDate(c.entretien) >= auj) return "0" + c.entretien; if (c.statut === "Entretien") return "1"; if (ACTIFS.indexOf(c.statut) >= 0) return "2"; return "3"; };
    cands.sort(function (a, b) { return rang(a) < rang(b) ? -1 : rang(a) > rang(b) ? 1 : a.entreprise.localeCompare(b.entreprise, "fr"); });
    var ul = h("ul", { class: "liste", "aria-label": "Candidatures" });
    cands.forEach(function (c) {
      var info = c.entretien && enDate(c.entretien) >= auj ? "Entretien le " + lisible(c.entretien, true) : c.statut;
      var nbS = (c.simulations || []).length;
      ul.appendChild(h("li", { class: "carte todo " + (CLS_TYPE[c.type] || "t-autre"), style: "--tc:var(--tb);margin:0" }, [
        h("p", { style: "margin:0" }, [h("strong", { text: c.entreprise }), ", " + c.poste]),
        h("p", { class: "quand", style: "margin:2px 0 10px" }, [info + " · " + ((c.questions || []).length ? (c.questions.length + " question(s) propres à l'offre") : "questions générales") + " · " + (nbS ? nbS + " simulation(s) faite(s)" : "jamais entraînée")]),
        h("a", { class: "bouton small primary", href: "#simulation-" + c.id, text: "S'entraîner", "aria-label": "S'entraîner pour l'entretien " + c.entreprise + ", " + c.poste })
      ]));
    });
    var selType = h("select", { id: "sim-type" }, TYPES.filter(function (t) { return t !== "Autre"; }).map(function (t, i) { return h("option", { value: String(TYPES.indexOf(t)), text: t }); }));
    var avert = BANQUE === BANQUE_DEFAUT ? h("div", { class: "alert", role: "note" }, ["Seules les questions de base sont disponibles. Importez le fichier de départ ou une sauvegarde (Réglages) pour avoir toutes les questions, les conseils et les exemples de réponse."]) : null;
    return { titre: "Simulations d'entretien", onglet: "accueil", retour: true, contenu: [
      avert,
      carte(null, [h("p", { style: "margin:0", text: "Entraînez-vous comme en vrai : une question à la fois, avec ce que le recruteur cherche, des conseils, un exemple de réponse, et un bilan à la fin. Les candidatures avec un entretien prévu sont en premier." })]),
      h("section", { "aria-label": "Par candidature" }, [h("h2", { text: "Par candidature" }), ul]),
      carte("Entraînement par type de poste", [h("div", { class: "field" }, [h("label", { for: "sim-type", text: "Type de poste" }), selType]),
        h("p", { style: "margin:12px 0 0" }, [h("button", { type: "button", class: "primary", text: "Commencer", onclick: function () { location.hash = "#simulation-type-" + selType.value; } })])])
    ].filter(Boolean) };
  }

  function ecranSimulation(cle) {
    var c = null, type;
    if (cle.indexOf("type-") === 0) { type = TYPES[+cle.slice(5)] || TYPES[0]; }
    else { c = trouver(cle); if (!c) return ecranIntrouvable(); type = c.type; }
    if (!SIM || SIM.cle !== cle) SIM = { cle: cle, phase: "intro", options: { n: "complet", chrono: false, voix: false }, questions: [], i: 0, rep: [], enregistre: false };
    var nom = c ? c.entreprise : type;
    var retourH = c ? "#fiche-" + c.id : "#entrainement";

    if (SIM.phase === "intro") {
      var dispo = nbDisponibles(c, type);
      var opts = [];
      if (nbCas(type) >= 2) opts.push(h("option", { value: "complet", text: "Entretien complet avec mises en situation (environ 45 minutes)" }));
      [5, 8, 12].filter(function (n) { return n < dispo; }).forEach(function (n) { opts.push(h("option", { value: String(n), text: "Entraînement rapide : " + n + " questions (environ " + (n * 2) + " minutes)" })); });
      if (nbCas(type)) opts.push(h("option", { value: "cas", text: "Uniquement les mises en situation et jeux de rôle (" + nbCas(type) + ")" }));
      opts.push(h("option", { value: "toutes", text: "Toutes les questions (" + dispo + ")" }));
      var selN = h("select", { id: "sim-n" }, opts);
      selN.value = String(SIM.options.n); if (!selN.value) selN.value = opts[0].value;
      var cbChrono = h("input", { type: "checkbox", id: "sim-chrono" }); cbChrono.checked = SIM.options.chrono;
      var cbVoix = h("input", { type: "checkbox", id: "sim-voix" }); cbVoix.checked = SIM.options.voix;
      return { titre: "Simulation : " + nom, retour: true, onglet: "accueil", focus: "sim-titre", contenu: [
        carte(null, [
          h("h2", { id: "sim-titre", tabindex: "-1", text: "Préparer la simulation" }),
          h("p", { style: "margin:0 0 12px", text: c ? "Entretien pour le poste de " + c.poste + " chez " + c.entreprise + (c.entretien ? ", prévu le " + lisible(c.entretien) : "") + ". Les questions mélangent votre parcours, le métier et cette offre." : "Questions de parcours et questions techniques sur le métier : " + type + "." }),
          h("p", { class: "muted petit", style: "margin:0 0 12px", text: "Conseil : répondez à voix haute, comme devant un recruteur. Après chaque réponse, faites apparaître les relances du recruteur et répondez-y aussi. Ouvrez les points attendus seulement à la fin, pour vous évaluer honnêtement." }),
          h("div", { class: "champs" }, [
            h("div", { class: "field" }, [h("label", { for: "sim-n", text: "Nombre de questions" }), selN]),
            h("label", { class: "check", for: "sim-chrono" }, [cbChrono, "Chronomètre : 2 minutes par question, 5 minutes par mise en situation"]),
            "speechSynthesis" in window ? h("label", { class: "check", for: "sim-voix" }, [cbVoix, "Lire chaque question à voix haute, comme un recruteur"]) : null
          ]),
          h("div", { class: "boutons", style: "margin-top:14px" }, [h("button", { type: "button", class: "primary full", text: "Commencer la simulation", onclick: function () {
            SIM.options = { n: /^\d+$/.test(selN.value) ? +selN.value : selN.value, chrono: cbChrono.checked, voix: cbVoix.checked };
            SIM.questions = questionsPour(c, type, SIM.options.n); SIM.rep = SIM.questions.map(function () { return { niveau: "", texte: "", relancesVues: 0, coches: [] }; });
            SIM.i = 0; SIM.phase = "q"; SIM.enregistre = false; rendre(true);
          } })])
        ])
      ] };
    }

    if (SIM.phase === "q") {
      var q = SIM.questions[SIM.i], r = SIM.rep[SIM.i], N = SIM.questions.length;
      var ta = h("textarea", { id: "sim-rep", lang: q.lang === "en" ? "en" : "fr" }); ta.value = r.texte;
      ta.addEventListener("input", function () { r.texte = ta.value; });
      var radios = h("fieldset", { class: "niveaux" }, [h("legend", { text: "Comment vous êtes-vous sentie sur cette question ?" })].concat(NIVEAUX.map(function (nv, k) {
        var inp = h("input", { type: "radio", name: "sim-niveau", id: "sim-niv-" + k, value: nv }); inp.checked = r.niveau === nv;
        inp.addEventListener("change", function () { r.niveau = nv; });
        return h("label", { class: "check", for: "sim-niv-" + k }, [inp, nv]);
      })));
      var outils = [];
      if ("speechSynthesis" in window) outils.push(h("button", { type: "button", class: "small", text: q.contexte ? "Écouter la situation" : "Écouter la question", onclick: function () { parler((q.contexte ? q.contexte + " " : "") + q.q, q.lang); } }));
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
      if (SR) {
        var bDict = h("button", { type: "button", class: "small", text: "Dicter ma réponse" });
        bDict.addEventListener("click", function () {
          if (rec) { rec.stop(); return; }
          try {
            rec = new SR(); rec.lang = q.lang === "en" ? "en-GB" : "fr-FR"; rec.continuous = true; rec.interimResults = false;
            rec.onresult = function (ev) { for (var k = ev.resultIndex; k < ev.results.length; k++) { if (ev.results[k].isFinal) { ta.value = (ta.value ? ta.value + " " : "") + ev.results[k][0].transcript.trim(); r.texte = ta.value; } } };
            rec.onend = function () { rec = null; bDict.textContent = "Dicter ma réponse"; annoncer("Dictée arrêtée."); };
            rec.onerror = function () { annoncer("La dictée n'est pas disponible. Elle demande une connexion internet."); };
            rec.start(); bDict.textContent = "Arrêter la dictée"; annoncer("Dictée en cours. Parlez, puis appuyez sur Arrêter la dictée.");
          } catch (e) { annoncer("La dictée n'est pas disponible sur cet appareil."); }
        });
        outils.push(bDict);
      }
      var chronoP = null;
      if (SIM.options.chrono) {
        var duree = q.contexte ? 300 : 120;
        chronoP = h("p", { class: "chrono", id: "sim-chrono-aff" }, ["Temps restant : ", h("span", { id: "sim-reste", text: fmt(duree) })]);
        setTimeout(function () {
          arreterChrono(); if (!r.debut) r.debut = Date.now(); var reste = Math.max(0, duree - Math.floor((Date.now() - r.debut) / 1000)); var sp = $("sim-reste"); if (sp) sp.textContent = fmt(reste); if (reste <= 0) { var ca = $("sim-chrono-aff"); if (ca) ca.classList.add("late"); return; }
          chrono = setInterval(function () {
            reste--; var s = $("sim-reste"); if (!s) { arreterChrono(); return; }
            s.textContent = fmt(Math.max(0, reste));
            if (reste === 60) annoncer("Il reste une minute.");
            if (reste === 30) annoncer("Il reste trente secondes.");
            if (reste <= 0) { annoncer("Temps écoulé. Concluez votre réponse."); $("sim-chrono-aff").classList.add("late"); arreterChrono(); }
          }, 1000);
        }, 0);
      }
      if (SIM.options.voix && !r.lu) { r.lu = true; setTimeout(function () { parler((q.contexte ? q.contexte + " " : "") + q.q, q.lang); }, 400); }
      var lg = q.lang === "en" ? "en" : "fr";
      var situation = null;
      if (q.contexte) {
        var tab = null;
        if (q.donnees) {
          tab = h("div", { class: "tab-wrap", tabindex: "0", role: "region", "aria-label": q.donnees.titre || "Données du cas" }, [h("table", { class: "donnees" }, [h("caption", { text: q.donnees.titre || "Données du cas" }),
            h("thead", null, [h("tr", null, q.donnees.colonnes.map(function (col) { return h("th", { scope: "col", text: col }); }))]),
            h("tbody", null, q.donnees.lignes.map(function (l) { return h("tr", null, l.map(function (v, k) { return k === 0 ? h("th", { scope: "row", text: v }) : h("td", { text: v }); })); }))])]);
        }
        situation = carte(null, [h("p", { class: "etiquette " + (q.type === "role" ? "role" : "cas"), text: (q.type === "role" ? "Jeu de rôle" : q.type === "cas" ? "Mise en situation" : "Question difficile") + (q.titre ? " : " + q.titre : "") }),
          h("p", { lang: lg, style: "margin:0 0 10px", text: q.contexte }), tab]);
      }
      var relCont = null;
      if (q.relances && q.relances.length) {
        var vues = h("ol", { class: "relances", id: "sim-relances" });
        for (var k0 = 0; k0 < r.relancesVues; k0++) vues.appendChild(h("li", { lang: lg, text: q.relances[k0] }));
        var reste = q.relances.length - r.relancesVues;
        relCont = carte(null, [h("h3", { text: "Relances du recruteur" }),
          r.relancesVues ? vues : h("p", { class: "muted petit", style: "margin:0 0 10px", text: "Après votre réponse, le recruteur va creuser. Faites apparaître ses relances une par une et répondez à chacune à voix haute." }),
          reste > 0 ? h("button", { type: "button", class: "small", id: "btn-relance-sim", text: "Le recruteur relance (" + (r.relancesVues + 1) + " sur " + q.relances.length + ")", onclick: function () {
            var txt = q.relances[r.relancesVues]; r.relancesVues++; rendre(false);
            var bt = $("btn-relance-sim"); if (bt) bt.focus(); else { var ol = $("sim-relances"); if (ol) { ol.setAttribute("tabindex", "-1"); ol.focus(); } }
            annoncer("Le recruteur relance : " + txt); if (SIM.options.voix) parler(txt, q.lang);
          } }) : h("p", { class: "muted petit", style: "margin:10px 0 0", text: "Toutes les relances ont été posées." })]);
      }
      var attCont = null;
      if (q.attendus && q.attendus.length) {
        var nbC = r.coches.length;
        attCont = h("details", { id: "sim-attendus" }, [h("summary", { text: "Points attendus par le recruteur (à ouvrir après votre réponse)" }),
          h("fieldset", { class: "attendus" }, [h("legend", { text: "Cochez les points que vous avez abordés" })].concat(q.attendus.map(function (t, k) {
            var cb = h("input", { type: "checkbox", id: "sim-att-" + k }); cb.checked = r.coches.indexOf(k) >= 0;
            cb.addEventListener("change", function () { var i = r.coches.indexOf(k); if (cb.checked && i < 0) r.coches.push(k); if (!cb.checked && i >= 0) r.coches.splice(i, 1); var sc = $("sim-score"); if (sc) sc.textContent = r.coches.length + " sur " + q.attendus.length; });
            return h("label", { class: "check", for: "sim-att-" + k }, [cb, t]);
          })).concat([h("p", { class: "petit", style: "margin:8px 0 0" }, ["Points abordés : ", h("strong", { id: "sim-score", text: nbC + " sur " + q.attendus.length })])]))]);
      }
      var aide = [
        attCont,
        h("details", null, [h("summary", { text: "Ce que le recruteur cherche" }), h("p", { text: q.but })]),
        h("details", null, [h("summary", { text: "Conseils pour répondre" }), h("p", { text: q.conseil })])
      ];
      if (q.exemple) aide.push(h("details", null, [h("summary", { text: "Exemple de réponse" }), h("p", { lang: q.lang === "en" ? "en" : "fr", text: q.exemple }), h("p", { class: "muted petit", text: "À dire avec vos propres mots, et à compléter par vos exemples." })]));
      aide = aide.filter(Boolean);
      var derniere = SIM.i === N - 1;
      return { titre: "Simulation : " + nom, retour: true, onglet: "accueil", focus: "sim-titre", contenu: [
        h("div", { class: "progression", "aria-hidden": "true" }, [h("span", { style: "width:" + (100 * (SIM.i + 1) / N) + "%" })]),
        carte(null, [
          h("h2", { id: "sim-titre", tabindex: "-1", text: "Question " + (SIM.i + 1) + " sur " + N }),
          q.cat ? h("p", { class: "muted petit", style: "margin:0", text: q.cat }) : null,
          q.contexte ? null : h("p", { class: "question", lang: lg, text: q.q }),
          q.contexte ? h("p", { class: "muted petit", style: "margin:0", text: "La situation est décrite ci-dessous." }) : null,
          chronoP,
          outils.length ? h("div", { class: "ligne-outils" }, outils) : null
        ]),
        situation,
        q.contexte ? carte(null, [h("p", { class: "question", lang: lg, style: "margin:0", text: q.q })]) : null,
        relCont,
        carte(null, [h("div", { class: "field" }, [h("label", { for: "sim-rep", text: "Ma réponse, en quelques mots (facultatif)" }), ta]), radios]),
        carte(null, aide),
        h("div", { class: "boutons" }, [
          SIM.i > 0 ? h("button", { type: "button", text: "Question précédente", onclick: function () { arreterChrono(); if (rec) rec.stop(); SIM.i--; rendre(true); } }) : h("span"),
          h("button", { type: "button", class: "primary", text: derniere ? "Voir le bilan" : "Question suivante", onclick: function () { arreterChrono(); if (rec) rec.stop(); if (derniere) SIM.phase = "bilan"; else SIM.i++; rendre(true); } }),
          h("button", { type: "button", class: "danger full", text: "Arrêter et voir le bilan", onclick: function () { arreterChrono(); if (rec) rec.stop(); SIM.phase = "bilan"; rendre(true); } })
        ])
      ] };
    }

    // Bilan
    var comptes = { "À l'aise": 0, "Moyen": 0, "À retravailler": 0, "": 0 };
    SIM.rep.forEach(function (x) { comptes[x.niveau || ""]++; });
    var ptsTot = 0, ptsOk = 0;
    SIM.questions.forEach(function (qq, k) { if (qq.attendus && qq.attendus.length) { ptsTot += qq.attendus.length; ptsOk += SIM.rep[k].coches.length; } });
    var difficiles = SIM.questions.filter(function (qq, k) { var rr = SIM.rep[k]; return rr.niveau === "À retravailler" || rr.niveau === "Moyen" || (qq.attendus && qq.attendus.length && rr.coches.length < qq.attendus.length / 2); });
    if (c && !SIM.enregistre) {
      SIM.enregistre = true;
      c.simulations = c.simulations || [];
      c.simulations.unshift({ date: iso(aujourdHui()), n: SIM.questions.length, points: ptsTot ? Math.round(100 * ptsOk / ptsTot) : null, aise: comptes["À l'aise"], moyen: comptes["Moyen"], retravailler: comptes["À retravailler"], aRevoir: SIM.questions.filter(function (qq, k) { return SIM.rep[k].niveau === "À retravailler"; }).map(function (qq) { return qq.q; }) });
      journal(c, "Simulation d'entretien : " + SIM.questions.length + " questions, " + comptes["À l'aise"] + " à l'aise, " + comptes["À retravailler"] + " à retravailler");
      enregistrer();
    }
    var ul = h("ul", { class: "liste" });
    SIM.questions.forEach(function (qq, k) {
      var rr = SIM.rep[k], cls = rr.niveau === "À l'aise" ? "s-envoyee" : rr.niveau === "Moyen" ? "s-entretien" : rr.niveau === "À retravailler" ? "s-refusee" : "s-chercher";
      ul.appendChild(h("li", { class: "carte", style: "margin:0" }, [
        h("p", { style: "margin:0 0 6px" }, [h("span", { class: "badge " + cls, text: rr.niveau || "Sans avis" })]),
        h("p", { style: "margin:0 0 6px;font-weight:700", lang: qq.lang === "en" ? "en" : "fr", text: (k + 1) + ". " + (qq.titre ? qq.titre + " : " : "") + qq.q }),
        qq.attendus && qq.attendus.length ? h("p", { class: "petit", style: "margin:0 0 6px", text: "Points attendus abordés : " + rr.coches.length + " sur " + qq.attendus.length }) : null,
        qq.attendus && qq.attendus.length && rr.coches.length < qq.attendus.length ? h("details", null, [h("summary", { text: "Points oubliés" }), h("ul", null, qq.attendus.filter(function (t, j) { return rr.coches.indexOf(j) < 0; }).map(function (t) { return h("li", { text: t }); }))]) : null,
        rr.texte ? h("details", null, [h("summary", { text: "Ma réponse" }), h("p", { text: rr.texte })]) : null,
        qq.exemple ? h("details", null, [h("summary", { text: "Exemple de réponse" }), h("p", { lang: qq.lang === "en" ? "en" : "fr", text: qq.exemple })]) : null
      ]));
    });
    var resume = (ptsTot ? "Points attendus abordés : " + ptsOk + " sur " + ptsTot + " (" + Math.round(100 * ptsOk / ptsTot) + " %). " : "") + SIM.questions.length + " questions : " + comptes["À l'aise"] + " à l'aise, " + comptes["Moyen"] + " moyen, " + comptes["À retravailler"] + " à retravailler" + (comptes[""] ? ", " + comptes[""] + " sans avis" : "") + ".";
    return { titre: "Bilan : " + nom, retour: true, onglet: "accueil", focus: "sim-titre", contenu: [
      carte(null, [
        h("h2", { id: "sim-titre", tabindex: "-1", text: "Bilan de la simulation" }),
        h("p", { style: "margin:0 0 8px", text: resume }),
        h("p", { class: "muted petit", style: "margin:0 0 12px", text: difficiles.length ? "Retravaillez d'abord les questions marquées « À retravailler » et « Moyen », puis refaites une simulation dans un ou deux jours." : "Très bien. Refaites une simulation la veille de l'entretien pour rester à l'aise." }),
        h("div", { class: "boutons" }, [
          difficiles.length ? h("button", { type: "button", class: "primary full", text: "Retravailler les " + difficiles.length + " questions difficiles", onclick: function () {
            SIM.questions = difficiles; SIM.rep = difficiles.map(function () { return { niveau: "", texte: "", relancesVues: 0, coches: [] }; }); SIM.i = 0; SIM.phase = "q"; SIM.enregistre = false; rendre(true);
          } }) : null,
          h("button", { type: "button", text: "Nouvelle simulation", onclick: function () { SIM = null; rendre(true); } }),
          h("a", { class: "bouton", href: retourH, text: c ? "Retour à la fiche" : "Terminer" })
        ])
      ]),
      h("section", { "aria-label": "Détail des questions" }, [h("h2", { text: "Détail des questions" }), ul])
    ] };
  }

  /* ================= Navigation ================= */
  var routeCourante = "accueil";
  function majCompteur() {
    var n = liste.filter(relanceDue).length, b = $("compteur");
    b.hidden = !n; b.textContent = n; b.setAttribute("aria-label", n + (n > 1 ? " relances à faire" : " relance à faire"));
    document.title = (n ? "(" + n + ") " : "") + APP_NOM;
  }
  function rendre(focusTitre) {
    arreterChrono(); if ("speechSynthesis" in window) { try { speechSynthesis.cancel(); } catch (x) {} }
    var hsh = (location.hash || "#accueil").slice(1), m, e;
    if (VERROUILLE) e = ecranVerrou();
    else if (hsh === "profil") e = ecranProfil();
    else if (hsh === "bienvenue") e = ecranBienvenue();
    else if ((m = hsh.match(/^fiche-(.+)$/))) e = ecranFiche(m[1]);
    else if ((m = hsh.match(/^modifier-(.+)$/))) e = ecranFormulaire(m[1]);
    else if ((m = hsh.match(/^relance-(.+)$/))) e = ecranRelance(m[1]);
    else if ((m = hsh.match(/^simulation-(.+)$/))) e = ecranSimulation(m[1]);
    else if (hsh === "entrainement") e = ecranEntrainement();
    else if (hsh === "emails") e = ecranEmails();
    else if (hsh === "offres") e = ecranOffres();
    else if (hsh === "confidentialite") e = ecranConfidentialite();
    else if (hsh === "cv") e = ecranCV();
    else if ((m = hsh.match(/^adapter-(.+)$/))) e = ecranAdapter(m[1]);
    else if ((m = hsh.match(/^imprimer-(cv|lettre)-(.+)$/))) e = ecranImprimer(m[1], m[2]);
    else if (hsh === "ajouter") e = ecranFormulaire(null);
    else if (hsh === "candidatures") e = ecranListe();
    else if (hsh === "reglages") e = ecranReglages();
    else e = doitAccueillir() ? ecranBienvenue() : ecranAccueil();
    routeCourante = hsh;
    var actif = document.activeElement && document.activeElement.id;
    var zone = $("ecran"); zone.innerHTML = ""; e.contenu.forEach(function (x) { if (x) zone.appendChild(x); });
    $("titre-ecran").textContent = e.titre;
    document.body.classList.toggle("impression", !!e.impression);
    document.body.classList.toggle("verrouille", !!e.verrou);
    $("btn-retour").hidden = !e.retour || !!e.verrou;
    document.querySelectorAll(".tabbar a").forEach(function (a) { if (a.getAttribute("data-onglet") === e.onglet) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    majCompteur();
    if (cvFocus && $(cvFocus)) { var cf = $(cvFocus); cvFocus = null; if (e.verrou) { cf.focus({ preventScroll: true }); window.scrollTo(0, 0); } else { cf.focus(); if (cf.scrollIntoView) cf.scrollIntoView({ block: "center" }); } }
    else if (focusTitre) {
      window.scrollTo(0, 0);
      if (e.focus && $(e.focus)) { var f = $(e.focus); f.focus(); if (f.tagName === "TEXTAREA") { try { f.setSelectionRange(0, 0); } catch (x) {} f.scrollTop = 0; } } else $("titre-ecran").focus();
    } else if (actif && $(actif)) { $(actif).focus(); }
  }
  $("btn-retour").addEventListener("click", function () { if (history.length > 1) history.back(); else location.hash = "#accueil"; });
  window.addEventListener("hashchange", function () { rendre(true); });
  window.addEventListener("storage", function (ev) { if (ev.key === CLE) { liste = charger(); rendre(); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { majCompteur(); verifierNotif(false); } });

  if ("serviceWorker" in navigator && location.protocol !== "file:") { navigator.serviceWorker.register("sw.js").catch(function () {}); }
  rendre(false);
  verifierNotif(false);
  (function () { var n = VERROUILLE ? 0 : liste.filter(relanceDue).length; if (n) annoncer(n > 1 ? n + " relances sont à faire aujourd'hui." : "Une relance est à faire aujourd'hui."); })();
  if (!stockageOk) annoncer("Ce navigateur bloque l'enregistrement. Faites une sauvegarde depuis Réglages.");
})();
