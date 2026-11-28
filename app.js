(function () {
  "use strict";

  /* ================= Données et réglages ================= */
  var CLE = "suivi-candidatures-valerie-v1", CLE_SAUV = "suivi-candidatures-valerie-derniere-sauvegarde", CLE_REG = "suivi-candidatures-valerie-reglages", CLE_NOTIF = "suivi-candidatures-valerie-notif-jour";
  var CLE_PROFIL = "suivi-candidatures-valerie-profil";
  var PROFIL = { nom: "", tel: "", mail: "" };
  var TYPES = ["Contrôle de gestion", "Gestion financière", "Comptabilité fournisseurs", "Comptabilité cabinet", "Cash control", "Autre"];
  var STATUTS = ["À chercher", "Prête à envoyer", "Envoyée", "Relancée", "Entretien", "Offre reçue", "Refusée", "Abandonnée"];
  var ACTIFS = ["Envoyée", "Relancée"], REPONSES = ["Entretien", "Offre reçue", "Refusée"], CLOS = ["Refusée", "Abandonnée"];
  var PRIOS = { "Haute": 0, "Normale": 1, "Basse": 2 };
  var CLS_STATUT = { "À chercher": "s-chercher", "Prête à envoyer": "s-prete", "Envoyée": "s-envoyee", "Relancée": "s-relancee", "Entretien": "s-entretien", "Offre reçue": "s-offre", "Refusée": "s-refusee", "Abandonnée": "s-abandon" };
  var CLS_TYPE = { "Contrôle de gestion": "t-cg", "Gestion financière": "t-gf", "Comptabilité fournisseurs": "t-cf", "Comptabilité cabinet": "t-cab", "Cash control": "t-cash", "Autre": "t-autre" };


  function nouvelId() { return "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function vierge() { return { id: nouvelId(), entreprise: "", poste: "", type: "Contrôle de gestion", statut: "Prête à envoyer", priorite: "Normale", preparee: "", envoyee: "", relance: "", entretien: "", lieu: "", contrat: "", salaire: "", canal: "", contact: "", documents: "", url: "", points: "", notes: "", nbRelances: 0, historique: [], questions: [], simulations: [] }; }
  function normaliser(c) { var v = vierge(); Object.keys(v).forEach(function (k) { if (c[k] == null) c[k] = v[k]; }); if (!Array.isArray(c.historique)) c.historique = []; if (!Array.isArray(c.questions)) c.questions = []; if (!Array.isArray(c.simulations)) c.simulations = []; return c; }
  function depart() { return []; }
  var stockageOk = true;
  function lireLS(k) { try { return localStorage.getItem(k); } catch (e) { stockageOk = false; return null; } }
  function ecrireLS(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { stockageOk = false; return false; } }
  function charger() { var b = lireLS(CLE); if (b) { try { var d = JSON.parse(b); if (Array.isArray(d)) return d.map(normaliser); } catch (e) {} } return depart(); }
  function enregistrer() { if (!ecrireLS(CLE, JSON.stringify(liste))) annoncer("Attention : l'enregistrement a échoué. Faites une sauvegarde depuis Réglages."); majCompteur(); }

  var REG = { d1: 7, d2: 7, max: 2, heure: "09:00" };
  try { var r0 = JSON.parse(lireLS(CLE_REG) || "null"); if (r0) Object.keys(REG).forEach(function (k) { if (r0[k] != null && r0[k] !== "") REG[k] = r0[k]; }); } catch (e) {}
  try { var p0 = JSON.parse(lireLS(CLE_PROFIL) || "null"); if (p0) Object.keys(PROFIL).forEach(function (k) { if (p0[k]) PROFIL[k] = p0[k]; }); } catch (e) {}
  var liste = charger(); ecrireLS(CLE, JSON.stringify(liste));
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
  function typeTag(t) { return h("span", { class: "type " + (CLS_TYPE[t] || "t-autre"), text: t }); }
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
    var bonjour = h("p", { class: "muted", style: "margin:0 0 12px" }, ["Bonjour Valérie. Nous sommes le " + lisible(iso(aujourdHui())) + "."]);
    out.push(bonjour);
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
    if (liste.length) out.push(carte("Réponses par e-mail", [h("p", { style: "margin:0 0 12px", text: GM.clientId ? "Retrouvez dans votre boîte Gmail les réponses des entreprises, puis validez-les en un geste." : "Reliez votre boîte Gmail pour retrouver les réponses des entreprises." }), h("a", { class: "bouton primary", href: "#emails", text: GM.clientId ? "Vérifier mes e-mails" : "Configurer Gmail" })]));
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
      var el = h("input", { id: "p-" + k, type: type || "text", value: PROFIL[k], autocomplete: k === "nom" ? "name" : k === "tel" ? "tel" : "email" });
      el.addEventListener("change", function () { PROFIL[k] = el.value.trim(); ecrireLS(CLE_PROFIL, JSON.stringify(PROFIL)); annoncer("Signature enregistrée."); });
      return h("div", { class: "field" }, [h("label", { for: "p-" + k, text: label }), el]);
    };
    out.push(carte("Signature des relances", [h("div", { class: "champs deux" }, [champP("nom", "Nom complet"), champP("tel", "Téléphone", "tel"), champP("mail", "E-mail", "email")])]));
    var gmChamp = h("input", { id: "g-client", type: "text", value: GM.clientId, autocomplete: "off", spellcheck: "false", "aria-describedby": "g-aide" });
    gmChamp.addEventListener("change", function () { GM.clientId = gmChamp.value.trim(); gmSauver(); rendre(); annoncer(GM.clientId ? "Identifiant Google enregistré." : "Identifiant Google effacé."); });
    out.push(carte("Réponses par e-mail (Gmail)", [
      h("div", { class: "field" }, [h("label", { for: "g-client", text: "Identifiant client Google" }), gmChamp]),
      h("p", { id: "g-aide", class: "muted petit", style: "margin:8px 0 12px", text: "Il se termine par « .apps.googleusercontent.com ». Il est fourni une seule fois, lors de la configuration. L'accès à Gmail est en lecture seule." }),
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
    out.push(carte("À propos", [h("p", { class: "muted petit", style: "margin:0", text: "Suivi des candidatures de Valérie, version 2. Fonctionne sans connexion. Vos candidatures restent sur ce téléphone. Seule la vérification des e-mails se connecte à Google, directement depuis ce téléphone, en lecture seule." })]));
    return { titre: "Réglages", onglet: "reglages", contenu: out };
  }
  /* ================= Réponses par e-mail (Gmail, lecture seule) ================= */
  var CLE_GMAIL = "suivi-candidatures-valerie-gmail";
  var GM = { clientId: "", vus: [], propositions: [], derniere: "" };
  try { var g0 = JSON.parse(lireLS(CLE_GMAIL) || "null"); if (g0) Object.keys(GM).forEach(function (k) { if (g0[k] != null) GM[k] = g0[k]; }); } catch (e) {}
  var GM_CLIENT_DEFAUT = "888455351599-ai3krinaan40qddruakj0amhgf0jtet4.apps.googleusercontent.com";
  if (!GM.clientId) GM.clientId = GM_CLIENT_DEFAUT;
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
    telecharger("sauvegarde-candidatures-valerie-" + iso(aujourdHui()) + ".json", JSON.stringify({ version: 3, profil: PROFIL, reglages: REG, banque: BANQUE === BANQUE_DEFAUT ? undefined : BANQUE, gmail: { clientId: GM.clientId }, candidatures: liste }, null, 2), "application/json");
    ecrireLS(CLE_SAUV, iso(aujourdHui())); annoncer("Sauvegarde téléchargée dans le dossier Téléchargements."); rendre();
  }
  function exporterCSV() {
    var cols = [["Entreprise", "entreprise"], ["Poste", "poste"], ["Type de poste", "type"], ["Statut", "statut"], ["Priorité", "priorite"], ["Préparée le", "preparee"], ["Envoyée le", "envoyee"], ["Relance le", "relance"], ["Entretien le", "entretien"], ["Lieu", "lieu"], ["Contrat", "contrat"], ["Salaire", "salaire"], ["Canal", "canal"], ["Contact", "contact"], ["Documents", "documents"], ["Lien de l'offre", "url"], ["Points à surveiller", "points"], ["Notes", "notes"]];
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var lignes = [cols.map(function (x) { return q(x[0]); }).concat(q("Historique")).join(";")].concat(liste.map(function (c) {
      return cols.map(function (x) { return q(c[x[1]]); }).concat(q(c.historique.map(function (e) { return e.date + " : " + e.texte; }).join(" | "))).join(";");
    }));
    telecharger("candidatures-valerie-" + iso(aujourdHui()) + ".csv", "\uFEFF" + lignes.join("\r\n"), "text/csv;charset=utf-8");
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
  function descRelance(c) { return "Candidature : " + c.poste + (c.envoyee ? "\nEnvoyée le " + lisible(c.envoyee) : "") + (c.contact ? "\nContact : " + c.contact : "") + (c.canal ? "\nCanal : " + c.canal : "") + "\nOuvrir l'application Candidatures Valérie et appuyer sur Relancer."; }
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
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Candidatures Valerie//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Candidatures de Valérie"];
    ev.forEach(function (e) {
      L.push("BEGIN:VEVENT", "UID:" + e.uid + "@candidatures-valerie", "DTSTAMP:" + stamp());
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
    document.title = (n ? "(" + n + ") " : "") + "Candidatures Valérie";
  }
  function rendre(focusTitre) {
    arreterChrono(); if ("speechSynthesis" in window) { try { speechSynthesis.cancel(); } catch (x) {} }
    var hsh = (location.hash || "#accueil").slice(1), m, e;
    if ((m = hsh.match(/^fiche-(.+)$/))) e = ecranFiche(m[1]);
    else if ((m = hsh.match(/^modifier-(.+)$/))) e = ecranFormulaire(m[1]);
    else if ((m = hsh.match(/^relance-(.+)$/))) e = ecranRelance(m[1]);
    else if ((m = hsh.match(/^simulation-(.+)$/))) e = ecranSimulation(m[1]);
    else if (hsh === "entrainement") e = ecranEntrainement();
    else if (hsh === "emails") e = ecranEmails();
    else if (hsh === "ajouter") e = ecranFormulaire(null);
    else if (hsh === "candidatures") e = ecranListe();
    else if (hsh === "reglages") e = ecranReglages();
    else e = ecranAccueil();
    routeCourante = hsh;
    var actif = document.activeElement && document.activeElement.id;
    var zone = $("ecran"); zone.innerHTML = ""; e.contenu.forEach(function (x) { if (x) zone.appendChild(x); });
    $("titre-ecran").textContent = e.titre;
    $("btn-retour").hidden = !e.retour;
    document.querySelectorAll(".tabbar a").forEach(function (a) { if (a.getAttribute("data-onglet") === e.onglet) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    majCompteur();
    if (focusTitre) {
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
  (function () { var n = liste.filter(relanceDue).length; if (n) annoncer(n > 1 ? n + " relances sont à faire aujourd'hui." : "Une relance est à faire aujourd'hui."); })();
  if (!stockageOk) annoncer("Ce navigateur bloque l'enregistrement. Faites une sauvegarde depuis Réglages.");
})();
