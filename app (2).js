(function () {
  "use strict";

  /* ================= Données et réglages ================= */
  var APP_NOM = "Ferval"; /* nom provisoire : à changer ici, dans index.html (<title>, .marque) et manifest.webmanifest */
  var CLE = "suivi-candidatures-valerie-v1", CLE_SAUV = "suivi-candidatures-valerie-derniere-sauvegarde", CLE_REG = "suivi-candidatures-valerie-reglages", CLE_NOTIF = "suivi-candidatures-valerie-notif-jour";
  var CLE_PROFIL = "suivi-candidatures-valerie-profil";
  var PROFIL = { prenom: "", nom: "", tel: "", mail: "", metier: "", ville: "", mobilite: "", linkedin: "" };
  var TYPES_FINANCE = ["Contrôle de gestion", "Gestion financière", "Comptabilité fournisseurs", "Comptabilité cabinet", "Cash control", "Autre"];
  var FB = window.FERVAL_BANQUE || { general: [], familles: {} };
  var FAMILLE_NOMS = Object.keys(FB.familles || {});
  var ANCIENS_GENERIQUES = ["Finance et comptabilité", "Commerce et vente", "Administratif et RH", "Informatique et numérique", "Santé et social", "Autre"];
  var TYPES_GENERIQUES = FAMILLE_NOMS.length ? FAMILLE_NOMS.concat(["Autre"]) : ANCIENS_GENERIQUES.slice();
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
  var EFFACE = false;
  var CLES_SYNC = null, DRIVE_MODIF = null;
  function ecrireLS(k, v) {
    if (EFFACE) return true;
    try { localStorage.setItem(k, v); } catch (e) { stockageOk = false; return false; }
    if (!CLES_SYNC && typeof CLE_BANQUE !== "undefined" && typeof CLE_CV !== "undefined") CLES_SYNC = [CLE, CLE_PROFIL, CLE_REG, CLE_CV, CLE_BANQUE];
    if (CLES_SYNC && CLES_SYNC.indexOf(k) >= 0 && DRIVE_MODIF) DRIVE_MODIF();
    return true;
  }
  function charger() { var b = lireLS(CLE); if (b) { try { var d = JSON.parse(b); if (Array.isArray(d)) return d.map(normaliser); } catch (e) {} } return depart(); }
  function enregistrer() { if (!ecrireLS(CLE, JSON.stringify(liste))) annoncer("Attention : l'enregistrement a échoué. Faites une sauvegarde depuis Réglages."); majCompteur(); }

  var REG = { d1: 7, d2: 7, max: 2, heure: "09:00", types: null, objectif: 5 };
  try { var r0 = JSON.parse(lireLS(CLE_REG) || "null"); if (r0) Object.keys(REG).forEach(function (k) { if (r0[k] != null && r0[k] !== "") REG[k] = r0[k]; }); } catch (e) {}
  try { var p0 = JSON.parse(lireLS(CLE_PROFIL) || "null"); if (p0) Object.keys(PROFIL).forEach(function (k) { if (p0[k]) PROFIL[k] = p0[k]; }); } catch (e) {}
  var liste = charger(); ecrireLS(CLE, JSON.stringify(liste));
  if (Array.isArray(REG.types) && REG.types.join("|") === ANCIENS_GENERIQUES.join("|")) REG.types = null;
  if (Array.isArray(REG.types) && REG.types.length) TYPES = REG.types.slice();
  else if (liste.some(function (c) { return c.type !== "Autre" && TYPES_FINANCE.indexOf(c.type) >= 0; })) TYPES = TYPES_FINANCE.slice();
  if (!PROFIL.prenom && PROFIL.nom) PROFIL.prenom = PROFIL.nom.split(" ")[0];
  var LANGUE = window.FERVAL_LANGUE === "en" ? "en" : "fr", LOC = LANGUE === "en" ? "en-GB" : "fr-FR";
  // Prénom affiché : « VALERIE » devient « Valerie » (seulement s'il a été tapé tout en majuscules)
  function joliPrenom(p) {
    p = String(p || PROFIL.prenom || "").trim().split(" ")[0];
    if (p.length > 1 && p === p.toUpperCase()) p = p.toLowerCase().replace(/(^|[-'])(\S)/g, function (_, a, b) { return a + b.toUpperCase(); });
    return p;
  }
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
  function lisible(s, court) { var d = enDate(s); return d ? d.toLocaleDateString(LOC, { day: "numeric", month: court ? "short" : "long", year: "numeric" }) : ""; }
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
  function ecranAFaire() {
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
    var bonjour = h("p", { class: "muted", style: "margin:0 0 12px" }, ["Bonjour" + (PROFIL.prenom ? " " + joliPrenom() : "") + ". Nous sommes le " + lisible(iso(aujourdHui())) + "."]);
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
    return { titre: "À faire et tableau de bord", onglet: "accueil", retour: true, contenu: out };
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

    var aia = c.analyseIA;
    out.push(carte("Analyse de l'offre par l'IA", [
      h("p", { style: "margin:0 0 12px", text: aia ? "Offre analysée le " + lisible(aia.date) + "." : "L'IA lit l'annonce, résume le poste, repère les points à vérifier et compare l'offre avec votre CV." }),
      h("a", { class: "bouton primary", href: "#analyse-" + c.id, text: aia ? "Voir l'analyse de l'IA" : "Analyser l'offre avec l'IA" })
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
      h("div", { class: "champs deux" }, [champ("d1", "Première relance, jours après l'envoi", "number", 1, 60), champ("d2", "Relances suivantes, jours d'écart", "number", 1, 60), champ("max", "Nombre maximum de relances", "number", 1, 5), champ("heure", "Heure des rappels", "time"), champ("objectif", "Objectif : candidatures envoyées par semaine", "number", 1, 50)])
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
    var cDrive = carteDrive(); if (cDrive) out.push(cDrive);
    out.push(carte("Sauvegarde", [
      h("p", { class: "petit", style: "margin:0 0 12px", text: (dSauv ? "Dernière sauvegarde le " + lisible(dSauv) + ". " : "Aucune sauvegarde pour l'instant. ") + "Les candidatures sont enregistrées sur ce téléphone. Une sauvegarde permet de les retrouver sur un autre appareil, par exemple l'outil sur ordinateur, ou après un changement de téléphone." }),
      h("div", { class: "boutons" }, [
        h("button", { type: "button", class: "primary full", text: "Télécharger une sauvegarde", onclick: sauvegarder }),
        h("button", { type: "button", class: "full", text: "Exporter en tableau (CSV)", onclick: exporterCSV })
      ]),
      h("div", { class: "field", style: "margin-top:12px" }, [h("label", { for: "f-import", text: "Restaurer une sauvegarde (fichier .json)" }), imp])
    ]));
    out.push(carte("À propos", [h("p", { class: "muted petit", style: "margin:0 0 8px", text: APP_NOM + ", version 5. Fonctionne sans connexion. Vos données restent sur ce téléphone. Seul l'assistant IA, quand vous l'utilisez, reçoit le texte nécessaire." }), h("p", { style: "margin:0" }, [h("a", { href: "#conditions", text: "Conditions d'utilisation" }), " · ", h("a", { href: "#confidentialite", text: "Confidentialité" })])]));
    return { titre: "Réglages", onglet: "profil", retour: true, contenu: out };
  }
  /* ================= Réponses par e-mail (Gmail, lecture seule) ================= */
  var CLE_GMAIL = "suivi-candidatures-valerie-gmail";
  var GM = { clientId: "", vus: [], propositions: [], derniere: "" };
  try { var g0 = JSON.parse(lireLS(CLE_GMAIL) || "null"); if (g0) Object.keys(GM).forEach(function (k) { if (g0[k] != null) GM[k] = g0[k]; }); } catch (e) {}
  function gmSauver() { ecrireLS(CLE_GMAIL, JSON.stringify(GM)); }
  var gmJeton = null, gmExpire = 0, gmEnCours = false, gmMessage = "";
  var GM_API = "https://gmail.googleapis.com/gmail/v1/users/me/";

  /* ================= Synchronisation Google Drive (dossier caché propre à Ferval) ================= */
  var DRIVE_CLIENT_ID = "578438863375-o4ets343vup1o4n9rnict14bd7rrd23u.apps.googleusercontent.com";   // identifiant client OAuth « Application Web » de Ferval (public, pas un secret)
  var CLE_DRIVE = "suivi-candidatures-valerie-drive", DRIVE_NOM = "ferval-donnees.json";
  var DRV = { actif: false, fichierId: "", derniere: "", modifDistante: "", attente: false };
  try { var dv0 = JSON.parse(lireLS(CLE_DRIVE) || "null"); if (dv0) Object.keys(DRV).forEach(function (k) { if (dv0[k] != null) DRV[k] = dv0[k]; }); } catch (e) {}
  var drvJeton = null, drvExpire = 0, drvEnCours = false, drvMinuteur = null, drvMessage = "";
  function drvSauver() { try { localStorage.setItem(CLE_DRIVE, JSON.stringify(DRV)); } catch (e) {} }
  function drvJetonValide() { return drvJeton && Date.now() < drvExpire - 60000; }
  function drvConnecter() {
    return gmChargerGoogle().then(function () {
      return new Promise(function (ok, ko) {
        if (drvJetonValide()) return ok(drvJeton);
        var client = google.accounts.oauth2.initTokenClient({
          client_id: DRIVE_CLIENT_ID, scope: "https://www.googleapis.com/auth/drive.appdata", hint: PROFIL.mail || undefined,
          callback: function (r) { if (r.error) return ko(new Error("Google a refusé la connexion (" + r.error + ").")); drvJeton = r.access_token; drvExpire = Date.now() + (+r.expires_in || 3600) * 1000; ok(drvJeton); },
          error_callback: function (e) { ko(new Error(e && e.type === "popup_closed" ? "La fenêtre de connexion Google a été fermée." : e && e.type === "popup_failed_to_open" ? "La fenêtre de connexion Google n'a pas pu s'ouvrir. Autorisez les fenêtres pour Ferval, puis réessayez." : "La connexion à Google a échoué.")); }
        });
        client.requestAccessToken({ prompt: "" });
      });
    }, function () { throw new Error("Impossible de joindre Google. Vérifiez la connexion internet."); });
  }
  function drvFetch(url, opts) {
    opts = opts || {}; opts.headers = opts.headers || {}; opts.headers.Authorization = "Bearer " + drvJeton;
    return fetch(url, opts).then(function (r) {
      if (r.status === 401) { drvJeton = null; throw new Error("La connexion à Google a expiré. Touchez « Synchroniser maintenant »."); }
      if (r.status === 403) throw new Error("Google Drive refuse l'accès. Réessayez plus tard.");
      if (!r.ok) throw new Error("Google Drive ne répond pas (erreur " + r.status + "). Réessayez plus tard.");
      return r;
    }, function () { throw new Error("Impossible de joindre Google Drive. Vérifiez la connexion internet."); });
  }
  function drvChercher() {
    return drvFetch("https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q=" + encodeURIComponent("name='" + DRIVE_NOM + "'"))
      .then(function (r) { return r.json(); }).then(function (j) { return (j.files || [])[0] || null; });
  }
  function drvLire(id) { return drvFetch("https://www.googleapis.com/drive/v3/files/" + id + "?alt=media").then(function (r) { return r.json(); }); }
  function drvEnvoyer() {
    var corps = JSON.stringify(Object.assign(donneesSauvegarde(), { envoyeLe: new Date().toISOString() }));
    var req;
    if (DRV.fichierId) req = drvFetch("https://www.googleapis.com/upload/drive/v3/files/" + DRV.fichierId + "?uploadType=media&fields=id,modifiedTime", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: corps });
    else {
      var fd = new FormData();
      fd.append("metadata", new Blob([JSON.stringify({ name: DRIVE_NOM, parents: ["appDataFolder"], mimeType: "application/json" })], { type: "application/json" }));
      fd.append("file", new Blob([corps], { type: "application/json" }));
      req = drvFetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime", { method: "POST", body: fd });
    }
    return req.then(function (r) { return r.json(); }).then(function (f) {
      DRV.fichierId = f.id; DRV.modifDistante = f.modifiedTime || ""; DRV.derniere = new Date().toISOString(); DRV.attente = false; drvSauver();
    });
  }
  function drvRecuperer(f) {
    return drvLire(f.id).then(function (d) {
      appliquerSauvegarde(d);
      DRV.fichierId = f.id; DRV.modifDistante = f.modifiedTime || ""; DRV.derniere = new Date().toISOString(); DRV.attente = false; drvSauver();
      majCompteur(); return d;
    });
  }
  function drvResume(d) { var n = (d && Array.isArray(d.candidatures)) ? d.candidatures.length : 0; return n + " candidature" + (n > 1 ? "s" : ""); }
  function drvQuand(isoDT) { if (!isoDT) return ""; var d = new Date(isoDT); return lisible(iso(d)) + " à " + String(d.getHours()).padStart(2, "0") + " h " + String(d.getMinutes()).padStart(2, "0"); }
  // Synchronisation complète, lancée par un appui (la fenêtre Google a besoin d'un geste de l'utilisateur)
  function drvSynchroniser(activation) {
    if (drvEnCours) return;
    if (!DRIVE_CLIENT_ID) { annoncer("La synchronisation n'est pas encore activée dans cette version de Ferval."); return; }
    if (!navigator.onLine) { annoncer("Pas de connexion internet. La synchronisation reprendra quand vous serez connecté."); return; }
    drvEnCours = true; drvMessage = "Connexion à Google Drive…"; annoncer(drvMessage); if (/^reglages/.test(routeCourante)) rendre();
    drvConnecter().then(drvChercher).then(function (f) {
      var localVide = !liste.length;
      if (!f) { drvMessage = "Envoi de vos données vers Google Drive…"; return drvEnvoyer().then(function () { return "Synchronisation activée. Vos données sont copiées dans votre Google Drive."; }); }
      var distanteChangee = f.modifiedTime && f.modifiedTime !== DRV.modifDistante;
      if (activation || !DRV.fichierId) {
        return drvLire(f.id).then(function (d) {
          if (localVide || window.confirm("Votre Google Drive contient déjà des données Ferval (" + drvResume(d) + ", synchronisées le " + drvQuand(f.modifiedTime) + ").\n\nOK : les récupérer sur cet appareil (elles remplacent les " + liste.length + " candidatures d'ici).\nAnnuler : garder les données de cet appareil et les copier dans Google Drive.")) {
            appliquerSauvegarde(d); DRV.fichierId = f.id; DRV.modifDistante = f.modifiedTime; DRV.derniere = new Date().toISOString(); DRV.attente = false; drvSauver(); majCompteur();
            return "Données récupérées depuis Google Drive : " + drvResume(d) + ".";
          }
          DRV.fichierId = f.id; return drvEnvoyer().then(function () { return "Synchronisation activée. Les données de cet appareil sont copiées dans Google Drive."; });
        });
      }
      if (distanteChangee && DRV.attente) {
        return drvLire(f.id).then(function (d) {
          if (window.confirm("Vos données ont été modifiées sur un autre appareil (le " + drvQuand(f.modifiedTime) + ") ET sur celui-ci.\n\nOK : garder la version de l'autre appareil (" + drvResume(d) + ").\nAnnuler : garder la version de cet appareil (" + liste.length + " candidatures) et l'envoyer.")) {
            appliquerSauvegarde(d); DRV.modifDistante = f.modifiedTime; DRV.derniere = new Date().toISOString(); DRV.attente = false; drvSauver(); majCompteur();
            return "Version de l'autre appareil récupérée.";
          }
          return drvEnvoyer().then(function () { return "Version de cet appareil envoyée dans Google Drive."; });
        });
      }
      if (distanteChangee) return drvRecuperer(f).then(function (d) { return "Données mises à jour depuis Google Drive : " + drvResume(d) + "."; });
      if (DRV.attente) return drvEnvoyer().then(function () { return "Modifications envoyées dans Google Drive."; });
      DRV.derniere = new Date().toISOString(); drvSauver(); return "Tout est déjà à jour.";
    }).then(function (msg) {
      DRV.actif = true; drvSauver(); drvEnCours = false; drvMessage = ""; rendre(); annoncer(msg);
    }, function (e) {
      drvEnCours = false; drvMessage = ""; rendre(); annoncer(e.message || "La synchronisation a échoué.");
    });
  }
  // Envoi automatique pendant la session, tant que la connexion Google est valide
  DRIVE_MODIF = function () {
    if (!DRV.actif) return;
    if (!DRV.attente) { DRV.attente = true; drvSauver(); }
    clearTimeout(drvMinuteur);
    drvMinuteur = setTimeout(function () {
      if (!drvJetonValide() || drvEnCours || !navigator.onLine) return;
      drvEnCours = true;
      drvChercher().then(function (f) {
        if (f && f.modifiedTime && f.modifiedTime !== DRV.modifDistante) { drvEnCours = false; return; } // changé ailleurs : on laissera l'utilisateur choisir
        return drvEnvoyer().then(function () { drvEnCours = false; });
      }).catch(function () { drvEnCours = false; });
    }, 8000);
  };
  function drvDesactiver() {
    if (!window.confirm("Arrêter la synchronisation sur cet appareil ? Vos données restent sur ce téléphone et la copie dans Google Drive n'est pas effacée.")) return;
    try { if (drvJeton) google.accounts.oauth2.revoke(drvJeton, function () {}); } catch (x) {}
    drvJeton = null; DRV = { actif: false, fichierId: "", derniere: "", modifDistante: "", attente: false }; drvSauver(); rendre(); annoncer("Synchronisation arrêtée sur cet appareil.");
  }
  function carteDrive() {
    if (!DRIVE_CLIENT_ID) return null;
    var etat = drvEnCours ? drvMessage || "Synchronisation en cours…" : DRV.actif
      ? (DRV.derniere ? "Dernière synchronisation le " + drvQuand(DRV.derniere) + "." : "Synchronisation activée.") + (DRV.attente ? " Des modifications attendent d'être envoyées." : "")
      : "Retrouvez vos candidatures, votre CV et vos réglages sur un autre téléphone ou un ordinateur. Ferval les range dans un dossier caché de votre propre Google Drive : il ne voit aucun de vos autres fichiers, et personne d'autre que vous n'y a accès.";
    return carte("Synchronisation Google Drive", [
      h("p", { class: "petit", role: "status", style: "margin:0 0 12px", text: etat }),
      h("div", { class: "boutons" }, DRV.actif ? [
        h("button", { type: "button", class: "primary full", text: drvEnCours ? "Synchronisation…" : "Synchroniser maintenant", onclick: function () { drvSynchroniser(false); } }),
        h("button", { type: "button", class: "full", text: "Arrêter la synchronisation", onclick: drvDesactiver })
      ] : [h("button", { type: "button", class: "primary full", text: drvEnCours ? "Connexion…" : "Activer avec mon compte Google", onclick: function () { drvSynchroniser(true); } })]),
      h("p", { class: "muted petit", style: "margin:10px 0 0", text: "Votre compte Ferval (mot de passe, empreinte) n'est pas copié : sur un nouvel appareil, créez d'abord votre compte, puis activez la synchronisation." })
    ]);
  }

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
  function libelleDate(isoStr) { return isoStr ? new Date(isoStr).toLocaleString(LOC, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }) : ""; }

  function ecranEmails() {
    var out = [];
    if (!GM.clientId) {
      out.push(carte("Connexion à Gmail", [
        h("p", { style: "margin:0 0 12px", text: "Pour retrouver automatiquement les réponses des entreprises dans votre boîte Gmail, ajoutez d'abord l'identifiant client Google dans Réglages." }),
        h("a", { class: "bouton primary", href: "#reglages", text: "Aller aux réglages" })]));
      return { titre: "Réponses par e-mail", onglet: "profil", retour: true, contenu: out };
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
    return { titre: "Réponses par e-mail", onglet: "profil", retour: true, contenu: out };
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
  // Missions : une ligne qui commence par une minuscule continue la mission précédente (coupure venue d'un import Word ou PDF)
  function missions(t) { var out = []; (t || "").split(/\r?\n/).forEach(function (l) { var puce = /^[\s•●▪◦*·\-–]+/.test(l); l = l.replace(/^[\s•●▪◦*·\-–]+/, "").trim(); if (!l) return; if (out.length && !puce && /^[a-zà-ÿ(]/.test(l) && !/[.;!?:]$/.test(out[out.length - 1])) out[out.length - 1] += " " + l; else out.push(l); }); return out; }
  function cvTexteComplet() {
    var p = [CV.titre, CV.profil, CV.competences, CV.qualites, CV.langues];
    CV.experiences.forEach(function (e) { p.push(e.poste, e.entreprise, e.missions); });
    CV.formations.forEach(function (f) { p.push(f.diplome, f.detail); });
    return p.join("\n");
  }
  function cvEnTexte() {
    var o = [CV.nom, CV.titre, [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : "", CV.tel, CV.mail, CV.linkedin].filter(Boolean).join(" | "), "", "PROFIL", CV.profil, "", "EXPÉRIENCES PROFESSIONNELLES"];
    CV.experiences.forEach(function (e) { o.push(e.poste + " – " + e.entreprise + (e.lieu ? ", " + e.lieu : "") + " (" + [e.debut, e.fin].filter(Boolean).join(" – ") + ")"); missions(e.missions).forEach(function (m) { o.push("- " + m); }); });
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
      var ms = missions(e.missions).map(function (m, j) { var n = nrm(m); return { t: m, j: j, s: presents.reduce(function (s, k) { return s + (trouveKW(k, n) ? k[1] : 0); }, 0) }; });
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
    var mob = tout.match(/mobilit[ée][ \t]*:[ \t]*([^|\n]+)/i); if (mob && !/^[+\d\s().-]{8,}$/.test(mob[1].trim()) && mob[1].indexOf("@") < 0) d.mobilite = mob[1].trim();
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
  // Nettoie un texte pour Word : caractères invisibles interdits, espaces en trop
  function propre(t) { return String(t || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, " ").replace(/[ \t\u00a0]{2,}/g, " ").replace(/ +([.,;)])/g, "$1"); }
  function adVitrine() { var ad = adapter({ poste: CV.titre, offre: "" }); ad.profil = CV.profil; ad.motsCles = ""; ad.experiences = CV.experiences.map(function (e) { return { poste: e.poste, entreprise: e.entreprise, lieu: e.lieu, debut: e.debut, fin: e.fin, puces: missions(e.missions) }; }); return ad; }
  function docxCV(ad, nomFichier) {
    return chargerScript("lib-docx.js").then(function () {
      var D = window.docx, BLEU = "1F3864";
      var rich = function (t, size) { return propre(t).split("**").map(function (x, i) { return new D.TextRun({ text: x, size: size || 20, bold: i % 2 === 1 }); }); };
      var section = function (t) { return new D.Paragraph({ spacing: { before: 150, after: 60 }, border: { bottom: { style: D.BorderStyle.SINGLE, size: 6, color: BLEU, space: 2 } }, children: [new D.TextRun({ text: t, bold: true, size: 22, color: BLEU })] }); };
      var job = function (titre, droite) { return new D.Paragraph({ spacing: { before: 90, after: 0 }, tabStops: [{ type: D.TabStopType.RIGHT, position: 10546 }], children: [new D.TextRun({ text: propre(titre), bold: true, size: 21 }), new D.TextRun({ children: [new D.Tab(), propre(droite)], size: 20, color: "444444" })] }); };
      var sub = function (t) { return new D.Paragraph({ spacing: { after: 40 }, children: [new D.TextRun({ text: propre(t), italics: true, size: 20, color: "444444" })] }); };
      // Puces écrites à la main (sans liste numérotée Word) : compatibles avec toutes les visionneuses du téléphone
      var puce = function (t, tete) { return new D.Paragraph({ indent: { left: 340, hanging: 220 }, spacing: { after: 20 }, children: [new D.TextRun({ text: "•\u00a0\u00a0", size: 20 })].concat(tete ? [new D.TextRun({ text: tete, bold: true, size: 20, color: BLEU })] : []).concat(rich(t)) }); };
      var centre = function (enfants, apres) { return new D.Paragraph({ alignment: D.AlignmentType.CENTER, spacing: { after: apres || 0 }, children: enfants }); };
      var ch = [];
      ch.push(centre([new D.TextRun({ text: propre(CV.nom), bold: true, size: 32, color: BLEU })], 20));
      ch.push(centre([new D.TextRun({ text: propre(ad.titre), bold: true, size: 24 })], 20));
      if (ad.motsCles) ch.push(centre([new D.TextRun({ text: propre(ad.motsCles), size: 20, color: BLEU })], 40));
      var l1 = [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : ""].filter(Boolean).join("  |  "), l2 = [CV.tel, CV.mail].filter(Boolean).join("  |  ");
      if (l1) ch.push(centre([new D.TextRun({ text: propre(l1), size: 19 })]));
      var c2 = [new D.TextRun({ text: propre(l2) + (CV.linkedin ? "  |  " : ""), size: 19 })];
      if (CV.linkedin) c2.push(new D.ExternalHyperlink({ link: /^https?:/.test(CV.linkedin) ? CV.linkedin : "https://www." + CV.linkedin.replace(/^www\./, ""), children: [new D.TextRun({ text: CV.linkedin.replace(/^https?:\/\/(www\.)?/, ""), size: 19, color: "0563C1", underline: {} })] }));
      ch.push(centre(c2));
      if (ad.profil) { ch.push(section("Profil")); ch.push(new D.Paragraph({ spacing: { after: 40 }, alignment: D.AlignmentType.JUSTIFIED, children: rich(ad.profil) })); }
      if (ad.experiences.length) { ch.push(section("Expériences professionnelles")); ad.experiences.forEach(function (e) { ch.push(job(e.poste, [e.debut, e.fin].filter(Boolean).join(" – "))); if (e.entreprise || e.lieu) ch.push(sub([e.entreprise, e.lieu].filter(Boolean).join(", "))); e.puces.forEach(function (p) { ch.push(puce(p)); }); }); }
      if (CV.formations.length) { ch.push(section("Formation")); CV.formations.forEach(function (f) { ch.push(job([f.diplome, f.ecole].filter(Boolean).join(" – "), [f.debut, f.fin].filter(Boolean).join(" – "))); if (f.detail) ch.push(sub(f.detail)); }); }
      var comps = ad.competences.slice(); if (ad.ajoutes.length) comps.push({ cat: "Autres", texte: ad.ajoutes.map(function (x) { return "**" + x + "**"; }).join(", ") });
      if (comps.length || ad.qualites) { ch.push(section("Compétences")); comps.forEach(function (c) { ch.push(puce(c.texte, c.cat ? c.cat + " : " : "")); }); if (ad.qualites) ch.push(puce(ad.qualites, "Qualités : ")); }
      if (CV.langues) { ch.push(section("Langues")); ch.push(puce(lignes(CV.langues).join("  |  "))); }
      var doc = new D.Document({ creator: CV.nom, title: "CV - " + ad.titre, styles: { default: { document: { run: { font: "Calibri", size: 20 } } } },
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

  /* ---------- PDF direct (même mise en page que le Word) ---------- */
  function pdfMoteur(margeG, margeD, margeH, margeB) {
    var J = window.jspdf.jsPDF, doc = new J({ unit: "mm", format: "a4" });
    var W = 210, H = 297, y = margeH, larg = W - margeG - margeD, PT = 0.3528;
    var BLEU = [31, 56, 100], GRIS = [68, 68, 68], NOIR = [0, 0, 0];
    var police = function (gras, ital, taille, coul) { doc.setFont("helvetica", gras && ital ? "bolditalic" : gras ? "bold" : ital ? "italic" : "normal"); doc.setFontSize(taille); doc.setTextColor.apply(doc, coul || NOIR); };
    var saut = function (hh) { if (y + hh > H - margeB) { doc.addPage(); y = margeH; } };
    // Texte riche (**gras**) avec retour à la ligne automatique
    var riche = function (t, o) {
      o = o || {}; var taille = o.taille || 10, x0 = margeG + (o.retrait || 0), lmax = larg - (o.retrait || 0), ht = taille * PT * 1.28;
      var mots = []; propre(t).split("**").forEach(function (seg, i) { seg.split(/(\s+)/).forEach(function (m) { if (m) mots.push({ t: m, g: i % 2 === 1 || !!o.gras }); }); });
      if (o.tete) mots.unshift({ t: o.tete, g: true, c: BLEU });
      var lignesP = [], cur = [], w = 0;
      mots.forEach(function (m) {
        police(m.g, o.ital, taille); var mw = doc.getTextWidth(m.t);
        if (/^\s+$/.test(m.t)) { if (cur.length) { cur.push({ t: " ", g: m.g, w: doc.getTextWidth(" ") }); w += doc.getTextWidth(" "); } return; }
        if (w + mw > lmax && cur.length) { while (cur.length && cur[cur.length - 1].t === " ") { w -= cur.pop().w; } lignesP.push(cur); cur = []; w = 0; }
        cur.push({ t: m.t, g: m.g, c: m.c, w: mw }); w += mw;
      });
      if (cur.length) lignesP.push(cur);
      lignesP.forEach(function (l, i) {
        saut(ht); var x = x0;
        if (o.puce && i === 0) { police(false, false, taille); doc.text("•", margeG + (o.retrait || 0) - 3.4, y + taille * PT); }
        l.forEach(function (m) { police(m.g, o.ital, taille, m.c || o.coul); doc.text(m.t, x, y + taille * PT); x += m.w; });
        y += ht;
      });
      y += o.apres || 0;
    };
    var centre = function (t, taille, gras, coul, apres, lien) {
      police(gras, false, taille, coul); var hh = taille * PT * 1.3; saut(hh);
      doc.splitTextToSize(propre(t), larg).forEach(function (l) { doc.text(l, W / 2, y + taille * PT, { align: "center" }); y += hh; });
      y += apres || 0;
    };
    var section = function (t) { saut(12); y += 2.6; police(true, false, 11, BLEU); doc.text(t, margeG, y + 11 * PT); y += 11 * PT * 1.25; doc.setDrawColor.apply(doc, BLEU); doc.setLineWidth(0.3); doc.line(margeG, y, W - margeD, y); y += 1.6; };
    var job = function (titre, droite) {
      saut(10); y += 1.6; police(false, false, 10, GRIS); var wd = droite ? doc.getTextWidth(propre(droite)) : 0;
      if (droite) doc.text(propre(droite), W - margeD, y + 10.5 * PT, { align: "right" });
      police(true, false, 10.5); var ls = doc.splitTextToSize(propre(titre), larg - wd - 4);
      ls.forEach(function (l) { doc.text(l, margeG, y + 10.5 * PT); y += 10.5 * PT * 1.25; });
    };
    var sous = function (t) { riche(t, { taille: 10, ital: true, coul: GRIS, apres: 0.6 }); };
    var puce = function (t, tete) { riche(t, { taille: 10, retrait: 5, puce: true, tete: tete, apres: 0.4 }); };
    return { doc: doc, police: police, saut: saut, riche: riche, centre: centre, section: section, job: job, sous: sous, puce: puce, W: W, larg: larg, BLEU: BLEU, PT: PT,
      get y() { return y; }, set y(v) { y = v; } };
  }
  function pdfEnregistrer(doc, nomFichier, titre) {
    doc.setProperties({ title: titre, author: CV.nom || "", creator: APP_NOM });
    telechargerBlob(nomFichier, doc.output("blob"));
  }
  function pdfCV(ad, nomFichier) {
    return chargerScript("lib-pdfgen.js").then(function () {
      var P = pdfMoteur(12, 12, 10, 10), doc = P.doc;
      P.centre(CV.nom || "", 16, true, P.BLEU, 0.6);
      P.centre(ad.titre || "", 12, true, null, 0.4);
      if (ad.motsCles) P.centre(ad.motsCles, 10, false, P.BLEU, 0.6);
      var l1 = [CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : ""].filter(Boolean).join("  |  "), l2 = [CV.tel, CV.mail].filter(Boolean).join("  |  ");
      if (l1) P.centre(l1, 9.5);
      if (l2 || CV.linkedin) {
        var lk = CV.linkedin ? CV.linkedin.replace(/^https?:\/\/(www\.)?/, "") : "", sep = l2 && lk ? "  |  " : "";
        P.police(false, false, 9.5); var w1 = doc.getTextWidth(propre(l2) + sep), w2 = doc.getTextWidth(lk), x = (P.W - w1 - w2) / 2, yy = P.y + 9.5 * P.PT;
        doc.text(propre(l2) + sep, x, yy);
        if (lk) { doc.setTextColor(5, 99, 193); doc.textWithLink(lk, x + w1, yy, { url: /^https?:/.test(CV.linkedin) ? CV.linkedin : "https://www." + CV.linkedin.replace(/^www\./, "") }); }
        P.y += 9.5 * P.PT * 1.3;
      }
      if (ad.profil) { P.section("Profil"); P.riche(ad.profil, { taille: 10, apres: 0.6 }); }
      if (ad.experiences.length) { P.section("Expériences professionnelles"); ad.experiences.forEach(function (e) { P.job(e.poste, [e.debut, e.fin].filter(Boolean).join(" – ")); if (e.entreprise || e.lieu) P.sous([e.entreprise, e.lieu].filter(Boolean).join(", ")); e.puces.forEach(function (p) { P.puce(p); }); }); }
      if (CV.formations.length) { P.section("Formation"); CV.formations.forEach(function (f) { P.job([f.diplome, f.ecole].filter(Boolean).join(" – "), [f.debut, f.fin].filter(Boolean).join(" – ")); if (f.detail) P.sous(f.detail); }); }
      var comps = ad.competences.slice(); if (ad.ajoutes.length) comps.push({ cat: "Autres", texte: ad.ajoutes.map(function (x) { return "**" + x + "**"; }).join(", ") });
      if (comps.length || ad.qualites) { P.section("Compétences"); comps.forEach(function (c) { P.puce(c.texte, c.cat ? c.cat + " : " : ""); }); if (ad.qualites) P.puce(ad.qualites, "Qualités : "); }
      if (CV.langues) { P.section("Langues"); P.puce(lignes(CV.langues).join("  |  ")); }
      pdfEnregistrer(doc, nomFichier, "CV - " + (ad.titre || ""));
    });
  }
  function pdfLettre(texte, c, nomFichier) {
    return chargerScript("lib-pdfgen.js").then(function () {
      var P = pdfMoteur(22, 22, 20, 20), doc = P.doc, T = 11, HT = T * P.PT * 1.35, xD = P.W - 22;
      var ligne = function (t, o) { o = o || {}; P.police(!!o.gras, false, T, o.coul); P.saut(HT); doc.text(propre(t), o.droite ? xD : 22, P.y + T * P.PT, o.droite ? { align: "right" } : undefined); P.y += HT; };
      ligne(CV.nom || "", { gras: true, coul: P.BLEU });
      [[CV.ville, CV.mobilite ? "Mobilité : " + CV.mobilite : ""].filter(Boolean).join("  |  "), CV.tel, CV.mail].filter(Boolean).forEach(function (t) { ligne(t); });
      P.y += 8; ligne((c.entreprise || "").replace(/\(.*?\)/g, "").trim(), { droite: true, gras: true });
      P.y += 8; ligne((CV.ville ? CV.ville.replace(/\s*\(\d+\)/, "") + ", le " : "Le ") + new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }), { droite: true });
      P.y += 8; P.riche("Candidature au poste de " + titrePoste(c).charAt(0).toLowerCase() + titrePoste(c).slice(1), { taille: T, tete: "Objet : ", apres: 6 });
      var ps = texte.split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean);
      ps.forEach(function (p, i) {
        if (i === ps.length - 1 && p === CV.nom) { P.y += 4; ligne(p, { droite: true, gras: true }); return; }
        P.police(false, false, T); var ls = doc.splitTextToSize(propre(p.replace(/\*\*/g, "")), P.larg);
        ls.forEach(function (l, k) { P.saut(HT); doc.text(l, 22, P.y + T * P.PT, k < ls.length - 1 ? { align: "justify", maxWidth: P.larg } : undefined); P.y += HT; });
        P.y += 3.5;
      });
      pdfEnregistrer(doc, nomFichier, "Lettre de motivation");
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
        !cvVide() ? h("button", { type: "button", class: "full", text: "Télécharger mon CV vitrine en Word", onclick: function () { docxCV(adVitrine(), "CV_vitrine_" + slug(CV.nom) + ".docx").then(function () { annoncer("CV vitrine téléchargé."); }).catch(function (e) { annoncer(e.message); }); } }) : null,
        !cvVide() ? h("button", { type: "button", class: "full", text: "Télécharger mon CV vitrine en PDF", onclick: function () { pdfCV(adVitrine(), "CV_vitrine_" + slug(CV.nom) + ".pdf").then(function () { annoncer("CV vitrine téléchargé en PDF."); }).catch(function (e) { annoncer(e.message); }); } }) : null,
        !cvVide() ? h("p", { class: "muted petit", text: "Votre CV vitrine est aussi enregistré dans la sauvegarde générale (Profil › Réglages › Sauvegarde)." }) : null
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
    return { titre: "Mon CV vitrine", onglet: "profil", retour: true, contenu: out };
  }

  /* ---------- Écran : adapter le CV et la lettre à une offre ---------- */
  /* ---------- Assistant IA (le « cerveau » Ferval sur Cloudflare) ---------- */
  var IA_URL = "https://ferval-ia.ferval-contact.workers.dev";   // adresse du cerveau, à remplir après sa mise en ligne
  var CLE_IA = "suivi-candidatures-valerie-ia";
  var IA_ACCORD = lireLS(CLE_IA) === "oui";
  var iaEnCours = false, IA_AUTO = null;
  function iaDemander(tache, donnees) { return iaAppel(tache, donnees).then(function (j) { return j.texte; }); }
  function iaAppel(tache, donnees) {
    if (!IA_URL) return Promise.reject(new Error("L'assistant IA n'est pas encore activé dans cette version de Ferval."));
    if (!navigator.onLine) return Promise.reject(new Error("Pas de connexion internet. L'assistant IA a besoin d'internet."));
    var ctrl = window.AbortController ? new AbortController() : null, minuteur = ctrl ? setTimeout(function () { ctrl.abort(); }, tache === "lire_annonce" ? 50000 : 90000) : null;
    return fetch(IA_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tache: tache, langue: LANGUE, donnees: donnees }), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.texte) throw new Error(j.erreur || "L'assistant IA est indisponible pour le moment."); return j; }); },
        function (e) { throw new Error(e && e.name === "AbortError" ? "L'assistant IA met trop de temps à répondre. Réessayez." : "Impossible de joindre l'assistant IA. Vérifiez votre connexion."); })
      .then(function (t) { if (minuteur) clearTimeout(minuteur); return t; }, function (e) { if (minuteur) clearTimeout(minuteur); throw e; });
  }
  function iaTexteEnBlocs(texte) {
    var blocs = [], ul = null;
    (texte || "").replace(/\*\*/g, "").split(/\r?\n/).forEach(function (l) {
      l = l.trim(); if (!l) { ul = null; return; }
      var m;
      if ((m = l.match(/^#{1,4}\s*(.+)$/))) { ul = null; blocs.push(h("h3", { text: m[1].replace(/:$/, "") })); }
      else if ((m = l.match(/^(?:[-*•]|\d+[.)])\s+(.+)$/))) { if (!ul) { ul = h("ul"); blocs.push(ul); } ul.appendChild(h("li", { text: m[1] })); }
      else { ul = null; blocs.push(h("p", { text: l })); }
    });
    return blocs;
  }
  function ecranAnalyseIA(id) {
    var c = trouver(id); if (!c) return ecranIntrouvable();
    var out = [], titre = "Analyse IA : " + (c.entreprise || c.poste || "offre");
    var ta = h("textarea", { id: "ia-offre", rows: 8, "aria-describedby": "ia-offre-aide" }); ta.value = c.offre || "";
    ta.addEventListener("change", function () { c.offre = ta.value; enregistrer(); });
    var lien = h("input", { type: "url", id: "ia-lien", inputmode: "url", autocomplete: "off", "aria-describedby": "ia-lien-aide", placeholder: "https://…" }); lien.value = c.url || "";
    lien.addEventListener("change", function () { c.url = lien.value.trim(); enregistrer(); });
    function recuperer() {
      var u = lien.value.trim();
      if (!/^https?:\/\/\S+\.\S+/i.test(u)) { annoncer("Collez d'abord le lien complet de l'annonce, qui commence par https://"); lien.focus(); return Promise.reject(null); }
      c.url = u; enregistrer();
      annoncer("Lecture de l'annonce sur le site. Patientez quelques secondes.");
      return iaAppel("lire_annonce", { url: u }).then(function (j) {
        c.offre = j.texte; ta.value = j.texte;
        if (j.poste && !c.poste) c.poste = j.poste;
        if (j.entreprise && !c.entreprise) c.entreprise = j.entreprise;
        if (j.lieu && !c.lieu) c.lieu = j.lieu;
        journal(c, "Texte de l'annonce récupéré depuis son lien"); enregistrer();
        return j;
      });
    }
    var boutonLien = h("button", { type: "button", class: "full", style: "margin-top:8px", text: "Récupérer l'annonce depuis le lien", onclick: function () {
      if (iaEnCours) return;
      if (ta.value.trim().length >= 80 && !window.confirm("Remplacer le texte de l'annonce déjà collé par celui du site ?")) return;
      iaEnCours = true; boutonLien.textContent = "Lecture en cours…";
      recuperer().then(function () { iaEnCours = false; boutonLien.textContent = "Récupérer l'annonce depuis le lien"; ta.focus(); annoncer("Annonce récupérée. Son texte est dans le champ « Texte de l'annonce ». Vous pouvez maintenant lancer l'analyse."); },
        function (e) { iaEnCours = false; boutonLien.textContent = "Récupérer l'annonce depuis le lien"; if (e) annoncer(e.message); });
    } });
    var avecCV = h("input", { type: "checkbox", id: "ia-cv" }); avecCV.checked = !cvVide(); avecCV.disabled = cvVide();
    var bouton = h("button", { type: "button", class: "primary full", style: "margin-top:12px", text: iaEnCours ? "Analyse en cours…" : c.analyseIA ? "Refaire l'analyse" : "Analyser l'offre", onclick: function () {
      if (iaEnCours) return;
      c.offre = ta.value.trim(); enregistrer();
      var parLien = c.offre.length < 80 && /^https?:\/\/\S+\.\S+/i.test(lien.value.trim());
      if (c.offre.length < 80 && !parLien) { annoncer("Collez le lien de l'annonce, ou son texte complet."); lien.focus(); return; }
      if (!IA_ACCORD) {
        if (!window.confirm(avecCV.checked ? "Pour l'analyse, le texte de l'annonce et votre CV vitrine sont envoyés à l'assistant IA de Ferval, hébergé par Cloudflare. Ils ne sont pas conservés et ne servent pas à entraîner l'IA. Vos candidatures restent sur votre téléphone.\n\nAccepter ?" : "Pour l'analyse, le texte de l'annonce est envoyé à l'assistant IA de Ferval, hébergé par Cloudflare. Il n'est pas conservé et ne sert pas à entraîner l'IA. Vos candidatures restent sur votre téléphone.\n\nAccepter ?")) return;
        IA_ACCORD = true; ecrireLS(CLE_IA, "oui");
      }
      iaEnCours = true; bouton.textContent = "Analyse en cours…"; bouton.setAttribute("aria-disabled", "true");
      var etape = parLien ? recuperer().then(function () { annoncer("Annonce récupérée. Analyse en cours."); }) : Promise.resolve(annoncer("Analyse en cours. Cela peut prendre jusqu'à une minute."));
      etape.then(function () { return iaDemander("analyse_offre", { offre: c.offre, cv: avecCV.checked ? cvEnTexte() : "", poste: c.poste, entreprise: c.entreprise }); }).then(function (texte) {
        iaEnCours = false; c.analyseIA = { date: iso(aujourdHui()), texte: texte, avecCV: avecCV.checked };
        journal(c, "Offre analysée par l'IA"); enregistrer();
        if (routeCourante === "analyse-" + c.id) { cvFocus = "ia-h-resultat"; rendre(); }
        annoncer("Analyse terminée. Le résultat est affiché sous le bouton.");
      }, function (e) {
        iaEnCours = false; if (routeCourante === "analyse-" + c.id) rendre();
        if (e) annoncer(e.message);
      });
    } });
    out.push(h("section", { class: "carte", "aria-labelledby": "ia-h-offre" }, [h("h2", { id: "ia-h-offre", text: "L'annonce" }),
      h("div", { class: "field" }, [h("label", { for: "ia-lien", text: "Lien de l'annonce" }), lien, h("p", { id: "ia-lien-aide", class: "muted petit", style: "margin:4px 0 0", text: "Collez le lien : Ferval va lire l'annonce sur le site. Avec LinkedIn et Indeed, collez plutôt le texte." }), boutonLien]),
      h("div", { class: "field", style: "margin-top:12px" }, [h("label", { for: "ia-offre", text: "Texte de l'annonce" }), ta, h("p", { id: "ia-offre-aide", class: "muted petit", style: "margin:4px 0 0", text: "Rempli automatiquement depuis le lien, ou collez ici le texte de l'annonce." })]),
      h("label", { class: "check", for: "ia-cv", style: "margin-top:12px" }, [avecCV, h("span", { text: cvVide() ? "Comparer avec mon CV vitrine (créez d'abord votre CV vitrine)" : "Comparer avec mon CV vitrine" })]),
      bouton,
      h("p", { class: "muted petit", style: "margin:8px 0 0", text: "L'analyse est faite par une IA : elle peut se tromper. Vérifiez toujours les informations importantes sur l'annonce." })]));
    if (c.analyseIA) {
      out.push(h("section", { class: "carte ia-resultat", "aria-labelledby": "ia-h-resultat" }, [h("h2", { id: "ia-h-resultat", tabindex: "-1", text: "Résultat de l'analyse" }),
        h("p", { class: "muted petit", style: "margin:0 0 8px", text: "Analyse du " + lisible(c.analyseIA.date) + (c.analyseIA.avecCV ? ", comparée avec votre CV vitrine." : ", sans votre CV.") })]
        .concat([h("div", { translate: "no", lang: LANGUE }, iaTexteEnBlocs(c.analyseIA.texte))])
        .concat([h("div", { class: "boutons", style: "margin-top:12px" }, [
          h("button", { type: "button", text: "Copier l'analyse", onclick: function () { copierTexte(c.analyseIA.texte, "Analyse copiée."); } }),
          h("a", { class: "bouton", href: "#adapter-" + c.id, text: "Adapter mon CV à cette offre" })])])));
    }
    if (IA_AUTO === c.id) { IA_AUTO = null; setTimeout(function () { if (document.body.contains(bouton)) bouton.click(); }, 500); }
    return { titre: titre, retour: true, onglet: "candidatures", contenu: out };
  }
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
        h("button", { type: "button", class: "primary", text: "Télécharger le CV en PDF", onclick: function () { pdfCV(ad, nomCV.replace(/\.docx$/, ".pdf")).then(function () { journal(c, "CV adapté téléchargé (PDF)"); enregistrer(); annoncer("CV PDF téléchargé dans le dossier Téléchargements."); }).catch(function (e) { annoncer(e.message); }); } })]),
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
        h("button", { type: "button", class: "primary", text: "Télécharger la lettre en PDF", onclick: function () { ad.lettre = lt.value; sauver(); pdfLettre(ad.lettre, c, "Lettre_" + slug(CV.nom) + "_" + slug(c.entreprise) + ".pdf").then(function () { journal(c, "Lettre de motivation téléchargée (PDF)"); enregistrer(); annoncer("Lettre PDF téléchargée dans le dossier Téléchargements."); }).catch(function (e) { annoncer(e.message); }); } }),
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
  var RECH = { q: "", l: "", c: "", tele: false };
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
        if (!u) { var mu = (x + " " + t).match(/https?:\/\/\S+/); if (mu) u = mu[0]; }
        var sansLien = function (v) { return (v || "").replace(/(lien inclus|lien)\s*:?\s*https?:\/\/\S+/gi, "").replace(/https?:\/\/\S+/g, "").replace(/^["'«\s]+|["'»\s]+$/g, "").trim(); };
        t = sansLien(t); x = sansLien(x);
        u = nettoyerLien(u);
        PARTAGE = { titre: t, texte: x, lien: u };
        // Nouvelle annonce partagée : elle remplace le brouillon précédent
        BROUILLON = { ent: devinerEntreprise(t, x.length > 150 ? x : ""), poste: devinerPoste(t, x.length > 150 ? x : ""), lien: u, texte: x.length > 150 ? x : "" };
        sauverBrouillon();
        history.replaceState(null, "", location.pathname + "#offres-ajout");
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
    if (/https?:|lien inclus|^\d+\s+offres?\b|^offre n°/i.test(t)) t = "";
    if (t && t.length <= 90) return t;
    var l = (texte || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x && !/^offre n°|https?:|lien inclus/i.test(x); })[0] || "";
    return l.length <= 90 ? l : "";
  }
  function devinerEntreprise(titre, texte) {
    var p = (titre || "").split(/\s[-–|]\s/); if (p.length >= 3) return p[1].trim();
    var m = (texte || "").match(/(?:^|\n)\s*(?:entreprise|soci[ée]t[ée]|employeur)\s*:\s*([^\n]{2,60})/i) || (texte || "").match(/\b([A-Z][\wÀ-ÿ&'.-]+(?:\s[A-Z][\wÀ-ÿ&'.-]+){0,3})\s+recrute\b/);
    return m ? m[1].trim() : "";
  }

  function ecranOffres(mode) {
    var out = [], rechSec = [];
    var sauverRech = function () { ecrireLS(CLE_RECH, JSON.stringify(RECH)); };
    var liens = h("ul", { class: "liste-sites", id: "liste-sites", "aria-live": "off" });
    var majLiens = function () {
      liens.innerHTML = "";
      SITES.forEach(function (s) {
        liens.appendChild(h("li", null, [h("a", { class: "site", href: s[2]((RECH.q + (RECH.tele ? " télétravail" : "")).trim(), RECH.l, RECH.c), target: "_blank", rel: "noopener", "aria-label": "Chercher sur " + s[0] + " (s'ouvre dans le navigateur)" }, [h("strong", { text: s[0] }), h("span", { class: "muted petit", text: s[1] })])]));
      });
    };
    var iq = h("input", { id: "of-q", type: "search", value: RECH.q, autocomplete: "off", placeholder: "Poste, mot-clé…", "aria-label": "Poste ou mot-clé" });
    var il = h("input", { id: "of-l", type: "text", value: RECH.l, autocomplete: "address-level2", placeholder: "Ville, région", "aria-label": "Ville ou région" });
    var ic = h("select", { id: "of-c", "aria-label": "Type de contrat", class: "pastille-select" }, CONTRATS.map(function (c) { var o = h("option", { value: c, text: c || "Contrat" }); if (c === RECH.c) o.selected = true; return o; }));
    var tele = h("button", { type: "button", class: "pastille", "aria-pressed": RECH.tele ? "true" : "false", text: "Télétravail", onclick: function () { RECH.tele = !RECH.tele; tele.setAttribute("aria-pressed", RECH.tele ? "true" : "false"); majLiens(); sauverRech(); annoncer(RECH.tele ? "Télétravail ajouté à la recherche." : "Télétravail retiré."); } });
    [iq, il].forEach(function (el) { el.addEventListener("input", function () { RECH.q = iq.value.trim(); RECH.l = il.value.trim(); majLiens(); sauverRech(); }); });
    ic.addEventListener("change", function () { RECH.c = ic.value; majLiens(); sauverRech(); });
    majLiens();
    rechSec.push(h("div", { class: "recherche" }, [ico("loupe"), iq]),
      h("div", { class: "pastilles" }, [ic, tele, h("span", { class: "pastille pastille-champ" }, [il])]),
      h("section", { "aria-labelledby": "of-h-sites" }, [h("h2", { id: "of-h-sites", class: "petit-titre", text: "Chercher sur" }), liens]),
      h("a", { class: "bouton primary full gros", href: "#offres-ajout" }, [ico("plus"), h("span", { text: "Ajouter une annonce trouvée" })]));
    var enreg = liste.filter(function (c) { return c.statut === "À chercher" || c.statut === "Prête à envoyer"; }).sort(function (x, y) { return (y.preparee || "").localeCompare(x.preparee || ""); });
    rechSec.push(h("section", { "aria-labelledby": "of-h-mes" }, [h("h2", { id: "of-h-mes", class: "petit-titre", text: "Mes offres enregistrées (" + enreg.length + ")" }),
      enreg.length ? h("ul", { class: "liste-cand2" }, enreg.map(function (c) {
        var signet = h("button", { type: "button", class: "signet", "aria-pressed": c.priorite === "Haute" ? "true" : "false", "aria-label": "Prioritaire : " + c.entreprise + ", " + c.poste, onclick: function () { c.priorite = c.priorite === "Haute" ? "Normale" : "Haute"; enregistrer(); signet.setAttribute("aria-pressed", c.priorite === "Haute" ? "true" : "false"); annoncer(c.priorite === "Haute" ? "Marquée prioritaire." : "Priorité retirée."); } }, [ico("signet")]);
        return h("li", { class: "offre2" }, [h("a", { class: "cand2", href: "#fiche-" + c.id }, [illu("immeuble", "c-ico"), h("span", { class: "c-corps" }, [h("strong", { class: "c-poste", text: c.poste || "Poste à préciser" }), h("span", { class: "c-ent", text: [c.entreprise, c.lieu, c.contrat].filter(Boolean).join(" • ") }), c.salaire ? h("span", { class: "c-bas" }, [h("span", { class: "puce-salaire", text: c.salaire })]) : null])]), signet]);
      })) : h("p", { class: "vide", text: "Les annonces que vous ajoutez apparaîtront ici." })]));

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
        if (/^https?:\/\/\S+$/.test(t)) { fu.value = nettoyerLien(t); memo(); if (IA_URL) { lireLien(true); return; } annoncer("Lien collé. Copiez maintenant le texte de l'annonce, puis touchez de nouveau « Coller l'annonce »."); return; }
        ft.value = ft.value.trim() ? ft.value.trim() + "\n\n" + t : t; completer(); annoncer("Annonce collée (" + t.length + " caractères). Vérifiez l'entreprise et le poste."); fe.value ? fp.focus() : fe.focus();
      }, function () { ft.focus(); annoncer("L'application n'a pas pu lire le presse-papiers. Appuyez longuement dans le champ « Texte de l'annonce », puis choisissez « Coller »."); });
    };
    var ftype = h("select", { id: "of-type" }, TYPES.map(function (t) { return h("option", { value: t, text: t }); }));
    ft.addEventListener("change", completer);
    var lieuLu = "", lectureEnCours = false;
    var bLire = h("button", { type: "button", class: "full", style: "margin-top:8px", text: "Lire l'annonce depuis le lien", onclick: function () { lireLien(false); } });
    var etatLire = h("p", { class: "petit", role: "status", style: "margin:6px 0 0" });
    var dire = function (t) { etatLire.textContent = t; annoncer(t); };
    var lireLien = function (auto) {
      var u = fu.value.trim();
      if (lectureEnCours) { dire("Lecture déjà en cours. Patientez quelques secondes."); return; }
      if (!/^https?:\/\/\S+\.\S+/i.test(u)) { dire("Collez d'abord le lien complet de l'annonce, qui commence par https://"); fu.focus(); return; }
      if (!auto && ft.value.trim().length >= 80 && !window.confirm("Remplacer le texte de l'annonce déjà collé par celui du site ?")) return;
      lectureEnCours = true; bLire.textContent = "Lecture en cours…"; bLire.setAttribute("aria-disabled", "true");
      dire("Lecture de l'annonce sur le site. Patientez quelques secondes.");
      iaAppel("lire_annonce", { url: u }).then(function (j) {
        lectureEnCours = false; bLire.textContent = "Lire l'annonce depuis le lien"; bLire.removeAttribute("aria-disabled");
        ft.value = j.texte;
        if (j.entreprise && (auto || PARTAGE || !fe.value.trim())) fe.value = j.entreprise;
        if (j.poste && (auto || PARTAGE || !fp.value.trim())) fp.value = j.poste;
        if (j.lieu) lieuLu = j.lieu;
        completer();
        dire("Annonce lue : " + [fp.value, fe.value].filter(Boolean).join(", chez ") + ". Vérifiez, puis touchez « Ajouter et analyser avec l'IA ».");
      }, function (e) {
        lectureEnCours = false; bLire.textContent = "Lire l'annonce depuis le lien"; bLire.removeAttribute("aria-disabled");
        dire(e.message + (auto && ft.value.trim().length >= 80 ? " Le texte déjà présent a été gardé." : ""));
      });
    };
    if (PARTAGE && !PARTAGE.lu && PARTAGE.lien && IA_URL) {
      PARTAGE.lu = true; fu.value = PARTAGE.lien;
      setTimeout(function () { lireLien(true); }, 600);
    }
    var ajouter = function (adapterEnsuite, analyserEnsuite) {
      if (!fe.value.trim()) { annoncer("Indiquez le nom de l'entreprise."); fe.focus(); return; }
      if (!fp.value.trim()) { annoncer("Indiquez l'intitulé du poste."); fp.focus(); return; }
      var c = vierge(); c.entreprise = fe.value.trim(); c.poste = fp.value.trim(); c.url = fu.value.trim(); c.offre = ft.value.trim(); c.type = ftype.value;
      c.canal = siteDe(c.url); c.lieu = lieuLu || RECH.l || ""; c.contrat = RECH.c || ""; c.preparee = iso(aujourdHui());
      journal(c, "Annonce ajoutée" + (c.canal ? " depuis " + c.canal : ""));
      liste.push(c); enregistrer(); PARTAGE = null; BROUILLON = { ent: "", poste: "", lien: "", texte: "" }; sauverBrouillon();
      if (adapterEnsuite && c.offre.length < 80) { liste.pop(); enregistrer(); BROUILLON = { ent: c.entreprise, poste: c.poste, lien: c.url, texte: c.offre }; sauverBrouillon(); annoncer("Il manque le texte de l'annonce : copiez-le sur le site, puis touchez « Coller l'annonce »."); ft.focus(); return; }
      if (analyserEnsuite) { IA_AUTO = c.id; location.hash = "#analyse-" + c.id; return; }
      location.hash = adapterEnsuite ? "#adapter-" + c.id : "#fiche-" + c.id;
      setTimeout(function () { annoncer("Candidature " + c.entreprise + " ajoutée." + (adapterEnsuite && c.offre.length < 80 ? " Collez le texte de l'annonce pour adapter votre CV." : "")); }, 150);
    };
    out.push(h("section", { class: "carte", "aria-labelledby": "of-h-ajout" }, [h("h2", { id: "of-h-ajout", tabindex: "-1", text: PARTAGE ? "Annonce reçue : vérifiez et ajoutez-la" : "Copier-coller l'annonce" }),
      h("ol", { class: "etapes-ajout" }, [h("li", { text: "Sur le site, copiez le lien de l'annonce (ou partagez-la vers Ferval)." }), h("li", { text: "Revenez ici et touchez « Coller l'annonce » : Ferval lit l'annonce tout seul." }), h("li", { text: "Vérifiez l'entreprise et le poste, puis « Ajouter et analyser avec l'IA »." })]),
      h("button", { type: "button", class: "primary full", style: "margin:4px 0 12px", text: "Coller l'annonce", onclick: coller }),
      h("div", { class: "champs deux" }, [
        h("div", { class: "field" }, [h("label", { for: "of-ent", text: "Entreprise" }), fe]),
        h("div", { class: "field" }, [h("label", { for: "of-poste", text: "Intitulé du poste" }), fp]),
        h("div", { class: "field full" }, [h("label", { for: "of-lien", text: "Lien de l'annonce" }), fu, bLire, etatLire]),
        h("div", { class: "field" }, [h("label", { for: "of-type", text: "Catégorie" }), ftype]),
        h("div", { class: "field full" }, [h("label", { for: "of-texte", text: "Texte de l'annonce" }), ft, h("p", { id: "of-texte-aide", class: "muted petit", style: "margin:4px 0 0", text: "Rempli automatiquement depuis le lien. Avec LinkedIn et Indeed, copiez le texte de l'annonce et touchez « Coller l'annonce »." })])]),
      h("div", { class: "boutons", style: "margin-top:12px" }, [
        h("button", { type: "button", class: "primary", text: "Ajouter et analyser avec l'IA", onclick: function () {
          if (ft.value.trim().length < 80 && !/^https?:\/\/\S+\.\S+/i.test(fu.value.trim())) { annoncer("Il manque l'annonce : collez son lien ou son texte."); fu.focus(); return; }
          ajouter(false, true); } }),
        h("button", { type: "button", text: "Ajouter et adapter mon CV", onclick: function () { ajouter(true); } }),
        h("button", { type: "button", text: "Ajouter seulement", onclick: function () { ajouter(false); } }),
        (BROUILLON.ent || BROUILLON.poste || BROUILLON.lien || BROUILLON.texte) ? h("button", { type: "button", text: "Tout effacer", onclick: function () { BROUILLON = { ent: "", poste: "", lien: "", texte: "" }; sauverBrouillon(); PARTAGE = null; rendre(); annoncer("Formulaire effacé."); } }) : null])]));
    if (PARTAGE) cvFocus = "of-h-ajout";
    if (mode === "ajout") return { titre: "Ajouter une annonce", onglet: "offres", retour: true, contenu: out };
    return { titre: "Rechercher des offres", onglet: "offres", contenu: rechSec };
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
          location.hash = "#accueil"; rendre(true); annoncer("Bienvenue" + (PROFIL.prenom ? " " + joliPrenom() : "") + " ! Commencez par chercher des offres ou par créer votre CV vitrine."); } })]),
      carte("Vous avez déjà des données ?", [h("div", { class: "field" }, [h("label", { for: "b-import", text: "Restaurer une sauvegarde (.json)" }), imp])]),
      h("p", { class: "muted petit", style: "text-align:center;margin:8px 0" }, [h("a", { href: "#confidentialite", text: "Confidentialité et mentions légales" })])] };
  }

  var EDITEUR = { nom: "Ferval", contact: "ferval.contact@gmail.com" };
  var APP_VERSION = "1.3";
  function lienAvis() {
    var ua = navigator.userAgent || "", mod = ((ua.match(/Android [\d.]+; ([^;)]+)/) || [])[1] || "").replace(/\s*Build\/.*$/, "");
    var tel = /Android/.test(ua) ? "Android" + (mod && mod !== "K" ? " (" + mod + ")" : "") : /iPhone|iPad/.test(ua) ? "iPhone / iPad" : "ordinateur";
    var corps = "Bonjour,\n\nCe que j'aime dans " + APP_NOM + " :\n\n\nCe qui ne marche pas ou me gêne :\n\n\nMon idée pour l'améliorer :\n\n\n---\nVersion de l'application : " + APP_VERSION + "\nAppareil : " + tel + "\n(Ces deux lignes nous aident à comprendre un éventuel problème.)";
    return "mailto:" + EDITEUR.contact + "?subject=" + encodeURIComponent("Mon avis sur " + APP_NOM) + "&body=" + encodeURIComponent(corps);
  }
  var CGU_TEXTE = [["Objet", ["Ces conditions encadrent l'utilisation de l'application Ferval, éditée par Ferval (contact : ferval.contact@gmail.com). En créant un compte, vous les acceptez."]], ["Le service", ["Ferval vous aide à chercher des offres d'emploi, suivre vos candidatures, préparer votre CV, vos lettres de motivation et vos entretiens. L'application est gratuite.", "Ferval est un projet indépendant. Il n'est lié ni à France Travail, ni aux sites d'emploi, ni aux employeurs. Ferval ne garantit pas l'obtention d'un entretien ou d'un emploi."]], ["Votre compte", ["Votre compte est créé et enregistré uniquement sur votre appareil. Vous êtes responsable de votre mot de passe et de vos sauvegardes.", "Si vous perdez votre appareil, si vous effacez les données du navigateur, ou si vous oubliez à la fois votre mot de passe et votre réponse de secours, Ferval ne peut pas récupérer vos données. Faites des sauvegardes régulières depuis les Réglages."]], ["L'assistant IA", ["Les analyses et les textes proposés par l'assistant IA sont produits automatiquement et peuvent contenir des erreurs. Relisez-les et vérifiez-les toujours avant d'envoyer une candidature. Vous restez responsable des documents que vous envoyez.", "L'assistant est réservé à votre recherche d'emploi. Il est interdit de l'utiliser de façon automatisée ou abusive. Son utilisation peut être limitée chaque jour, suspendue ou modifiée."]], ["Vos engagements", ["Vous vous engagez à indiquer des informations exactes dans vos CV et vos candidatures, à ne pas utiliser Ferval pour une activité illégale, frauduleuse ou nuisible à autrui, et à respecter les conditions des sites d'emploi que vous consultez."]], ["Sites et services extérieurs", ["Ferval contient des liens vers des sites extérieurs (sites d'emploi, Google, Claude…) et peut lire des annonces publiées par d'autres. Ferval n'est pas responsable de leur contenu ni de l'exactitude des annonces.", "Méfiez-vous des annonces qui vous demandent de l'argent ou vos coordonnées bancaires : un vrai employeur ne le fait jamais."]], ["Propriété", ["L'application, son nom, son logo et ses contenus (textes, questions d'entretien, conseils) appartiennent à l'éditeur. Vos données et vos documents restent à vous."]], ["Disponibilité et responsabilité", ["Ferval est fourni tel quel. L'éditeur fait de son mieux pour que l'application fonctionne bien, mais ne peut garantir l'absence d'erreurs ni une disponibilité permanente. Le service peut être interrompu pour maintenance ou mise à jour."]], ["Données personnelles", ["Le traitement de vos données est décrit dans la politique de confidentialité."]], ["Modifications", ["Ces conditions peuvent évoluer. La date de dernière mise à jour figure en haut de cette page. Si vous continuez à utiliser Ferval après une modification, vous acceptez la nouvelle version."]], ["Droit applicable et contact", ["Ces conditions sont soumises au droit français. En cas de difficulté, écrivez-nous d'abord à ferval.contact@gmail.com pour trouver une solution à l'amiable."]]];
  function ecranConditions() {
    var cartes = CGU_TEXTE.map(function (s) {
      if (s[0] === "Données personnelles") return carte(s[0], [h("p", { style: "margin:0" }, ["Le traitement de vos données est décrit dans la ", h("a", { href: "#confidentialite", text: "politique de confidentialité" }), "."])]);
      return carte(s[0], s[1].map(function (t) { return h("p", { style: "margin:0 0 10px", text: t }); }));
    });
    return { titre: "Conditions d'utilisation", retour: true, onglet: "profil", contenu: [h("p", { class: "muted petit", style: "margin:0 0 8px", text: "Dernière mise à jour : 30 novembre 2026" })].concat(cartes) };
  }
  function ecranConfidentialite() {
    var p = function (t) { return h("p", { style: "margin:0 0 10px", text: t }); };
    return { titre: "Confidentialité", retour: true, onglet: "profil", contenu: [
      carte("Vos données restent chez vous", [p("Toutes vos informations (candidatures, CV, lettres, notes, simulations d'entretien) sont enregistrées uniquement sur votre appareil. Elles ne sont pas stockées sur un serveur de l'application : nous ne pouvons ni les lire, ni les vendre, ni les partager. Seule exception : l'assistant IA, décrit plus bas, et seulement quand vous l'utilisez."), p("L'application ne contient ni publicité, ni outil de mesure d'audience, ni traceur."), p("Si vous désinstallez l'application ou effacez les données du navigateur, vos informations sont supprimées. Pensez à faire des sauvegardes depuis les Réglages.")]),
      carte("Services extérieurs", [p("Les boutons de recherche d'offres ouvrent des sites extérieurs (France Travail, Indeed, HelloWork, APEC, Welcome to the Jungle, LinkedIn, Google). Leur utilisation est soumise à leurs propres conditions et politiques de confidentialité."), p("Le bouton « Ouvrir Claude » ouvre le service d'Anthropic : seul le texte que vous choisissez d'y coller lui est transmis."), p("La connexion à Gmail est une option avancée, désactivée par défaut. Si vous l'activez, la lecture de vos e-mails se fait directement entre votre appareil et Google, en lecture seule."), p("Assistant IA (optionnel) : quand vous touchez un bouton de l'assistant IA (par exemple « Analyser l'offre »), seul le nécessaire (l'annonce ou son lien et, si vous le choisissez, votre CV vitrine) est envoyé à l'assistant IA de Ferval, hébergé par Cloudflare, puis traité par un modèle d'IA. Ces textes servent uniquement à produire la réponse : ils ne sont pas conservés par Ferval et ne servent pas à entraîner l'IA. Vous donnez votre accord avant la première utilisation."), p("Synchronisation Google Drive (optionnelle) : si vous l'activez, une copie de vos données Ferval (candidatures, CV, réglages) est enregistrée dans un dossier caché de votre propre Google Drive, réservé à Ferval. Ferval ne voit aucun de vos autres fichiers, et l'éditeur de Ferval n'a pas accès à cette copie. Vous pouvez arrêter la synchronisation à tout moment dans les Réglages, et supprimer la copie depuis les paramètres de votre Google Drive (Gérer les applications).")]),
      carte("Vos droits", [p("Vous pouvez à tout moment exporter vos données (Réglages, Sauvegarder) ou les supprimer définitivement (Profil, Supprimer mon compte)."), h("p", { class: "editeur" }, [h("span", { text: "Éditeur : " + EDITEUR.nom }), h("br"), h("span", { class: "ligne-contact" }, ["Contact : ", h("a", { href: "mailto:" + EDITEUR.contact, text: EDITEUR.contact })])]), p("Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).")])] };
  }

  /* ================= Connexion par code secret ou empreinte ================= */
  var CLE_VERROU = "suivi-candidatures-valerie-verrou";
  var VERR = { actif: false, mail: "", sel: "", hash: "", question: "", selR: "", hashR: "", bio: "", delai: 30, connecte: false, derniere: 0 };
  try { var v0 = JSON.parse(lireLS(CLE_VERROU) || "null"); if (v0) Object.keys(VERR).forEach(function (k) { if (v0[k] != null) VERR[k] = v0[k]; }); } catch (e) {}
  function verrSauver() { ecrireLS(CLE_VERROU, JSON.stringify(VERR)); }
  var VERROUILLE = !!VERR.actif && !(VERR.connecte && (VERR.delai === -1 || (VERR.delai > 0 && Date.now() - (VERR.derniere || 0) < VERR.delai * 60000))), essais = 0, bloqueJusqua = 0, cacheDepuis = 0, verrMode = "code";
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

  document.addEventListener("visibilitychange", function () {
    if (!VERR.actif || VERROUILLE) return;
    if (document.hidden) { VERR.derniere = Date.now(); verrSauver(); }
    else if (VERR.delai >= 0 && VERR.derniere && Date.now() - VERR.derniere >= VERR.delai * 60000) { VERROUILLE = true; rendre(true); }
  });

  function carteSecurite() {
    var enfants = [];
    var msg = h("p", { class: "msg-erreur", role: "status" });
    var dl = h("select", { id: "s-delai" }, [[-1, "Rester connectée (jusqu'à la déconnexion)"], [0, "Dès que je quitte l'application"], [5, "Après 5 minutes"], [30, "Après 30 minutes"], [240, "Après 4 heures"]].map(function (x) { var o = h("option", { value: x[0], text: x[1] }); if (+VERR.delai === x[0]) o.selected = true; return o; }));
    dl.addEventListener("change", function () { VERR.delai = +dl.value; verrSauver(); annoncer("Réglage enregistré."); });
    var avecMdp = function (f) { var cA = $("s-ca"); if (!cA.value) { msg.textContent = "Saisissez d'abord votre mot de passe actuel."; annoncer(msg.textContent); cA.focus(); return; } verifierCode(cA.value).then(function (ok) { if (!ok) { msg.textContent = "Mot de passe actuel incorrect."; annoncer(msg.textContent); cA.focus(); return; } f(); }); };
    var bioBtn = h("button", { type: "button", class: "full", hidden: true, text: VERR.bio ? "Désactiver l'empreinte" : "Activer la connexion par empreinte", onclick: function () {
      if (VERR.bio) { VERR.bio = ""; verrSauver(); cvFocus = "sec-h"; rendre(); annoncer("Empreinte désactivée."); return; }
      bioEnregistrer().then(function () { cvFocus = "sec-h"; rendre(); annoncer("Empreinte activée. Vous pourrez l'utiliser sur l'écran de connexion."); }).catch(function () { annoncer("L'empreinte n'a pas pu être activée sur ce téléphone."); });
    } });
    bioDispo().then(function (ok) { if (ok || VERR.bio) bioBtn.hidden = false; });
    enfants.push(h("dl", { class: "infos", style: "margin-bottom:14px" }, [h("dt", { text: "Compte" }), h("dd", { text: VERR.mail || "Code de connexion" }), h("dt", { text: "Empreinte" }), h("dd", { text: VERR.bio ? "Activée" : "Non activée" })]),
      h("div", { class: "field" }, [h("label", { for: "s-delai", text: "Redemander le mot de passe" }), dl]),
      h("div", { class: "boutons", style: "margin:12px 0" }, [bioBtn]),
      h("h3", { text: "Changer le mot de passe" }),
      h("div", { class: "champs deux" }, [champMdp("s-ca", "Mot de passe actuel", "current-password"), champMdp("s-cn", "Nouveau mot de passe (8 caractères minimum)", "new-password")]), msg,
      h("button", { type: "button", class: "primary full", style: "margin-top:12px", text: "Changer le mot de passe", onclick: function () { var cN = $("s-cn"); if (!mdpValide(cN.value)) { msg.textContent = "Le nouveau mot de passe doit contenir au moins 8 caractères."; annoncer(msg.textContent); cN.focus(); return; } avecMdp(function () { definirCode(cN.value).then(function () { verrSauver(); $("s-ca").value = cN.value = ""; msg.textContent = "Mot de passe changé."; annoncer("Mot de passe changé."); }); }); } }),
      h("p", { class: "muted petit", style: "margin:12px 0 0", text: "Votre mot de passe est enregistré sous forme chiffrée sur ce téléphone et n'est envoyé nulle part. Pensez aussi à verrouiller votre téléphone." }));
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
  function ecranProfilInfos() {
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
    return { titre: "Mes informations", onglet: "profil", retour: true, contenu: out };
  }

  /* ================= Nouveau design : illustrations ================= */
  var ILL = {
    bureau: '<svg viewBox="0 0 240 150" aria-hidden="true"><ellipse cx="120" cy="140" rx="110" ry="8" fill="#c7d0f7"/><path d="M0 120 Q60 100 120 118 T240 112 V150 H0z" fill="#8ea0f0" opacity=".45"/><rect x="40" y="114" width="170" height="8" rx="3" fill="#d9b48a"/><rect x="86" y="58" width="78" height="50" rx="5" fill="#1d2440"/><rect x="91" y="63" width="68" height="40" rx="3" fill="#2f3b6b"/><path d="M76 108h98l8 8H68z" fill="#3a4266"/><rect x="58" y="96" width="18" height="18" rx="4" fill="#f6f1e9"/><path d="M76 101h5a4 4 0 0 1 0 8h-5" fill="none" stroke="#f6f1e9" stroke-width="3"/><rect x="180" y="98" width="16" height="16" rx="3" fill="#e9e4dc"/><path d="M188 98c-14-10-12-30-2-40 2 14 10 22 2 40zM188 98c10-12 24-12 30-6-12 0-20 4-30 6zM188 98c-6-14-20-18-28-12 10 2 18 6 28 12z" fill="#3f9d5a"/></svg>',
    cible: '<svg viewBox="0 0 200 140" aria-hidden="true"><ellipse cx="96" cy="130" rx="70" ry="7" fill="#c7d0f7"/><path d="M38 96c-10-20 6-40 22-34-8 10-6 22-22 34zM150 100c18-14 14-36-2-38 4 12 0 24 2 38z" fill="#b9c6fb"/><circle cx="96" cy="72" r="50" fill="#fff" stroke="#2440b8" stroke-width="8"/><circle cx="96" cy="72" r="34" fill="#2440b8"/><circle cx="96" cy="72" r="22" fill="#fff"/><circle cx="96" cy="72" r="10" fill="#2440b8"/><path d="M98 70 L158 20" stroke="#172a86" stroke-width="5" stroke-linecap="round"/><path d="M150 14l16-6-4 18z" fill="#2440b8"/><path d="M158 20l10 4M154 24l8 8" stroke="#2440b8" stroke-width="4" stroke-linecap="round"/></svg>',
    compte: '<svg viewBox="0 0 200 140" aria-hidden="true"><circle cx="100" cy="68" r="58" fill="#e1e7ff"/><circle cx="92" cy="54" r="20" fill="#172a86"/><path d="M56 112c4-24 20-36 36-36s32 12 36 36z" fill="#172a86"/><circle cx="136" cy="92" r="20" fill="#fff"/><path d="M136 80v24M124 92h24" stroke="#172a86" stroke-width="6" stroke-linecap="round"/></svg>',
    casque: '<svg viewBox="0 0 200 140" aria-hidden="true"><circle cx="100" cy="70" r="62" fill="#e1e7ff"/><path d="M58 82V70a42 42 0 0 1 84 0v12" fill="none" stroke="#172a86" stroke-width="10" stroke-linecap="round"/><rect x="46" y="74" width="24" height="38" rx="10" fill="#2440b8"/><rect x="130" y="74" width="24" height="38" rx="10" fill="#2440b8"/><path d="M142 110c0 14-14 20-30 20" fill="none" stroke="#172a86" stroke-width="5" stroke-linecap="round"/><rect x="98" y="124" width="16" height="10" rx="5" fill="#172a86"/></svg>',
    trophee: '<svg viewBox="0 0 220 150" aria-hidden="true"><g fill="#6d8bff"><rect x="30" y="30" width="6" height="12" rx="2" transform="rotate(20 33 36)"/><rect x="180" y="24" width="6" height="12" rx="2" transform="rotate(-30 183 30)"/><circle cx="52" cy="70" r="4"/><circle cx="170" cy="72" r="4"/></g><g fill="#f2a900"><rect x="62" y="18" width="5" height="10" rx="2" transform="rotate(-25 64 23)"/><rect x="156" y="46" width="5" height="10" rx="2" transform="rotate(35 158 51)"/><circle cx="40" cy="104" r="3"/><circle cx="186" cy="100" r="3"/></g><g fill="#ec4899"><circle cx="78" cy="44" r="3"/><circle cx="146" cy="20" r="3"/></g><path d="M78 30h64v28a32 32 0 0 1-64 0z" fill="#f5b70a"/><path d="M78 38H62c0 18 8 26 22 28M142 38h16c0 18-8 26-22 28" fill="none" stroke="#f5b70a" stroke-width="7"/><path d="M90 34h10v32a14 14 0 0 1-10-8z" fill="#ffd862"/><rect x="102" y="88" width="16" height="18" fill="#d99a06"/><rect x="84" y="106" width="52" height="14" rx="4" fill="#f5b70a"/><rect x="76" y="120" width="68" height="10" rx="4" fill="#172a86"/></svg>',
    immeuble: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="var(--soft)"/><rect x="11" y="14" width="16" height="24" rx="2" fill="#4c63d2"/><rect x="25" y="20" width="13" height="18" rx="2" fill="#2440b8"/><g fill="#dbe3ff"><rect x="14" y="17" width="3" height="3"/><rect x="20" y="17" width="3" height="3"/><rect x="14" y="23" width="3" height="3"/><rect x="20" y="23" width="3" height="3"/><rect x="14" y="29" width="3" height="3"/><rect x="20" y="29" width="3" height="3"/><rect x="28" y="24" width="3" height="3"/><rect x="33" y="24" width="3" height="3"/><rect x="28" y="30" width="3" height="3"/><rect x="33" y="30" width="3" height="3"/></g><rect x="8" y="38" width="32" height="2" rx="1" fill="#94a3d8"/></svg>',
    logo: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="4" y="11" width="32" height="23" rx="6" fill="#172a86"/><rect x="14" y="6" width="12" height="7" rx="3" fill="none" stroke="#172a86" stroke-width="3"/><rect x="4" y="19" width="32" height="3" fill="#6d8bff"/><rect x="17" y="17" width="6" height="7" rx="2" fill="#f2a900"/></svg>'
  };
  var ICO = {
    loupe: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3", micro: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
    doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6", plus: "M12 5v14M5 12h14", mallette: "M3 8h18v12H3zM8 8V5h8v3M3 13h18",
    bulle: "M4 5h16v11H8l-4 4zM8 10h8", calendrier: "M4 5h16v16H4zM8 3v4M16 3v4M4 10h16", trophee: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5c0 3 1 5 3 5M16 6h3c0 3-1 5-3 5M12 13v4M8 21h8M10 17h4",
    chevron: "M9 6l6 6-6 6", user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0", cadenas: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
    reglage: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4", bouclier: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
    mail: "M3 5h18v14H3zM3 6l9 7 9-7", sortie: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9", partage: "M18 8a3 3 0 1 0-3-3M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 13.5l6.8 4M15.4 6.5l-6.8 4M15 5a3 3 0 0 0 3 3", corbeille: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", signet: "M6 3h12v18l-6-4-6 4z", oeil: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
    filtre: "M4 6h16M7 12h10M10 18h4", graph: "M5 20V11M10 20V5M15 20v-7M20 20V9M3 20h18", entretien: "M12 3a8 8 0 0 0-8 8v4a3 3 0 0 0 3 3h1v-7H6M12 3a8 8 0 0 1 8 8v4a3 3 0 0 1-3 3h-1v-7h2"
  };
  function illu(nom, cls) { var s = h("span", { class: "illu " + (cls || ""), "aria-hidden": "true" }); s.innerHTML = ILL[nom]; return s; }
  function ico(nom, cls) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2"); s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round");
    if (cls) s.setAttribute("class", cls);
    var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", ICO[nom]); s.appendChild(p); return s;
  }
  function anneau(pct, taille, couleur, texte, sous) {
    var r = 42, c = 2 * Math.PI * r, w = h("span", { class: "anneau", style: "width:" + taille + "px;height:" + taille + "px", role: "img", "aria-label": texte + (sous ? " " + sous : "") });
    w.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--soft)" stroke-width="10"/><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + couleur + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (c * Math.max(0, Math.min(100, pct)) / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 50 50)"/></svg>';
    w.appendChild(h("span", { class: "anneau-txt", "aria-hidden": "true" }, [h("strong", { text: texte }), sous ? h("small", { text: sous }) : null]));
    return w;
  }
  function champMdp(id, label, auto) {
    var inp = h("input", { id: id, type: "password", autocomplete: auto || "current-password" });
    var oeil = h("button", { type: "button", class: "oeil", "aria-label": "Afficher le mot de passe", "aria-pressed": "false", onclick: function () { var v = inp.type === "password"; inp.type = v ? "text" : "password"; oeil.setAttribute("aria-pressed", v ? "true" : "false"); } }, [ico("oeil")]);
    return h("div", { class: "field" }, [h("label", { for: id, text: label }), h("div", { class: "avec-oeil" }, [inp, oeil])]);
  }
  function semaineDe(d) { var x = enDate(d), j = (x.getDay() + 6) % 7; x.setDate(x.getDate() - j); return iso(x); }

  /* ================= Comptes : présentation, inscription, connexion ================= */
  function mdpValide(m) { return (m || "").length >= 8; }
  function connecter() { VERR.connecte = true; VERR.derniere = Date.now(); verrSauver(); VERROUILLE = false; essais = 0; verrMode = "code"; }
  function choixLangue(cls) {
    var b = function (l, t) { return h("button", { type: "button", lang: l, translate: "no", "aria-pressed": LANGUE === l ? "true" : "false", class: LANGUE === l ? "actif" : "", text: t, onclick: function () { if (LANGUE !== l) window.fervalChangerLangue(l); } }); };
    return h("div", { class: "choix-langue " + (cls || ""), role: "group", "aria-label": "Langue / Language", translate: "no" }, [b("fr", "Français"), b("en", "English")]);
  }
  function ecranIntro(apercu) {
    var imp = h("input", { id: "intro-import", type: "file", accept: "application/json,.json", class: "sr-only" });
    imp.addEventListener("change", function (e) { importer(e); setTimeout(function () { location.hash = "#inscription"; }, 400); });
    return { titre: "Bienvenue", plein: true, retour: !!apercu, contenu: [h("div", { class: "intro" }, [
      apercu ? null : choixLangue("intro-langue"),
      h("div", { class: "logo-complet" }, [h("img", { src: "logo-ferval.png", alt: APP_NOM + " – Apply, Track, Succeed", width: "1000", height: "350" })]),
      h("h2", { class: "intro-titre", text: "Donnez un nouvel élan à votre carrière" }),
      h("p", { class: "intro-texte", text: "Trouvez des offres, suivez vos candidatures, adaptez votre CV à chaque annonce et préparez vos entretiens." }),
      illu("bureau", "grand"),
      apercu ? h("a", { class: "bouton primary full", href: "#profil", text: "Retour à mon profil" }) : h("a", { class: "bouton primary full", href: "#inscription" }, [h("span", { text: "Créer mon compte" }), ico("chevron")]),
      apercu ? null : h("label", { class: "bouton full", for: "intro-import" }, ["Restaurer une sauvegarde"]), apercu ? null : imp,
      h("p", { class: "intro-legal" }, ["En poursuivant, vous acceptez nos ", h("a", { href: "#conditions", text: "conditions d'utilisation" }), " et notre ", h("a", { href: "#confidentialite", text: "politique de confidentialité" }), "."])])] };
  }
  function ecranInscription() {
    var f = function (k, label, type, auto, val) { var el = h("input", { id: "i-" + k, type: type || "text", autocomplete: auto || "off" }); el.value = val || ""; return h("div", { class: "field" }, [h("label", { for: "i-" + k, text: label }), el]); };
    var q = h("select", { id: "i-q" }, QUESTIONS.map(function (t) { return h("option", { value: t, text: t }); }));
    var cgu = h("input", { id: "i-cgu", type: "checkbox" });
    var msg = h("p", { id: "i-msg", class: "msg-erreur", role: "status" });
    var err = function (t, el) { msg.textContent = t; annoncer(t); if (el) el.focus(); };
    var envoyer = function (ev) {
      ev.preventDefault();
      var v = function (k) { return $("i-" + k).value.trim(); };
      if (!v("prenom")) return err("Indiquez votre prénom.", $("i-prenom"));
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("mail"))) return err("Indiquez une adresse e-mail valide.", $("i-mail"));
      if (!mdpValide($("i-mdp").value)) return err("Le mot de passe doit contenir au moins 8 caractères.", $("i-mdp"));
      if ($("i-mdp").value !== $("i-mdp2").value) return err("Les deux mots de passe ne sont pas identiques.", $("i-mdp2"));
      if (normReponse(v("rep")).length < 2) return err("Indiquez la réponse à votre question de secours.", $("i-rep"));
      if (!cgu.checked) return err("Acceptez les conditions d'utilisation pour continuer.", cgu);
      PROFIL.prenom = v("prenom"); PROFIL.nom = [v("prenom"), v("nom")].filter(Boolean).join(" ") || PROFIL.nom; PROFIL.mail = v("mail"); if (v("metier")) PROFIL.metier = v("metier");
      if (PROFIL.nom && PROFIL.nom.toLowerCase().indexOf(v("prenom").toLowerCase()) < 0 && v("nom")) PROFIL.nom = v("prenom") + " " + v("nom");
      syncIdentite(true);
      VERR = { actif: true, mail: v("mail").toLowerCase(), sel: "", hash: "", question: q.value, selR: b64(alea(16)), hashR: "", bio: "", delai: 30, connecte: true, derniere: Date.now() };
      Promise.all([definirCode($("i-mdp").value), hacher(normReponse(v("rep")), VERR.selR).then(function (hs) { VERR.hashR = hs; })]).then(function () {
        connecter(); ecrireLS(CLE_BIENV, "1"); location.hash = "#accueil"; rendre(true); annoncer("Compte créé. Bienvenue " + joliPrenom() + " !");
      });
    };
    var nomSeul = PROFIL.nom && PROFIL.prenom && PROFIL.nom.indexOf(PROFIL.prenom) === 0 ? PROFIL.nom.slice(PROFIL.prenom.length).trim() : "";
    return { titre: "Créer un compte", plein: true, retour: true, contenu: [h("form", { class: "auth", onsubmit: envoyer, novalidate: true }, [
      illu("compte", "moyen"), h("h2", { class: "auth-titre", text: "Créer un compte" }), h("p", { class: "auth-sous", text: liste.length ? "Protégez vos candidatures avec votre compte." : "Rejoignez " + APP_NOM + "." }),
      h("div", { class: "champs" }, [f("prenom", "Prénom", "text", "given-name", PROFIL.prenom), f("nom", "Nom", "text", "family-name", nomSeul), f("mail", "Adresse e-mail", "email", "email", PROFIL.mail),
        champMdp("i-mdp", "Mot de passe (8 caractères minimum)", "new-password"), champMdp("i-mdp2", "Confirmer le mot de passe", "new-password"),
        f("metier", "Métier recherché (facultatif)", "text", "off", PROFIL.metier),
        h("fieldset", { class: "secours" }, [h("legend", { text: "Pour retrouver votre compte en cas d'oubli" }), h("div", { class: "field" }, [h("label", { for: "i-q", text: "Question de secours" }), q]), f("rep", "Votre réponse", "text", "off")])]),
      h("label", { class: "check cgu", for: "i-cgu" }, [cgu, h("span", null, ["J'accepte les ", h("a", { href: "#conditions", text: "conditions d'utilisation" }), " et la ", h("a", { href: "#confidentialite", text: "politique de confidentialité" })])]),
      msg, h("button", { type: "submit", class: "primary full", text: "Créer mon compte" }),
      h("p", { class: "auth-pied muted petit", text: "Votre compte et vos données restent sur ce téléphone. Rien n'est envoyé sur internet." })])] };
  }
  function ecranVerrou() {
    if (verrMode === "oubli") return ecranOubli();
    var im = h("input", { id: "v-mail", type: "email", autocomplete: "username" }); im.value = VERR.mail || "";
    var champ = champMdp("v-code", VERR.mail ? "Mot de passe" : "Mot de passe ou code", "current-password");
    var reste = h("input", { id: "v-reste", type: "checkbox" }); reste.checked = VERR.delai === -1;
    var msg = h("p", { id: "v-msg", class: "msg-erreur", role: "status" });
    var valider = function (ev) {
      if (ev) ev.preventDefault();
      var ic = $("v-code"), att = bloqueJusqua - Date.now();
      if (att > 0) { msg.textContent = "Trop d'essais. Réessayez dans " + Math.ceil(att / 1000) + " secondes."; return; }
      if (VERR.mail && im.value.trim().toLowerCase() !== VERR.mail) { msg.textContent = "Cette adresse e-mail ne correspond pas au compte de ce téléphone."; annoncer(msg.textContent); im.focus(); return; }
      if (!ic.value) { msg.textContent = "Saisissez votre mot de passe."; ic.focus(); return; }
      verifierCode(ic.value).then(function (ok) {
        if (ok) { if (reste.checked) VERR.delai = -1; else if (VERR.delai === -1) VERR.delai = 30; connecter(); rendre(true); annoncer("Bienvenue" + (PROFIL.prenom ? " " + joliPrenom() : "") + "."); return; }
        essais++; ic.value = ""; ic.focus();
        if (essais >= 5) { bloqueJusqua = Date.now() + 30000 * Math.pow(2, essais - 5); msg.textContent = "Mot de passe incorrect. Trop d'essais : attendez " + Math.round((bloqueJusqua - Date.now()) / 1000) + " secondes."; }
        else msg.textContent = "Mot de passe incorrect. Il vous reste " + (5 - essais) + " essai(s) avant une pause.";
        annoncer(msg.textContent);
      });
    };
    if (!cvFocus) cvFocus = VERR.mail && !im.value ? "v-mail" : "v-code";
    return { titre: "Connexion", plein: true, verrou: true, contenu: [h("form", { class: "auth", onsubmit: valider, novalidate: true }, [
      h("div", { class: "logo-complet" }, [h("img", { src: "logo-ferval.png", alt: APP_NOM, width: "1000", height: "350" })]), h("h2", { class: "auth-titre", text: "Connexion" }), h("p", { class: "auth-sous", text: "Accédez à votre espace personnel" + (PROFIL.prenom ? ", " + joliPrenom() : "") + "." }),
      h("div", { class: "champs" }, [VERR.mail ? h("div", { class: "field" }, [h("label", { for: "v-mail", text: "Adresse e-mail" }), im]) : null, champ]),
      h("p", { class: "auth-droite" }, [h("button", { type: "button", class: "lien-texte", text: "Mot de passe oublié ?", onclick: function () { verrMode = "oubli"; cvFocus = "v-rep"; rendre(); } })]),
      h("label", { class: "check", for: "v-reste" }, [reste, "Rester connectée sur ce téléphone"]),
      msg, h("button", { type: "submit", class: "primary full", text: "Se connecter" }),
      VERR.bio ? h("div", { class: "ou", "aria-hidden": "true" }, [h("span", { text: "ou" })]) : null,
      VERR.bio ? h("button", { type: "button", class: "full", text: "Se connecter avec mon empreinte", onclick: function () {
        bioVerifier().then(function (ok) { if (ok) { connecter(); rendre(true); annoncer("Bienvenue" + (PROFIL.prenom ? " " + joliPrenom() : "") + "."); } else annoncer("Empreinte non reconnue. Utilisez votre mot de passe."); }).catch(function () { annoncer("Empreinte annulée ou indisponible. Utilisez votre mot de passe."); });
      } }) : null])] };
  }
  function ecranOubli() {
    var ir = h("input", { id: "v-rep", type: "text", autocomplete: "off" });
    var m2 = h("p", { class: "msg-erreur", role: "status" });
    return { titre: "Mot de passe oublié", plein: true, verrou: true, contenu: [h("form", { class: "auth", novalidate: true, onsubmit: function (ev) {
        ev.preventDefault();
        var n1 = $("v-n1"), n2 = $("v-n2");
        if (!mdpValide(n1.value)) { m2.textContent = "Le nouveau mot de passe doit contenir au moins 8 caractères."; annoncer(m2.textContent); n1.focus(); return; }
        if (n1.value !== n2.value) { m2.textContent = "Les deux mots de passe ne sont pas identiques."; annoncer(m2.textContent); n2.focus(); return; }
        hacher(normReponse(ir.value), VERR.selR).then(function (hs) {
          if (hs !== VERR.hashR) { m2.textContent = "Réponse incorrecte."; annoncer(m2.textContent); ir.focus(); return; }
          definirCode(n1.value).then(function () { connecter(); rendre(true); annoncer("Nouveau mot de passe enregistré. Vous êtes connectée."); });
        });
      } }, [illu("cible", "moyen"), h("h2", { class: "auth-titre", text: "Mot de passe oublié" }), h("p", { class: "auth-sous", text: VERR.question || "Question de secours" }),
        h("div", { class: "champs" }, [h("div", { class: "field" }, [h("label", { for: "v-rep", text: "Votre réponse" }), ir]), champMdp("v-n1", "Nouveau mot de passe (8 caractères minimum)", "new-password"), champMdp("v-n2", "Confirmer le nouveau mot de passe", "new-password")]),
        m2, h("button", { type: "submit", class: "primary full", text: "Changer mon mot de passe" }),
        h("button", { type: "button", class: "full", style: "margin-top:10px", text: "Retour à la connexion", onclick: function () { verrMode = "code"; rendre(true); } }),
        h("details", { class: "dernier-recours" }, [h("summary", { text: "Je ne me souviens plus de la réponse" }),
          h("p", { class: "petit", text: "Dernier recours : effacer toutes les données de l'application sur ce téléphone, puis restaurer une sauvegarde." }),
          h("button", { type: "button", class: "danger full", text: "Effacer toutes mes données", onclick: function () {
            if (!window.confirm("Effacer définitivement toutes les données de l'application sur ce téléphone ?")) return;
            if (!window.confirm("Dernière confirmation : vos candidatures, votre CV et vos lettres seront supprimés. Continuer ?")) return;
            try { Object.keys(localStorage).filter(function (k) { return k.indexOf("suivi-candidatures-valerie") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
            location.hash = "#accueil"; location.reload();
          } })])])] };
  }

  /* ================= Accueil ================= */
  function ecranAccueilV2() {
    var envoyees = liste.filter(function (c) { return !!c.envoyee; }), sem = semaineDe(iso(aujourdHui()));
    var cetteSemaine = envoyees.filter(function (c) { return semaineDe(c.envoyee) === sem; }).length;
    var obj = Math.max(1, +REG.objectif || 5), pct = Math.min(100, Math.round(100 * cetteSemaine / obj));
    var reponses = liste.filter(function (c) { return REPONSES.indexOf(c.statut) >= 0; }).length;
    var entretiens = liste.filter(function (c) { return c.statut === "Entretien" || (c.entretien && enDate(c.entretien) >= aujourdHui()); }).length;
    var dues = liste.filter(relanceDue);
    var msgP = pct >= 100 ? "Objectif atteint, félicitations !" : pct >= 75 ? "Félicitations !" : pct >= 40 ? "Bon rythme, continuez !" : cetteSemaine ? "C'est parti !" : "Lancez votre semaine !";
    var out = [];
    var drvVieux = DRV.actif && DRIVE_CLIENT_ID && !drvJetonValide() && (DRV.attente || !DRV.derniere || Date.now() - new Date(DRV.derniere).getTime() > 6 * 3600000);
    var carteSync = drvVieux ? h("section", { class: "carte", "aria-labelledby": "sync-t" }, [h("h2", { id: "sync-t", class: "petit-titre", style: "margin:0 0 6px", text: "Synchronisation" }),
      h("p", { class: "petit", style: "margin:0 0 10px", text: DRV.attente ? "Des modifications de cet appareil ne sont pas encore copiées dans Google Drive." : "Mettez Ferval à jour avec vos autres appareils." }),
      h("button", { type: "button", class: "full", text: drvEnCours ? "Synchronisation…" : "Synchroniser maintenant", onclick: function () { drvSynchroniser(false); } })]) : null;
    out.push(h("section", { class: "hero", "aria-labelledby": "hero-t" }, [h("div", null, [h("h2", { id: "hero-t", text: "Bonjour" + (PROFIL.prenom ? " " + joliPrenom() : "") + " ! 👋" }), h("p", { text: "Prête à décrocher votre prochain emploi ?" })]), illu("bureau", "hero-illu")]));
    if (carteSync) out.push(carteSync);
    out.push(h("a", { class: "carte progression-carte", href: "#stats", "aria-label": "Votre progression cette semaine : " + pct + " %, " + cetteSemaine + " candidature(s) envoyée(s) sur un objectif de " + obj + ". " + msgP + " Voir les statistiques." }, [
      anneau(pct, 92, "var(--brand-2)", pct + " %"), h("span", { class: "pg-txt", "aria-hidden": "true" }, [h("span", { class: "muted", text: "Votre progression" }), h("strong", { class: pct >= 75 ? "ok" : "", text: msgP }), h("small", { class: "muted", text: cetteSemaine + " envoyée(s) sur " + obj + " cette semaine" })]), ico("chevron", "chev")]));
    var tuile = function (n, label, icon, coul, href) { return h("li", null, [h("a", { class: "tuile", href: href, style: "--tc:" + coul }, [ico(icon), h("strong", { text: String(n) }), h("span", { text: label })])]); };
    out.push(h("ul", { class: "tuiles", "aria-label": "Chiffres clés" }, [tuile(liste.length, "Candidatures", "mallette", "#2440b8", "#candidatures"), tuile(reponses, "Réponses", "bulle", "#16a34a", "#stats"), tuile(entretiens, "Entretiens", "calendrier", "#ea8a0c", "#candidatures"), tuile("+" + cetteSemaine, "Cette semaine", "trophee", "#d99a06", "#stats")]));
    if (dues.length || GM.propositions.length) out.push(h("a", { class: "alert lien-alerte", href: dues.length ? "#afaire" : "#emails" }, [h("strong", { text: dues.length ? (dues.length > 1 ? dues.length + " relances à faire aujourd'hui" : "1 relance à faire aujourd'hui") : GM.propositions.length + " réponse(s) reçue(s) par e-mail" }), " : voir"]));
    out.push(h("div", { class: "entete-section" }, [h("h2", { text: "Accès rapide" }), h("a", { href: "#afaire", class: "lien-voir" }, ["Tout voir ", ico("chevron")])]));
    var acces = function (href, icon, txt) { return h("li", null, [h("a", { class: "acces", href: href }, [h("span", { class: "acces-ico" }, [ico(icon)]), h("span", { text: txt })])]); };
    out.push(h("ul", { class: "acces-grille" }, [acces("#offres", "loupe", "Rechercher des offres"), acces("#entrainement", "entretien", "Simuler un entretien"), acces("#cv", "doc", "Mon CV"), acces("#ajouter", "plus", "Ajouter une candidature")]));
    var dSauv = lireLS(CLE_SAUV);
    if (liste.length && (!dSauv || ecart(dSauv, iso(aujourdHui())) > 7)) out.push(h("div", { class: "alert", role: "note" }, [h("strong", { text: dSauv ? "Dernière sauvegarde il y a plus d'une semaine. " : "Aucune sauvegarde pour l'instant. " }), h("button", { type: "button", class: "lien-texte", text: "Faire une sauvegarde", onclick: function () { sauvegarder(); } })]));
    return { titre: "Accueil", page: "accueil", onglet: "accueil", contenu: out };
  }

  /* ================= Suivi ================= */
  var FILTRE_SUIVI = "toutes", RECH_SUIVI = "";
  var GROUPES = { toutes: null, cours: ["À chercher", "Prête à envoyer", "Envoyée", "Relancée"], entretien: ["Entretien", "Offre reçue"], terminees: ["Refusée", "Abandonnée"] };
  function carteCand(c) {
    var d = c.envoyee || c.preparee;
    return h("li", null, [h("a", { class: "cand2", href: "#fiche-" + c.id }, [illu("immeuble", "c-ico"), h("span", { class: "c-corps" }, [h("strong", { class: "c-poste", text: c.poste || "Poste à préciser" }), h("span", { class: "c-ent", text: c.entreprise + (c.lieu ? " • " + c.lieu : "") }), h("span", { class: "c-bas" }, [h("span", { class: "badge " + clsStatut(c.statut), text: c.statut }), d ? h("span", { class: "c-date", text: lisible(d) }) : null])]), ico("chevron", "chev")])]);
  }
  function clsStatut(s) { return { "À chercher": "s-chercher", "Prête à envoyer": "s-prete", "Envoyée": "s-envoyee", "Relancée": "s-relancee", "Entretien": "s-entretien", "Offre reçue": "s-offre", "Refusée": "s-refusee", "Abandonnée": "s-abandon" }[s] || "s-chercher"; }
  function ecranSuivi() {
    var ul = h("ul", { class: "liste-cand2", id: "liste-suivi", "aria-label": "Candidatures" });
    var chips = h("div", { class: "pastilles", role: "group", "aria-label": "Filtrer les candidatures" });
    var rech = h("input", { id: "suivi-rech", type: "search", placeholder: "Entreprise, poste, lieu…", value: RECH_SUIVI, "aria-label": "Rechercher une candidature" });
    var maj = function (annonce) {
      var t = RECH_SUIVI.toLowerCase(), g = GROUPES[FILTRE_SUIVI];
      var r = liste.filter(function (c) { return (!g || g.indexOf(c.statut) >= 0) && (!t || [c.entreprise, c.poste, c.lieu].join(" ").toLowerCase().indexOf(t) >= 0); });
      r.sort(function (a, b) { return cleAction(a) < cleAction(b) ? -1 : cleAction(a) > cleAction(b) ? 1 : 0; });
      ul.innerHTML = ""; r.forEach(function (c) { ul.appendChild(carteCand(c)); });
      if (!r.length) ul.appendChild(h("li", { class: "vide", text: liste.length ? "Aucune candidature dans ce filtre." : "Aucune candidature pour l'instant. Ajoutez la première !" }));
      chips.innerHTML = "";
      [["toutes", "Toutes"], ["cours", "En cours"], ["entretien", "Entretien"], ["terminees", "Terminées"]].forEach(function (x) {
        var n = liste.filter(function (c) { return !GROUPES[x[0]] || GROUPES[x[0]].indexOf(c.statut) >= 0; }).length;
        chips.appendChild(h("button", { type: "button", class: "pastille", "aria-pressed": FILTRE_SUIVI === x[0] ? "true" : "false", text: x[1] + " (" + n + ")", onclick: function () { FILTRE_SUIVI = x[0]; maj(true); } }));
      });
      if (annonce) annoncer(r.length + " candidature(s).");
    };
    rech.addEventListener("input", function () { RECH_SUIVI = rech.value.trim(); maj(false); });
    maj(false);
    return { titre: "Mes candidatures", onglet: "candidatures", contenu: [h("div", { class: "recherche" }, [ico("loupe"), rech]), chips, ul, h("a", { class: "bouton primary full gros", href: "#ajouter" }, [ico("plus"), h("span", { text: "Ajouter une candidature" })])] };
  }

  /* ================= Statistiques ================= */
  function ecranStats() {
    var envoyees = liste.filter(function (c) { return !!c.envoyee; });
    var repondues = envoyees.filter(function (c) { return REPONSES.indexOf(c.statut) >= 0; });
    var taux = envoyees.length ? Math.round(100 * repondues.length / envoyees.length) : 0;
    var delais = []; repondues.forEach(function (c) { var hh = c.historique.slice().reverse().find(function (e) { return REPONSES.some(function (r) { return e.texte.indexOf("→ " + r) >= 0; }); }); if (hh && hh.date >= c.envoyee) delais.push(ecart(c.envoyee, hh.date)); });
    var moy = delais.length ? Math.round(delais.reduce(function (a, b) { return a + b; }, 0) / delais.length) : null;
    var sims = []; liste.forEach(function (c) { (c.simulations || []).forEach(function (s) { sims.push(s); }); });
    var scores = sims.map(function (s) { return s.score != null ? s.score : s.points; }).filter(function (x) { return x != null; });
    var out = [];
    var k = function (v, l) { return h("li", null, [h("strong", { text: String(v) }), h("span", { text: l })]); };
    out.push(h("ul", { class: "kpis", "aria-label": "Chiffres clés" }, [k(liste.length, "candidatures"), k(envoyees.length, "envoyées"), k(repondues.length, "réponses"), k(taux + " %", "taux de réponse"), k(moy == null ? "—" : moy + " j", "délai de réponse"), k(sims.length, "simulations")]));
    // 8 dernières semaines
    var sems = [], d0 = enDate(semaineDe(iso(aujourdHui())));
    for (var i = 7; i >= 0; i--) { var dd = new Date(d0); dd.setDate(dd.getDate() - 7 * i); sems.push(iso(dd)); }
    var val = sems.map(function (s) { return envoyees.filter(function (c) { return semaineDe(c.envoyee) === s; }).length; });
    var max = Math.max(1, Math.max.apply(null, val));
    var lab = function (s) { var x = enDate(s); return x.getDate() + "/" + (x.getMonth() + 1); };
    var svg = '<svg viewBox="0 0 320 150" aria-hidden="true" class="graph">' + val.map(function (v, j) { var hh = Math.round(100 * v / max), x = 14 + j * 38; return '<rect x="' + x + '" y="' + (115 - hh) + '" width="24" height="' + Math.max(hh, 2) + '" rx="6" fill="' + (j === 7 ? "var(--brand-2)" : "var(--accent)") + '" opacity="' + (j === 7 ? 1 : .55) + '"/><text x="' + (x + 12) + '" y="' + (109 - hh) + '" text-anchor="middle" font-size="11" fill="currentColor">' + (v || "") + '</text><text x="' + (x + 12) + '" y="134" text-anchor="middle" font-size="10" fill="currentColor" opacity=".7">' + lab(sems[j]) + '</text>'; }).join("") + '</svg>';
    var g = h("div", { class: "graph-wrap" }); g.innerHTML = svg;
    var tbl = h("table", { class: "donnees sr-only" }, [h("caption", { text: "Candidatures envoyées par semaine" }), h("thead", null, [h("tr", null, [h("th", { scope: "col", text: "Semaine du" }), h("th", { scope: "col", text: "Envoyées" })])]), h("tbody", null, sems.map(function (s, j) { return h("tr", null, [h("th", { scope: "row", text: lisible(s) }), h("td", { text: String(val[j]) })]); }))]);
    out.push(carte("Envoyées par semaine", [g, tbl, h("p", { class: "muted petit", style: "margin:4px 0 0", text: "Objectif : " + (REG.objectif || 5) + " par semaine. Modifiable dans Profil, Réglages." })]));
    var bars = h("ul", { class: "bars" });
    STATUTS.forEach(function (s) { var n = liste.filter(function (c) { return c.statut === s; }).length; if (!n) return; bars.appendChild(h("li", { class: clsStatut(s) }, [h("span", { text: s }), h("span", { class: "bar", "aria-hidden": "true" }, [h("span", { style: "width:" + Math.round(100 * n / Math.max(1, liste.length)) + "%" })]), h("b", { text: String(n) })])); });
    out.push(carte("Où en sont vos candidatures", [liste.length ? bars : h("p", { class: "vide", text: "Pas encore de candidature." })]));
    out.push(carte("Entretiens d'entraînement", [h("p", { style: "margin:0 0 12px", text: sims.length ? sims.length + " simulation(s) faite(s)" + (scores.length ? ", score moyen : " + Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) + " sur 100." : ".") : "Aucune simulation pour l'instant." }), h("a", { class: "bouton primary", href: "#entrainement", text: "S'entraîner" })]));
    return { titre: "Statistiques", onglet: "stats", contenu: out };
  }

  /* ================= Profil (menu) ================= */
  function ecranProfilMenu() {
    var init = ((PROFIL.prenom || "?").charAt(0) + ((PROFIL.nom || "").split(" ").slice(-1)[0] || "").charAt(0)).toUpperCase();
    var item = function (href, icon, t, sous) { return h("li", null, [h("a", { class: "menu-item", href: href }, [h("span", { class: "acces-ico" }, [ico(icon)]), h("span", { class: "mi-txt" }, [h("strong", { text: t }), sous ? h("small", { text: sous }) : null]), ico("chevron", "chev")])]); };
    return { titre: "Mon profil", onglet: "profil", contenu: [
      h("section", { class: "carte profil-tete", "aria-label": "Mon compte" }, [h("span", { class: "avatar", "aria-hidden": "true", text: init }), h("span", null, [h("strong", { text: PROFIL.nom || PROFIL.prenom || "Mon compte" }), h("small", { class: "muted", text: VERR.mail || PROFIL.mail || "" })])]),
      h("ul", { class: "menu carte", "aria-label": "Menu du profil" }, [
        item("#profil-infos", "user", "Mes informations", "Coordonnées et métier recherché"),
        item("#cv", "doc", "Mon CV vitrine", cvVide() ? "À créer" : CV.experiences.length + " expérience(s)"),
        item("#profil-securite", "cadenas", "Connexion et sécurité", VERR.bio ? "Mot de passe et empreinte" : "Mot de passe"),
        item("#reglages", "reglage", "Réglages", "Relances, notifications, sauvegarde"),
        GM.clientId ? item("#emails", "mail", "Réponses par e-mail", "Gmail") : null,
        h("li", null, [h("a", { class: "menu-item", href: lienAvis() }, [h("span", { class: "acces-ico" }, [ico("bulle")]), h("span", { class: "mi-txt" }, [h("strong", { text: "Donner mon avis" }), h("small", { text: "Une idée, un problème ? Écrivez-nous" })]), ico("chevron", "chev")])]),
        item("#partager", "partage", "Partager Ferval", "QR code et lien à envoyer"),
        item("#conditions", "bouclier", "Conditions d'utilisation"),
        item("#confidentialite", "bouclier", "Confidentialité"),
        item("#bienvenue", "mallette", "Revoir la présentation")]),
      h("section", { class: "carte langue-carte", "aria-label": "Langue / Language" }, [h("p", { class: "langue-titre", translate: "no", text: "Langue / Language" }), choixLangue()]),
      h("ul", { class: "menu carte", "aria-label": "Compte" }, [item("#profil-supprimer", "corbeille", "Supprimer mon compte", "Efface le compte et toutes les données")]),
      h("button", { type: "button", class: "full deconnexion", onclick: function () { VERR.connecte = false; verrSauver(); VERROUILLE = true; verrMode = "code"; location.hash = "#accueil"; rendre(true); annoncer("Vous êtes déconnectée."); } }, [ico("sortie"), h("span", { text: "Se déconnecter" })])] };
  }
  var LIEN_APPLI = "https://monferval.fr/";
  function ecranPartagerAppli() {
    var msgPartage = "Je te conseille " + APP_NOM + ", une appli gratuite pour organiser sa recherche d'emploi : offres, candidatures, CV adapté à chaque offre et entraînement aux entretiens. " + LIEN_APPLI;
    return { titre: "Partager " + APP_NOM, onglet: "profil", retour: true, focus: "qr-titre", contenu: [
      carte(null, [
        h("h2", { id: "qr-titre", tabindex: "-1", class: "qr-titre", text: "Faites découvrir " + APP_NOM }),
        h("p", { class: "muted", text: "Montrez ce QR code : la personne le scanne avec l'appareil photo de son téléphone, et Ferval s'ouvre." }),
        h("div", { class: "qr-cadre" }, [h("img", { src: "qr-ferval.svg", alt: "QR code qui ouvre " + LIEN_APPLI, width: "260", height: "260" }), h("img", { class: "qr-logo", src: "icon-192.png", alt: "", width: "56", height: "56" })]),
        h("p", { class: "qr-lien", translate: "no", text: LIEN_APPLI.replace("https://", "").replace(/\/$/, "") }),
        navigator.share ? h("button", { type: "button", class: "primary full", text: "Envoyer le lien (WhatsApp, SMS, e-mail…)", onclick: function () { navigator.share({ title: APP_NOM, text: msgPartage }).catch(function () {}); } }) : null,
        h("button", { type: "button", class: "full", text: "Copier le lien", onclick: function () { copierTexte(LIEN_APPLI, "Lien copié."); } }),
        h("a", { class: "bouton full", href: "qr-ferval.png", download: "QR-code-Ferval.png", text: "Télécharger le QR code (image)" })
      ]),
      carte("Pour l'installer", [
        h("ol", { class: "sup-liste" }, [
          h("li", { text: "Sur Android : ouvrir le lien dans Chrome, puis « Installer l'application »." }),
          h("li", { text: "Sur iPhone : ouvrir le lien dans Safari, toucher Partager, puis « Sur l'écran d'accueil »." }),
          h("li", { text: "Sur ordinateur : ouvrir le lien dans Chrome ou Edge, puis cliquer sur l'icône d'installation à droite de la barre d'adresse." })
        ])
      ])] };
  }
  function effacerTout() {
    try { if (gmJeton) google.accounts.oauth2.revoke(gmJeton, function () {}); } catch (x) {}
    try { Object.keys(localStorage).filter(function (k) { return k.indexOf("suivi-candidatures-valerie") === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (x) {}
    try { sessionStorage.clear(); } catch (x) {}
  }
  function ecranSupprimerCompte() {
    var msg = h("p", { id: "sup-msg", class: "late", role: "alert" });
    var cb = h("input", { type: "checkbox", id: "sup-ok" });
    var lst = function (t) { return h("li", { text: t }); };
    return { titre: "Supprimer mon compte", onglet: "profil", retour: true, focus: "sup-titre", contenu: [
      carte(null, [
        h("h2", { id: "sup-titre", tabindex: "-1", text: "Supprimer mon compte" }),
        h("p", { text: "La suppression est définitive. Tout ce qui est enregistré dans " + APP_NOM + " sur cet appareil sera effacé :" }),
        h("ul", { class: "sup-liste" }, [lst("votre compte (e-mail, mot de passe, question de secours, empreinte) ;"), lst("vos candidatures, notes et relances ;"), lst("votre CV vitrine et vos lettres ;"), lst("vos simulations d'entretien et vos statistiques ;"), lst("vos réglages et la connexion Gmail.")]),
        h("p", { class: "muted petit", text: "Vos données n'étant enregistrées que sur cet appareil, aucune copie ne reste chez nous. Si vous voulez les garder, téléchargez d'abord une sauvegarde." }),
        h("button", { type: "button", class: "full", text: "Télécharger une sauvegarde d'abord", onclick: function () { sauvegarder(); } })
      ]),
      carte("Confirmer la suppression", [
        h("form", { novalidate: "novalidate", onsubmit: function (ev) {
          ev.preventDefault(); msg.textContent = "";
          var mdp = $("sup-mdp");
          if (!cb.checked) { msg.textContent = "Cochez la case pour confirmer."; cb.focus(); return; }
          if (!mdp.value) { msg.textContent = "Saisissez votre mot de passe."; mdp.focus(); return; }
          verifierCode(mdp.value).then(function (ok) {
            if (!ok) { msg.textContent = "Mot de passe incorrect."; mdp.value = ""; mdp.focus(); return; }
            EFFACE = true; effacerTout();
            location.replace(location.pathname + location.search);
          });
        } }, [
          champMdp("sup-mdp", "Votre mot de passe", "current-password"),
          h("label", { class: "check cgu", for: "sup-ok" }, [cb, h("span", { text: "Je comprends que mon compte et toutes mes données seront supprimés définitivement." })]),
          msg,
          h("button", { type: "submit", class: "danger full", text: "Supprimer définitivement mon compte" })
        ])
      ])] };
  }
  function ecranSecurite() { return { titre: "Connexion et sécurité", onglet: "profil", retour: true, contenu: [carteSecurite()] }; }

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
  function donneesSauvegarde() {
    return { version: 3, profil: PROFIL, reglages: REG, banque: (function () { try { return JSON.parse(lireLS(CLE_BANQUE) || "null") || undefined; } catch (e) { return undefined; } })(), gmail: { clientId: GM.clientId }, cv: cvVide() ? undefined : CV, candidatures: liste };
  }
  function sauvegarder() {
    telecharger("sauvegarde-" + slug(APP_NOM).toLowerCase() + "-" + iso(aujourdHui()) + ".json", JSON.stringify(donneesSauvegarde(), null, 2), "application/json");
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
        appliquerSauvegarde(d);
        enregistrer(); rendre(); annoncer("Sauvegarde restaurée : " + liste.length + " candidatures.");
      } catch (err) { annoncer("Ce fichier n'est pas une sauvegarde valide."); }
      e.target.value = "";
    };
    r.readAsText(f);
  }
  function appliquerSauvegarde(d) {
    var arr = Array.isArray(d) ? d : d.candidatures;
    if (!Array.isArray(arr)) throw new Error("format");
    var avant = DRIVE_MODIF; DRIVE_MODIF = null;
    try {
        liste = arr.map(function (c) { c.id = c.id || nouvelId(); return normaliser(c); });
        if (d.profil) { Object.keys(PROFIL).forEach(function (k) { if (d.profil[k]) PROFIL[k] = d.profil[k]; }); ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); }
        if (d.banque && Array.isArray(d.banque.general)) { ecrireLS(CLE_BANQUE, JSON.stringify(d.banque)); BANQUE = fusionnerBanque(d.banque); }
        if (d.cv) { CV = cvNormaliser(d.cv); cvSauver(); }
        if (d.reglages && Array.isArray(d.reglages.types) && d.reglages.types.length) TYPES = d.reglages.types.slice();
        if (d.gmail && d.gmail.clientId) { GM.clientId = d.gmail.clientId; gmSauver(); }
        if (d.reglages) { Object.keys(REG).forEach(function (k) { if (d.reglages[k] != null) REG[k] = d.reglages[k]; }); ecrireLS(CLE_REG, JSON.stringify(REG)); }
        ecrireLS(CLE, JSON.stringify(liste));
    } finally { DRIVE_MODIF = avant; }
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
  var BANQUE_DEFAUT = (function () {
    var b = { general: (FB.general || []).slice() };
    FAMILLE_NOMS.forEach(function (f) { b[f] = FB.familles[f]; });
    return b;
  })();
  // Fusion : la banque personnelle (importée) garde ses questions, et reçoit les familles et questions publiques manquantes.
  function fusionnerBanque(perso) {
    var b = {}; Object.keys(perso).forEach(function (k) { b[k] = perso[k]; });
    var ids = {}; (b.general || []).forEach(function (q) { ids[q.id] = 1; });
    b.general = (b.general || []).concat((BANQUE_DEFAUT.general || []).filter(function (q) { return !ids[q.id]; }));
    FAMILLE_NOMS.forEach(function (f) { if (!Array.isArray(b[f]) || !b[f].length) b[f] = BANQUE_DEFAUT[f]; });
    return b;
  }
  var BANQUE = BANQUE_DEFAUT;
  try { var b0 = JSON.parse(lireLS(CLE_BANQUE) || "null"); if (b0 && Array.isArray(b0.general)) BANQUE = fusionnerBanque(b0); } catch (e) {}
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
    var optsType = [];
    TYPES.forEach(function (t, i) { if (t !== "Autre" && (BANQUE[t] || []).length) optsType.push(h("option", { value: "type-" + i, text: t })); });
    FAMILLE_NOMS.forEach(function (f, i) { if (TYPES.indexOf(f) < 0) optsType.push(h("option", { value: "famille-" + i, text: f })); });
    var selType = h("select", { id: "sim-type" }, optsType);
    var avert = LANGUE === "en" ? h("div", { class: "alert", role: "note" }, ["Interview questions are in French for now. An English version is coming soon."]) : null;
    var optSim = function (icon, t, sous, f) { return h("li", null, [h("button", { type: "button", class: "menu-item", onclick: f }, [h("span", { class: "acces-ico" }, [ico(icon)]), h("span", { class: "mi-txt" }, [h("strong", { text: t }), h("small", { text: sous })]), ico("chevron", "chev")])]); };
    var iAutre = TYPES.indexOf("Autre");
    return { titre: "Simulateur d'entretien", onglet: "accueil", retour: true, contenu: [
      h("div", { class: "sim-hero" }, [illu("casque", "moyen"), h("p", { class: "sim-accroche", text: "Entraînez-vous comme dans un vrai entretien !" })]),
      h("ul", { class: "menu carte", "aria-label": "Types d'entretien" }, [
        optSim("bulle", "Entretien classique", "Questions générales", function () { location.hash = "#simulation-type-" + (iAutre >= 0 ? iAutre : 0); }),
        optSim("mallette", "Entretien technique", "Selon votre métier", function () { var s0 = $("sim-type"); if (s0) { s0.focus(); s0.scrollIntoView({ block: "center" }); annoncer("Choisissez votre métier, puis Commencer."); } }),
        optSim("doc", "Entretien personnalisé", "Avec une offre d'emploi", function () { var t0 = $("sim-h-cand"); if (t0) { t0.focus(); t0.scrollIntoView({ block: "start" }); } })]),
      avert,
      carte(null, [h("p", { style: "margin:0", text: "Entraînez-vous comme en vrai : une question à la fois, avec ce que le recruteur cherche, des conseils, un exemple de réponse, et un bilan à la fin. Les candidatures avec un entretien prévu sont en premier." })]),
      h("section", { "aria-labelledby": "sim-h-cand" }, [h("h2", { id: "sim-h-cand", tabindex: "-1", text: "Entretien personnalisé : choisissez une offre" }), ul]),
      carte("Entretien technique : votre métier", [h("div", { class: "field" }, [h("label", { for: "sim-type", text: "Votre métier" }), selType]),
        h("p", { style: "margin:12px 0 0" }, [h("button", { type: "button", class: "primary", text: "Commencer", onclick: function () { location.hash = "#simulation-" + selType.value; } })])])
    ].filter(Boolean) };
  }

  function ecranSimulation(cle) {
    var c = null, type;
    if (cle.indexOf("type-") === 0) { type = TYPES[+cle.slice(5)] || TYPES[0]; }
    else if (cle.indexOf("famille-") === 0) { type = FAMILLE_NOMS[+cle.slice(8)] || "Autre"; }
    else { c = trouver(cle); if (!c) return ecranIntrouvable(); type = c.type; }
    if (!SIM || SIM.cle !== cle) SIM = { cle: cle, phase: "intro", options: { n: "complet", chrono: false, voix: false }, questions: [], i: 0, rep: [], enregistre: false };
    var nom = c ? c.entreprise : (type === "Autre" ? "entretien classique" : type);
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
    var score = ptsTot ? Math.round(100 * ptsOk / ptsTot) : SIM.questions.length ? Math.round(100 * (comptes["À l'aise"] + 0.5 * comptes["Moyen"]) / SIM.questions.length) : 0;
    if (c && c.simulations && c.simulations[0] && c.simulations[0].score == null) { c.simulations[0].score = score; enregistrer(); }
    var forts = SIM.questions.filter(function (qq, k) { var rr = SIM.rep[k]; return rr.niveau === "À l'aise" && (!qq.attendus || !qq.attendus.length || rr.coches.length >= qq.attendus.length / 2); }).slice(0, 3).map(function (qq) { return qq.titre || qq.q; });
    var faibles = difficiles.slice(0, 3).map(function (qq) { return qq.titre || qq.q; });
    var verdict = score >= 85 ? "Excellent !" : score >= 65 ? "Bien joué !" : score >= 40 ? "Bon début !" : "Continuez à vous entraîner !";
    var resume = (ptsTot ? "Points attendus abordés : " + ptsOk + " sur " + ptsTot + " (" + Math.round(100 * ptsOk / ptsTot) + " %). " : "") + SIM.questions.length + " questions : " + comptes["À l'aise"] + " à l'aise, " + comptes["Moyen"] + " moyen, " + comptes["À retravailler"] + " à retravailler" + (comptes[""] ? ", " + comptes[""] + " sans avis" : "") + ".";
    return { titre: "Bilan : " + nom, retour: true, onglet: "accueil", focus: "sim-titre", contenu: [
      h("section", { class: "carte resultat", "aria-labelledby": "sim-titre" }, [illu("trophee", "moyen"), h("h2", { id: "sim-titre", tabindex: "-1", class: "verdict", text: verdict }), h("p", { class: "muted", style: "margin:0 0 10px", text: "Votre simulation est terminée." }),
        anneau(score, 140, score >= 65 ? "#16a34a" : score >= 40 ? "#ea8a0c" : "#dc2626", String(score), "/100"),
        forts.length ? h("div", { class: "forts" }, [h("h3", { text: "Vos points forts" }), h("ul", null, forts.map(function (t) { return h("li", { text: t }); }))]) : null,
        faibles.length ? h("div", { class: "ameliorer" }, [h("h3", { text: "À améliorer" }), h("ul", null, faibles.map(function (t) { return h("li", { text: t }); }))]) : null,
        h("a", { class: "bouton primary full", href: "#detail-questions", onclick: function (ev) { ev.preventDefault(); var t0 = $("sim-h-detail"); if (t0) { t0.focus(); t0.scrollIntoView({ block: "start" }); } } }, [h("span", { text: "Voir le détail" }), ico("chevron")])]),
      carte(null, [
        h("h2", { text: "Bilan de la simulation" }),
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
      h("section", { "aria-labelledby": "sim-h-detail" }, [h("h2", { id: "sim-h-detail", tabindex: "-1", text: "Détail des questions" }), ul])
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
    if (!VERR.actif) e = hsh === "inscription" ? ecranInscription() : hsh === "confidentialite" ? ecranConfidentialite() : hsh === "conditions" ? ecranConditions() : ecranIntro(false);
    else if (VERROUILLE) e = ecranVerrou();
    else if (hsh === "profil") e = ecranProfilMenu();
    else if (hsh === "profil-infos") e = ecranProfilInfos();
    else if (hsh === "profil-supprimer") e = ecranSupprimerCompte();
    else if (hsh === "partager") e = ecranPartagerAppli();
    else if (hsh === "profil-securite") e = ecranSecurite();
    else if (hsh === "bienvenue" || hsh === "inscription") e = ecranIntro(true);
    else if (hsh === "afaire") e = ecranAFaire();
    else if (hsh === "stats") e = ecranStats();
    else if (hsh === "offres-ajout") e = ecranOffres("ajout");
    else if ((m = hsh.match(/^fiche-(.+)$/))) e = ecranFiche(m[1]);
    else if ((m = hsh.match(/^modifier-(.+)$/))) e = ecranFormulaire(m[1]);
    else if ((m = hsh.match(/^relance-(.+)$/))) e = ecranRelance(m[1]);
    else if ((m = hsh.match(/^simulation-(.+)$/))) e = ecranSimulation(m[1]);
    else if (hsh === "entrainement") e = ecranEntrainement();
    else if (hsh === "emails") e = ecranEmails();
    else if (hsh === "offres") e = ecranOffres();
    else if (hsh === "confidentialite") e = ecranConfidentialite();
    else if (hsh === "conditions") e = ecranConditions();
    else if (hsh === "cv") e = ecranCV();
    else if ((m = hsh.match(/^adapter-(.+)$/))) e = ecranAdapter(m[1]);
    else if ((m = hsh.match(/^analyse-(.+)$/))) e = ecranAnalyseIA(m[1]);
    else if ((m = hsh.match(/^imprimer-(cv|lettre)-(.+)$/))) e = ecranImprimer(m[1], m[2]);
    else if (hsh === "ajouter") e = ecranFormulaire(null);
    else if (hsh === "candidatures") e = ecranSuivi();
    else if (hsh === "reglages") e = ecranReglages();
    else e = ecranAccueilV2();
    routeCourante = hsh;
    var actif = document.activeElement && document.activeElement.id;
    var zone = $("ecran"); zone.innerHTML = ""; e.contenu.forEach(function (x) { if (x) zone.appendChild(x); });
    $("titre-ecran").textContent = e.titre;
    document.body.classList.toggle("impression", !!e.impression);
    document.body.classList.toggle("verrouille", !!e.verrou);
    document.body.classList.toggle("p-accueil", e.page === "accueil");
    document.body.classList.toggle("p-plein", !!e.plein);
    $("btn-retour").hidden = !e.retour || !!e.verrou;
    $("cloche-pastille").hidden = !liste.filter(relanceDue).length;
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
