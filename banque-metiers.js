/* Ferval – banque publique de questions d'entretien par famille de métiers */
window.FERVAL_BANQUE = {
"general": [
{
"id": "g1",
"q": "Présentez-vous en deux minutes.",
"but": "Vérifier que vous savez résumer votre parcours et le relier au poste.",
"conseil": "Suivez un fil simple : qui vous êtes, votre formation, vos expériences les plus utiles pour ce poste, un résultat marquant, puis pourquoi ce poste. Deux minutes au maximum, sans réciter votre CV.",
"exemple": "Je suis [métier], formée en [formation]. Pendant [durée] chez [entreprise], j'ai [mission principale], avec un résultat concret : [résultat chiffré]. Ce qui me motive aujourd'hui, c'est [lien avec le poste], et c'est pour cela que votre offre m'a tout de suite intéressée.",
"cat": "Parcours et motivation",
"attendus": [
"Un fil logique du passé vers le poste visé.",
"Une ou deux expériences en lien direct avec l'offre.",
"Un résultat concret, si possible chiffré.",
"Une conclusion sur la motivation pour ce poste."
],
"relances": [
"Qu'est-ce qui vous a amenée vers ce métier ?",
"Quelle expérience vous a le plus appris ?"
]
},
{
"id": "g2",
"q": "Pourquoi notre entreprise et pourquoi ce poste ?",
"but": "Mesurer votre motivation et ce que vous savez de l'entreprise.",
"conseil": "Citez deux éléments précis sur {entreprise} (activité, valeurs, actualité, produits) et reliez-les à ce que vous apportez. Évitez les généralités comme « c'est une grande entreprise ».",
"exemple": "J'ai vu que {entreprise} [élément précis : projet, valeur, actualité]. Cela rejoint ce que j'aime faire : [compétence]. Sur ce poste de {poste}, je peux apporter [atout concret], comme je l'ai fait chez [expérience].",
"cat": "Parcours et motivation",
"attendus": [
"Au moins un élément précis sur l'entreprise.",
"Le lien entre les missions du poste et vos compétences.",
"Une motivation sincère, pas seulement financière ou géographique."
],
"relances": [
"Qu'est-ce qui vous attire le moins dans ce poste ?",
"Avez-vous postulé ailleurs ?"
]
},
{
"id": "g3",
"q": "Pourquoi souhaitez-vous quitter votre poste actuel, ou pourquoi êtes-vous en recherche ?",
"but": "Comprendre votre projet et repérer d'éventuelles tensions.",
"conseil": "Restez positive : parlez de ce que vous cherchez, pas de ce que vous fuyez. Ne critiquez jamais un ancien employeur.",
"exemple": "Mon contrat s'est terminé à la fin de mon alternance. J'ai beaucoup appris, et je cherche maintenant un poste où je pourrai [évolution recherchée].",
"cat": "Parcours et motivation",
"attendus": [
"Une raison claire et positive.",
"Aucune critique d'un ancien employeur.",
"Un lien avec le poste visé."
],
"relances": [
"Comment cela s'est-il passé avec votre dernier responsable ?"
]
},
{
"id": "g4",
"q": "Quelles sont vos trois principales qualités ?",
"but": "Vérifier que vos qualités correspondent au poste.",
"conseil": "Trois qualités au maximum, choisies selon l'offre, chacune prouvée par un exemple concret et court.",
"exemple": "Je suis rigoureuse : [exemple]. Je suis organisée : [exemple]. Et j'ai un bon relationnel : [exemple].",
"cat": "Personnalité",
"attendus": [
"Des qualités utiles pour ce poste.",
"Un exemple concret pour chaque qualité."
],
"relances": [
"Que diraient vos anciens collègues de vous ?"
]
},
{
"id": "g5",
"q": "Quel est votre principal défaut ?",
"but": "Tester votre lucidité et votre capacité à progresser.",
"conseil": "Un vrai défaut, non bloquant pour le poste, suivi de ce que vous faites concrètement pour le corriger. Évitez « je suis trop perfectionniste ».",
"exemple": "J'ai tendance à vouloir tout vérifier moi-même, ce qui peut me ralentir. J'ai appris à prioriser : je contrôle en détail ce qui est critique et je fais confiance pour le reste.",
"cat": "Personnalité",
"attendus": [
"Un défaut réel et honnête.",
"Un défaut qui ne bloque pas le poste.",
"Une action concrète pour s'améliorer."
],
"relances": [
"Donnez-moi un exemple où ce défaut vous a posé problème."
]
},
{
"id": "g6",
"q": "Parlez-moi d'une réussite dont vous êtes fière.",
"but": "Voir comment vous agissez et si vous obtenez des résultats.",
"conseil": "Méthode STAR : la Situation, la Tâche, vos Actions (dites « je », pas « on »), le Résultat, chiffré si possible.",
"exemple": "Situation : [contexte]. Ma mission : [objectif]. J'ai [actions concrètes]. Résultat : [résultat chiffré] en [durée].",
"cat": "Expérience",
"attendus": [
"Une situation précise et récente.",
"Vos actions personnelles (« je »).",
"Un résultat mesurable.",
"Ce que vous en avez retenu."
],
"relances": [
"Qu'auriez-vous fait différemment ?",
"Qui vous a aidée ?"
]
},
{
"id": "g7",
"q": "Parlez-moi d'un échec ou d'une erreur, et de ce que vous en avez appris.",
"but": "Mesurer votre honnêteté et votre capacité à rebondir.",
"conseil": "Choisissez une vraie erreur, sans gravité pour le poste. Expliquez comment vous l'avez réparée et ce que vous faites différemment depuis.",
"exemple": "J'ai un jour [erreur]. Je l'ai signalée tout de suite à [responsable], j'ai [correction]. Depuis, je [nouvelle habitude].",
"cat": "Expérience",
"attendus": [
"Une erreur réelle, assumée.",
"La réaction immédiate et la correction.",
"La leçon et le changement durable."
],
"relances": [
"Comment votre responsable a-t-il réagi ?"
]
},
{
"id": "g8",
"q": "Racontez-moi un désaccord ou un conflit avec un collègue, et comment vous l'avez géré.",
"but": "Évaluer votre maturité relationnelle.",
"conseil": "Montrez que vous écoutez, que vous cherchez les faits et une solution, et que vous gardez une bonne relation. Pas de règlement de comptes.",
"exemple": "Un collègue et moi n'étions pas d'accord sur [sujet]. Je lui ai proposé d'en parler à deux, j'ai écouté ses arguments, nous avons regardé les faits ensemble et nous avons trouvé [solution].",
"cat": "Savoir-être",
"attendus": [
"L'écoute de l'autre.",
"Le retour aux faits.",
"Une solution trouvée ensemble.",
"Une relation préservée."
],
"relances": [
"Et si la personne avait refusé de discuter ?"
]
},
{
"id": "g9",
"q": "Comment gérez-vous la pression et plusieurs urgences en même temps ?",
"but": "Vérifier votre organisation et votre calme.",
"conseil": "Décrivez une méthode concrète : lister, prioriser selon l'urgence et l'importance, prévenir quand un délai ne pourra pas être tenu. Illustrez par un exemple.",
"exemple": "Je commence par lister ce qui doit être fait, puis je classe selon l'urgence et l'impact. Si deux urgences se chevauchent, je préviens les personnes concernées et je propose un délai réaliste. Par exemple, [situation].",
"cat": "Savoir-être",
"attendus": [
"Une méthode de priorisation.",
"La communication avec les personnes concernées.",
"Un exemple vécu."
],
"relances": [
"Que faites-vous si votre responsable vous donne une nouvelle urgence ?"
]
},
{
"id": "g10",
"q": "Où vous voyez-vous dans cinq ans ?",
"but": "Comprendre votre projet et sa cohérence avec le poste.",
"conseil": "Montrez une ambition réaliste en lien avec l'entreprise : progresser dans le métier, prendre plus de responsabilités, vous spécialiser.",
"exemple": "Dans cinq ans, j'aimerais maîtriser parfaitement [métier] et prendre plus de responsabilités, par exemple [évolution], idéalement au sein de {entreprise}.",
"cat": "Projet",
"attendus": [
"Un projet réaliste.",
"Un lien avec le poste et l'entreprise."
]
},
{
"id": "g11",
"q": "Quelles sont vos prétentions salariales ?",
"but": "Vérifier que vos attentes sont compatibles avec le budget.",
"conseil": "Renseignez-vous avant sur les salaires du métier et de la région. Donnez une fourchette réaliste en brut annuel, et montrez de la souplesse selon l'ensemble du package.",
"exemple": "Pour ce type de poste dans la région, je vise entre [X] et [Y] euros bruts par an, selon le contenu du poste et les avantages.",
"cat": "Projet",
"attendus": [
"Une fourchette réaliste et préparée.",
"Du brut annuel.",
"Une ouverture à la discussion."
],
"relances": [
"Notre budget est en dessous. Qu'en pensez-vous ?"
]
},
{
"id": "g12",
"q": "Qu'est-ce qui vous différencie des autres candidats ?",
"but": "Voir si vous connaissez votre valeur ajoutée.",
"conseil": "Choisissez un ou deux atouts rares et utiles pour le poste (double compétence, expérience précise, langue, outil), avec une preuve.",
"exemple": "Ce qui me distingue, c'est [atout], que j'ai mis en pratique chez [expérience] : [résultat].",
"cat": "Personnalité",
"attendus": [
"Un atout précis et pertinent.",
"Une preuve concrète."
]
},
{
"id": "g13",
"q": "Avez-vous des questions à nous poser ?",
"but": "Mesurer votre intérêt réel pour le poste.",
"conseil": "Préparez deux ou trois questions sur les missions, l'équipe, les outils ou les prochaines étapes. Évitez de commencer par les congés ou le salaire.",
"exemple": "Comment se passeraient les premières semaines sur le poste ? Quels sont les plus gros défis de l'équipe en ce moment ? Quelle est la suite du processus de recrutement ?",
"cat": "Fin d'entretien",
"attendus": [
"Des questions préparées et pertinentes.",
"Une question sur la suite du processus."
]
},
{
"id": "gx1",
"type": "cas",
"titre": "Trois urgences en même temps",
"contexte": "Il est 9 heures. Votre responsable vous demande un document pour 11 heures, un client attend une réponse depuis hier, et un collègue absent vous a confié une tâche à rendre à midi.",
"q": "Comment organisez-vous votre matinée ?",
"but": "Évaluer votre capacité à prioriser et à communiquer.",
"conseil": "Raisonnez à voix haute : urgence, impact, durée de chaque tâche. Pensez à prévenir les personnes concernées.",
"exemple": "Je réponds d'abord au client en deux minutes pour le rassurer et lui donner un délai. Ensuite, je prépare le document de 11 heures, qui a l'échéance la plus proche. Je préviens tout de suite mon responsable que je dois aussi finir la tâche de mon collègue pour midi, au cas où il voudrait changer les priorités.",
"attendus": [
"Évaluer l'urgence et l'impact de chaque tâche.",
"Répondre vite au client, même pour donner un délai.",
"Traiter d'abord l'échéance la plus proche.",
"Prévenir le responsable s'il y a un risque de retard."
],
"relances": [
"Le document de 11 heures prend finalement deux heures. Que faites-vous ?",
"Le client rappelle, énervé, à 10 heures. Que lui dites-vous ?"
],
"cat": "Mise en situation"
},
{
"id": "gx2",
"type": "role",
"titre": "Une demande délicate",
"contexte": "Votre responsable vous demande de modifier une information dans un document envoyé à l'extérieur, pour présenter une situation plus favorable qu'en réalité.",
"q": "Que faites-vous ?",
"but": "Tester votre éthique et votre façon de dire non avec diplomatie.",
"conseil": "Restez respectueuse, cherchez d'abord à comprendre, proposez une alternative honnête, et sachez à qui vous adresser si la demande persiste.",
"exemple": "Je lui demande d'abord ce qu'il souhaite mettre en avant, car il y a peut-être une manière honnête de présenter la situation. Je lui explique calmement que je ne peux pas modifier une information exacte, et je propose une formulation qui donne le contexte. Si la demande persiste, j'en parle à la personne compétente dans l'entreprise.",
"attendus": [
"Chercher à comprendre l'objectif de la demande.",
"Refuser de modifier une information exacte.",
"Proposer une alternative honnête.",
"Savoir à qui s'adresser si la pression continue."
],
"relances": [
"Il insiste : « C'est moi qui décide. » Que répondez-vous ?"
],
"cat": "Éthique"
}
],
"familles": {
"Finance et comptabilité": [
{
"id": "fi1",
"q": "Quelles sont les grandes étapes d'une clôture mensuelle ?",
"but": "Vérifier votre connaissance du processus comptable.",
"conseil": "Citez les étapes dans l'ordre et montrez que vous savez travailler avec un calendrier serré.",
"exemple": "Je commence par m'assurer que toutes les factures et pièces sont saisies, puis je fais les rapprochements bancaires, le lettrage des comptes tiers, les provisions et charges à payer, les contrôles de cohérence, et enfin les états de reporting.",
"attendus": [
"Saisie complète des pièces.",
"Rapprochements bancaires.",
"Lettrage et justification des comptes.",
"Écritures d'inventaire (charges à payer, produits constatés d'avance, provisions).",
"Contrôles et reporting."
]
},
{
"id": "fi2",
"q": "À quoi sert un rapprochement bancaire et comment le faites-vous ?",
"but": "Vérifier une compétence de base indispensable.",
"conseil": "Expliquez l'objectif (concordance entre banque et comptabilité), la méthode et ce que vous faites des écarts.",
"exemple": "Je compare le relevé bancaire et le compte 512 ligne par ligne. Je pointe ce qui correspond, puis j'analyse les écarts : chèques non encaissés, frais bancaires non saisis, virements en attente. Je régularise ce qui doit l'être et je documente le reste.",
"attendus": [
"Comparer relevé et compte banque.",
"Identifier les opérations non pointées.",
"Expliquer et régulariser les écarts.",
"Documenter l'état de rapprochement."
]
},
{
"id": "fi3",
"q": "Quelle est la différence entre une charge et une immobilisation ?",
"but": "Tester vos bases comptables.",
"conseil": "Donnez la définition, le critère principal (durée d'utilisation au-delà d'un an, valeur significative) et un exemple de chaque.",
"exemple": "Une charge est consommée dans l'exercice, comme une fourniture de bureau. Une immobilisation sert durablement l'entreprise, plus d'un an, comme un ordinateur ou un véhicule : elle est inscrite à l'actif et amortie.",
"attendus": [
"Durée d'utilisation supérieure à un an.",
"Inscription à l'actif et amortissement.",
"Un exemple de chaque."
]
},
{
"id": "fi4",
"q": "Comment analysez-vous un écart entre le budget et le réalisé ?",
"but": "Évaluer votre sens de l'analyse.",
"conseil": "Décrivez une démarche : mesurer l'écart, distinguer effet volume et effet prix, trouver la cause avec les opérationnels, proposer une action.",
"exemple": "Je mesure l'écart en valeur et en pourcentage, je vérifie qu'il n'y a pas d'erreur d'imputation, puis je cherche la cause avec les services : volume, prix, événement ponctuel. Je présente ensuite l'explication et une recommandation.",
"attendus": [
"Mesurer l'écart.",
"Vérifier les erreurs d'imputation.",
"Chercher la cause avec les opérationnels.",
"Proposer une action corrective."
]
},
{
"id": "fi5",
"q": "Quels tableaux de bord avez-vous déjà construits, et avec quels outils ?",
"but": "Mesurer votre autonomie sur les outils.",
"conseil": "Citez un tableau de bord précis, à qui il servait, ses indicateurs, et l'outil utilisé (Excel, Power BI, ERP).",
"exemple": "J'ai construit un tableau de bord de suivi [sujet] sous [outil] pour [destinataire]. Il suivait [indicateurs] et se mettait à jour chaque [fréquence].",
"attendus": [
"Un exemple concret.",
"Les indicateurs suivis.",
"Les outils maîtrisés.",
"L'utilité pour la décision."
]
},
{
"id": "fi6",
"q": "Quelles fonctions Excel utilisez-vous le plus ?",
"but": "Vérifier votre niveau réel sur Excel.",
"conseil": "Citez les fonctions que vous maîtrisez vraiment et à quoi elles vous servent. Vous pourriez avoir un test.",
"exemple": "Les tableaux croisés dynamiques pour analyser, RECHERCHEX ou INDEX/EQUIV pour croiser des fichiers, SOMME.SI.ENS pour les totaux par critère, et la mise en forme conditionnelle pour repérer les anomalies.",
"attendus": [
"Tableaux croisés dynamiques.",
"Fonctions de recherche.",
"Fonctions conditionnelles.",
"Un usage concret pour chaque."
]
},
{
"id": "fi7",
"q": "Comment réduire les retards de paiement des clients ?",
"but": "Tester votre sens du recouvrement.",
"conseil": "Pensez prévention (conditions de paiement claires, facturation rapide), suivi (relances graduées) et analyse (DSO, clients à risque).",
"exemple": "Je facture rapidement et sans erreur, je mets en place des relances graduées avant et après l'échéance, je suis le DSO et la balance âgée, et j'alerte sur les clients à risque.",
"attendus": [
"Facturer vite et sans erreur.",
"Relances graduées.",
"Suivi du DSO et de la balance âgée.",
"Travail avec les commerciaux sur les clients à risque."
]
},
{
"id": "fi8",
"q": "Qu'est-ce que le BFR et pourquoi est-il important ?",
"but": "Vérifier vos notions de finance d'entreprise.",
"conseil": "Définissez-le simplement (stocks + créances clients − dettes fournisseurs) et expliquez son lien avec la trésorerie.",
"exemple": "Le besoin en fonds de roulement, c'est l'argent immobilisé par le cycle d'exploitation : stocks et créances clients, moins les dettes fournisseurs. Plus il augmente, plus la trésorerie est sous tension.",
"attendus": [
"La formule simplifiée.",
"Le lien avec la trésorerie.",
"Des leviers pour le réduire."
]
},
{
"id": "fic1",
"type": "cas",
"titre": "Un écart sur les frais de déplacement",
"contexte": "Vous suivez le budget d'un service. En mars, les frais de déplacement sont bien au-dessus du budget.",
"q": "Analysez la situation et dites ce que vous présentez à la direction.",
"but": "Évaluer votre méthode d'analyse d'écart.",
"conseil": "Calculez l'écart, regardez la tendance sur trois mois, cherchez la cause avant de conclure.",
"exemple": "Mars dépasse le budget de 4 200 euros, soit 70 %. Janvier et février étaient proches du budget, donc l'écart est ponctuel. Avant de conclure, je vérifie avec le service : salon professionnel, mission client, ou erreur d'imputation. Je présente l'écart avec sa cause et, s'il est ponctuel, une prévision révisée pour l'année.",
"attendus": [
"Calculer l'écart : 10 200 − 6 000 = 4 200 euros, soit + 70 %.",
"Voir que janvier et février sont proches du budget : l'écart est ponctuel.",
"Vérifier l'origine avec le service avant de conclure.",
"Proposer une explication et une prévision révisée."
],
"relances": [
"Le service répond que c'était un salon prévu mais oublié dans le budget. Que faites-vous ?",
"Comment éviter cette surprise l'an prochain ?"
],
"donnees": {
"titre": "Frais de déplacement (en euros)",
"colonnes": [
"Mois",
"Budget",
"Réalisé"
],
"lignes": [
[
"Janvier",
"6 000",
"5 800"
],
[
"Février",
"6 000",
"6 300"
],
[
"Mars",
"6 000",
"10 200"
]
]
}
},
{
"id": "fic2",
"type": "cas",
"titre": "Une facture qui ne correspond pas",
"contexte": "Vous recevez une facture fournisseur de 2 400 euros HT pour 100 cartouches à 24 euros. Le bon de commande indiquait 100 cartouches à 20 euros, et le bon de livraison mentionne 80 cartouches reçues.",
"q": "Que faites-vous de cette facture ?",
"but": "Vérifier votre rigueur de contrôle.",
"conseil": "Comparez commande, livraison et facture (le rapprochement à trois). Calculez le montant juste.",
"exemple": "Je ne valide pas la facture en l'état. La quantité facturée ne correspond pas à la livraison et le prix ne correspond pas à la commande. Le montant justifié est de 80 × 20 = 1 600 euros HT. Je contacte le fournisseur pour demander un avoir de 800 euros ou une facture corrigée, et je préviens l'acheteur.",
"attendus": [
"Comparer commande, livraison et facture.",
"Repérer l'écart de quantité (80 reçues, 100 facturées).",
"Repérer l'écart de prix (20 € commandé, 24 € facturé).",
"Calculer le montant juste : 1 600 € HT.",
"Bloquer le paiement et demander un avoir ou une facture corrigée."
],
"relances": [
"Le fournisseur dit que les 20 cartouches manquantes arrivent la semaine prochaine. Que faites-vous ?",
"La facture est à échéance demain. Payez-vous ?"
],
"donnees": {
"titre": "Documents reçus",
"colonnes": [
"Document",
"Quantité",
"Prix unitaire HT"
],
"lignes": [
[
"Bon de commande",
"100",
"20 €"
],
[
"Bon de livraison",
"80",
"—"
],
[
"Facture",
"100",
"24 €"
]
]
}
},
{
"id": "fir1",
"type": "role",
"titre": "Un responsable qui conteste vos chiffres",
"contexte": "Vous présentez un écart de budget. Le responsable du service vous coupe : « Vos chiffres sont faux, on n'a jamais dépensé autant. »",
"q": "Jouez la scène : que lui répondez-vous ?",
"but": "Évaluer votre calme et votre capacité à argumenter avec des faits.",
"conseil": "Restez calme, ne vous braquez pas, proposez de vérifier ensemble les pièces.",
"exemple": "Je comprends votre surprise. Je vous propose de regarder ensemble le détail des écritures : je les ai ici. S'il y a une erreur d'imputation, je la corrigerai tout de suite. Sinon, cela nous aidera à comprendre d'où vient l'écart.",
"attendus": [
"Rester calme et respectueuse.",
"Proposer de vérifier ensemble le détail.",
"Accepter de corriger s'il y a une erreur.",
"Revenir aux faits et à l'objectif commun."
],
"relances": [
"Il refuse : « Je n'ai pas le temps. » Que faites-vous ?"
]
}
],
"Commerce et vente": [
{
"id": "co1",
"q": "Comment préparez-vous un rendez-vous avec un nouveau client ?",
"but": "Vérifier votre méthode commerciale.",
"conseil": "Parlez de la recherche d'informations, des objectifs du rendez-vous, des questions à poser et des objections probables.",
"exemple": "Je me renseigne sur l'entreprise et son actualité, je fixe un objectif clair pour le rendez-vous, je prépare mes questions pour comprendre ses besoins et les objections possibles avec mes réponses.",
"attendus": [
"Recherche sur le client.",
"Objectif du rendez-vous.",
"Questions de découverte.",
"Préparation des objections."
]
},
{
"id": "co2",
"q": "Quelles sont les étapes d'une vente ?",
"but": "Tester votre maîtrise du cycle de vente.",
"conseil": "Citez les étapes et insistez sur la découverte des besoins, souvent négligée.",
"exemple": "Prise de contact, découverte des besoins avec des questions ouvertes, reformulation, argumentation adaptée aux besoins, traitement des objections, conclusion, puis suivi après la vente.",
"attendus": [
"Prise de contact.",
"Découverte des besoins et reformulation.",
"Argumentation adaptée.",
"Traitement des objections.",
"Conclusion et suivi."
]
},
{
"id": "co3",
"q": "Un client vous dit « c'est trop cher ». Que répondez-vous ?",
"but": "Évaluer votre gestion des objections.",
"conseil": "Ne baissez pas le prix tout de suite. Creusez l'objection, remettez la valeur en avant, comparez au coût de ne rien faire.",
"exemple": "Je lui demande ce qu'il compare : un autre devis, un budget ? Puis je rappelle ce que le produit lui apporte par rapport à son besoin, et je cherche une solution : autre formule, étalement, quantité.",
"attendus": [
"Ne pas céder immédiatement sur le prix.",
"Comprendre la vraie raison de l'objection.",
"Revaloriser le produit par rapport au besoin.",
"Proposer une alternative."
]
},
{
"id": "co4",
"q": "Quels indicateurs suivez-vous pour piloter votre activité commerciale ?",
"but": "Vérifier votre sens du résultat.",
"conseil": "Citez des indicateurs concrets : chiffre d'affaires, panier moyen, taux de transformation, nombre de rendez-vous, marge.",
"exemple": "Je suis mon chiffre d'affaires par rapport à l'objectif, mon taux de transformation, le panier moyen, le nombre de rendez-vous et la marge par vente.",
"attendus": [
"Chiffre d'affaires et objectif.",
"Taux de transformation.",
"Panier moyen ou marge.",
"Indicateurs d'activité (rendez-vous, appels)."
]
},
{
"id": "co5",
"q": "Parlez-moi d'une vente difficile que vous avez réussie.",
"but": "Voir votre persévérance et votre méthode.",
"conseil": "Méthode STAR, avec ce qui rendait la vente difficile et ce que vous avez fait de différent.",
"exemple": "",
"attendus": [
"Une difficulté réelle.",
"Vos actions précises.",
"Le résultat obtenu."
]
},
{
"id": "co6",
"q": "Comment fidélisez-vous vos clients ?",
"but": "Évaluer votre vision de la relation client à long terme.",
"conseil": "Suivi après-vente, écoute, conseils personnalisés, offres adaptées, réactivité en cas de problème.",
"exemple": "Je rappelle le client après l'achat pour vérifier sa satisfaction, je reste disponible, je lui propose ce qui correspond vraiment à ses besoins et je règle vite les problèmes.",
"attendus": [
"Suivi après la vente.",
"Personnalisation.",
"Réactivité en cas de problème."
]
},
{
"id": "co7",
"q": "Comment réagissez-vous si vous n'atteignez pas votre objectif du mois ?",
"but": "Tester votre rapport à la pression du résultat.",
"conseil": "Montrez que vous analysez, que vous ajustez et que vous restez motivée.",
"exemple": "J'analyse où j'ai perdu des ventes, j'en parle avec mon responsable, et j'ajuste mon plan pour le mois suivant : plus de prospection, meilleure préparation, relances.",
"attendus": [
"Analyser les causes.",
"En parler avec le responsable.",
"Un plan d'action concret."
]
},
{
"id": "co8",
"q": "Que savez-vous de nos produits et de nos concurrents ?",
"but": "Vérifier que vous avez préparé l'entretien.",
"conseil": "Citez deux produits ou services de {entreprise}, un atout par rapport à la concurrence et un ou deux concurrents.",
"exemple": "",
"attendus": [
"Connaissance des produits.",
"Connaissance des concurrents.",
"Un atout différenciant."
]
},
{
"id": "coc1",
"type": "cas",
"titre": "Une boutique en baisse",
"contexte": "Vous reprenez un point de vente. Voici ses résultats du dernier trimestre.",
"q": "Analysez ces chiffres et proposez vos premières actions.",
"but": "Évaluer votre analyse commerciale.",
"conseil": "Calculez le panier moyen et le taux de transformation, puis voyez ce qui baisse vraiment.",
"exemple": "La fréquentation est stable, mais le taux de transformation baisse : de 25 % à 20 %. Le panier moyen baisse aussi, de 40 à 36 euros. Le problème vient donc de la vente en magasin, pas du trafic. Je travaillerais l'accueil, la découverte des besoins et la vente additionnelle avec l'équipe.",
"attendus": [
"Calculer le taux de transformation (ventes ÷ visiteurs) : 25 %, 22 %, 20 %.",
"Calculer le panier moyen : 40 €, 38 €, 36 €.",
"Voir que le trafic est stable : le problème vient de la vente.",
"Proposer des actions sur l'accueil, la découverte et la vente additionnelle."
],
"relances": [
"Comment impliquez-vous l'équipe ?",
"Quel objectif vous fixez-vous pour le mois prochain ?"
],
"donnees": {
"titre": "Résultats du trimestre",
"colonnes": [
"Mois",
"Visiteurs",
"Ventes",
"Chiffre d'affaires"
],
"lignes": [
[
"Mois 1",
"2 000",
"500",
"20 000 €"
],
[
"Mois 2",
"2 000",
"440",
"16 720 €"
],
[
"Mois 3",
"2 000",
"400",
"14 400 €"
]
]
}
},
{
"id": "coc2",
"type": "cas",
"titre": "Une remise demandée",
"contexte": "Un client important demande 15 % de remise sur une commande de 10 000 euros, sinon il va chez un concurrent. Votre marge habituelle est de 25 %.",
"q": "Que faites-vous ?",
"but": "Tester votre sens de la négociation et de la marge.",
"conseil": "Calculez l'impact sur la marge. Ne donnez rien sans contrepartie.",
"exemple": "Une remise de 15 % ferait passer la marge de 2 500 à 1 000 euros : elle serait divisée par 2,5. Je ne l'accorde pas telle quelle. Je cherche à comprendre l'offre concurrente, puis je propose une remise plus faible contre une contrepartie : engagement sur plusieurs commandes, paiement plus rapide ou volume plus important.",
"attendus": [
"Calculer la marge : 2 500 € avant, 1 000 € après remise.",
"Ne pas céder sans contrepartie.",
"Comprendre l'offre concurrente.",
"Proposer une remise limitée contre un engagement."
],
"relances": [
"Le client refuse toute contrepartie. Que faites-vous ?"
]
},
{
"id": "cor1",
"type": "role",
"titre": "Un client mécontent en magasin",
"contexte": "Un client revient avec un produit en panne au bout de trois semaines. Il est énervé et parle fort devant les autres clients.",
"q": "Jouez la scène : comment le prenez-vous en charge ?",
"but": "Évaluer votre gestion d'un client mécontent.",
"conseil": "Écoutez sans couper, montrez que vous comprenez, isolez la discussion si possible, proposez une solution concrète.",
"exemple": "Je comprends que ce soit frustrant, votre produit devrait fonctionner. Venez, nous allons regarder ça ensemble. Je vérifie la garantie et je vous propose un échange ou une réparation tout de suite.",
"attendus": [
"Écouter sans interrompre.",
"Montrer de l'empathie.",
"Isoler la discussion des autres clients.",
"Proposer une solution concrète et rapide."
],
"relances": [
"Il exige un remboursement, mais la politique du magasin prévoit seulement un échange. Que dites-vous ?"
]
}
],
"Administratif et RH": [
{
"id": "ad1",
"q": "Comment organisez-vous votre travail et vos priorités au quotidien ?",
"but": "Vérifier votre organisation.",
"conseil": "Décrivez vos outils (liste de tâches, agenda partagé, classement) et votre façon de prioriser.",
"exemple": "Je commence la journée par ma liste de tâches classées par urgence, je bloque des moments pour le traitement de fond, et je tiens mon agenda à jour. Je classe les documents tout de suite pour les retrouver facilement.",
"attendus": [
"Une méthode de priorisation.",
"Des outils concrets.",
"Un classement rigoureux."
]
},
{
"id": "ad2",
"q": "Quels logiciels de bureautique et de gestion maîtrisez-vous ?",
"but": "Mesurer votre autonomie.",
"conseil": "Soyez honnête sur votre niveau. Citez des usages concrets (publipostage, tableaux, agenda partagé, logiciel de paie ou de GRH).",
"exemple": "",
"attendus": [
"Pack Office et niveau réel.",
"Outils de gestion utilisés.",
"Exemples d'usage."
]
},
{
"id": "ad3",
"q": "Comment gérez-vous des informations confidentielles ?",
"but": "Tester votre discrétion.",
"conseil": "Parlez de discrétion, de rangement sécurisé, de partage limité aux personnes autorisées, et du RGPD pour les données personnelles.",
"exemple": "Je ne partage les informations qu'avec les personnes autorisées, je verrouille mon poste, je range les documents sensibles et je respecte les règles du RGPD sur les données personnelles.",
"attendus": [
"Discrétion.",
"Accès limité.",
"Sécurité des documents.",
"Respect du RGPD."
]
},
{
"id": "ad4",
"q": "Quelles sont les étapes d'un recrutement ?",
"but": "Vérifier vos bases RH.",
"conseil": "Citez le processus de bout en bout, jusqu'à l'intégration.",
"exemple": "Analyse du besoin et fiche de poste, diffusion de l'offre, tri des candidatures, entretiens, choix et proposition, préparation de l'arrivée, puis intégration et suivi de la période d'essai.",
"attendus": [
"Définition du besoin.",
"Diffusion et tri.",
"Entretiens et décision.",
"Intégration."
]
},
{
"id": "ad5",
"q": "Comment réussir l'intégration d'un nouveau salarié ?",
"but": "Évaluer votre sens de l'accueil.",
"conseil": "Parlez de préparation avant l'arrivée, d'accueil le premier jour, de parrainage et de points de suivi.",
"exemple": "Je prépare son poste et ses accès avant son arrivée, j'organise un accueil le premier jour avec une présentation de l'équipe, je propose un référent, et je fais des points réguliers pendant la période d'essai.",
"attendus": [
"Préparation avant l'arrivée.",
"Accueil le premier jour.",
"Un référent.",
"Suivi régulier."
]
},
{
"id": "ad6",
"q": "Quelles sont les principales mentions d'un contrat de travail ?",
"but": "Tester vos connaissances en droit du travail.",
"conseil": "Citez les éléments essentiels : identité des parties, poste, date de début, durée du travail, rémunération, lieu, période d'essai, convention collective.",
"exemple": "",
"attendus": [
"Identité des parties et poste.",
"Rémunération et durée du travail.",
"Date de début et période d'essai.",
"Convention collective applicable."
]
},
{
"id": "ad7",
"q": "Comment gérez-vous un appel ou un mail urgent quand vous êtes déjà débordée ?",
"but": "Évaluer votre gestion des interruptions.",
"conseil": "Montrez que vous évaluez vite l'urgence, que vous répondez au moins pour donner un délai, et que vous ne laissez rien tomber.",
"exemple": "",
"attendus": [
"Évaluer l'urgence réelle.",
"Répondre au moins pour donner un délai.",
"Noter la demande pour ne rien oublier."
]
},
{
"id": "ad8",
"q": "Quels éléments variables de paie avez-vous déjà gérés ?",
"but": "Vérifier votre expérience en paie ou administration du personnel.",
"conseil": "Citez absences, congés, heures supplémentaires, primes, entrées et sorties, et votre rigueur dans la transmission.",
"exemple": "",
"attendus": [
"Absences et congés.",
"Heures supplémentaires et primes.",
"Entrées et sorties.",
"Contrôle avant transmission."
]
},
{
"id": "adc1",
"type": "cas",
"titre": "Un planning de congés impossible",
"contexte": "Trois salariés d'une équipe de quatre demandent la même semaine de congés en août. Le service doit garder au moins deux personnes.",
"q": "Comment traitez-vous ces demandes ?",
"but": "Évaluer votre équité et votre sens de l'organisation.",
"conseil": "Appuyez-vous sur des règles claires (ordre des départs, ancienneté, situation familiale, congés de l'an passé) et sur le dialogue.",
"exemple": "Je vérifie d'abord les règles de l'entreprise sur l'ordre des départs. Je regarde qui a eu la priorité l'an dernier, et je propose aux personnes concernées de trouver un arrangement ensemble. Si personne ne bouge, j'applique les critères de façon transparente, et je fais valider par le responsable.",
"attendus": [
"Vérifier les règles internes et légales.",
"Garantir le minimum de deux personnes.",
"Chercher d'abord un accord entre salariés.",
"Appliquer des critères transparents et faire valider."
],
"relances": [
"Un salarié vous accuse de favoritisme. Que répondez-vous ?"
]
},
{
"id": "adc2",
"type": "cas",
"titre": "Un dossier incomplet avant l'arrivée",
"contexte": "Un nouveau salarié arrive lundi. Vendredi, il manque son relevé d'identité bancaire, sa carte vitale et la signature de son contrat.",
"q": "Que faites-vous ?",
"but": "Tester votre rigueur administrative.",
"conseil": "Priorisez : ce qui bloque légalement (contrat, déclaration préalable à l'embauche) passe en premier.",
"exemple": "Je vérifie d'abord que la déclaration préalable à l'embauche est faite, car elle est obligatoire avant l'arrivée. Je contacte le salarié aujourd'hui pour lui envoyer le contrat à signer et lui demander les pièces manquantes, et je prévois de récupérer le tout lundi matin. Je préviens le service paie.",
"attendus": [
"Vérifier la déclaration préalable à l'embauche.",
"Faire signer le contrat au plus tôt.",
"Relancer le salarié pour les pièces.",
"Prévenir la paie."
],
"relances": [
"Le salarié ne répond pas avant lundi. Que faites-vous ?"
]
},
{
"id": "adr1",
"type": "role",
"titre": "Un salarié en colère à l'accueil RH",
"contexte": "Un salarié arrive à votre bureau, furieux : sa paie de ce mois-ci est plus faible que d'habitude et il a un loyer à payer.",
"q": "Jouez la scène.",
"but": "Évaluer votre écoute et votre sens de la solution.",
"conseil": "Écoutez, rassurez, vérifiez les faits, donnez un délai précis de réponse.",
"exemple": "Je comprends que ce soit inquiétant. Asseyez-vous, nous allons regarder votre bulletin ensemble. Je vois une absence déduite : je vérifie tout de suite avec la paie et je vous rappelle avant ce soir. S'il y a une erreur, nous ferons un acompte.",
"attendus": [
"Écouter et rassurer.",
"Vérifier le bulletin avec lui.",
"Donner un délai précis.",
"Proposer une solution s'il y a une erreur (acompte)."
],
"relances": [
"Il s'avère que c'est une erreur de la paie. Que faites-vous ?"
]
}
],
"Informatique et numérique": [
{
"id": "in1",
"q": "Décrivez un projet technique dont vous êtes fière, et votre rôle précis.",
"but": "Évaluer votre niveau réel et votre contribution.",
"conseil": "Contexte, technologies, votre part du travail, difficultés, résultat. Soyez précise sur ce que vous avez fait vous-même.",
"exemple": "",
"attendus": [
"Le contexte et l'objectif.",
"Les technologies utilisées.",
"Votre contribution personnelle.",
"Une difficulté résolue.",
"Le résultat."
]
},
{
"id": "in2",
"q": "Comment procédez-vous face à un bug que vous ne comprenez pas ?",
"but": "Tester votre méthode de résolution de problème.",
"conseil": "Reproduire, isoler, lire les journaux, faire des hypothèses, tester, puis documenter.",
"exemple": "Je reproduis d'abord le bug, je l'isole en réduisant le cas, je lis les journaux et les messages d'erreur, je fais une hypothèse que je teste, et une fois corrigé, j'ajoute un test et je documente.",
"attendus": [
"Reproduire le problème.",
"Isoler et lire les journaux.",
"Tester des hypothèses une à une.",
"Corriger, tester et documenter."
]
},
{
"id": "in3",
"q": "Comment expliquez-vous un sujet technique à une personne non technique ?",
"but": "Évaluer votre communication.",
"conseil": "Utilisez une analogie, partez de son besoin, évitez le jargon, vérifiez la compréhension.",
"exemple": "",
"attendus": [
"Partir du besoin de la personne.",
"Éviter le jargon.",
"Une analogie.",
"Vérifier la compréhension."
]
},
{
"id": "in4",
"q": "Comment vous tenez-vous à jour dans votre domaine ?",
"but": "Mesurer votre curiosité.",
"conseil": "Citez des sources précises : documentation, veille, communautés, projets personnels, formations.",
"exemple": "",
"attendus": [
"Des sources précises.",
"Une pratique régulière.",
"Un exemple d'apprentissage récent."
]
},
{
"id": "in5",
"q": "Quelles bonnes pratiques de sécurité appliquez-vous ?",
"but": "Vérifier votre sensibilité à la cybersécurité.",
"conseil": "Mots de passe et double authentification, mises à jour, moindre privilège, sauvegardes, vigilance face au hameçonnage, données personnelles.",
"exemple": "",
"attendus": [
"Authentification forte.",
"Mises à jour.",
"Principe du moindre privilège.",
"Sauvegardes.",
"Vigilance face au hameçonnage."
]
},
{
"id": "in6",
"q": "Comment travaillez-vous en équipe sur un même projet ?",
"but": "Évaluer vos méthodes de travail.",
"conseil": "Parlez des outils (gestion de versions, tickets), des méthodes (agile, points réguliers), de la revue de code ou de la documentation.",
"exemple": "",
"attendus": [
"Outils de travail collaboratif.",
"Méthode d'organisation.",
"Communication et documentation."
]
},
{
"id": "in7",
"q": "Un utilisateur vous signale que « rien ne marche ». Que faites-vous ?",
"but": "Tester votre approche du support.",
"conseil": "Rassurez, posez des questions précises (quoi, depuis quand, message d'erreur, qui est touché), priorisez selon l'impact.",
"exemple": "",
"attendus": [
"Rassurer l'utilisateur.",
"Questions précises pour qualifier.",
"Évaluer l'impact.",
"Tenir l'utilisateur informé."
]
},
{
"id": "in8",
"q": "Quel est votre langage ou outil préféré, et quelles sont ses limites ?",
"but": "Mesurer votre recul technique.",
"conseil": "Montrez que vous connaissez ses forces et ses faiblesses, et que vous savez choisir l'outil adapté au besoin.",
"exemple": "",
"attendus": [
"Forces de l'outil.",
"Limites réelles.",
"Choix selon le besoin."
]
},
{
"id": "inc1",
"type": "cas",
"titre": "Une panne en production",
"contexte": "Il est 17 heures. Le site de vente en ligne de l'entreprise affiche une erreur pour une partie des clients depuis 20 minutes. Une mise à jour a été déployée à 16 h 30.",
"q": "Que faites-vous, dans l'ordre ?",
"but": "Évaluer votre gestion d'incident.",
"conseil": "Priorité : rétablir le service, puis comprendre. Communiquez pendant tout l'incident.",
"exemple": "Je préviens l'équipe et le responsable, je vérifie les journaux et je regarde si l'erreur coïncide avec la mise à jour de 16 h 30. Si c'est le cas, je propose un retour à la version précédente pour rétablir le service rapidement. Ensuite, j'analyse la cause, je corrige, je teste, et je rédige un compte rendu.",
"attendus": [
"Prévenir l'équipe et informer pendant l'incident.",
"Faire le lien avec la mise à jour de 16 h 30.",
"Rétablir d'abord le service (retour arrière).",
"Analyser la cause et corriger ensuite.",
"Rédiger un compte rendu et éviter la récidive."
],
"relances": [
"Le retour arrière n'est pas possible. Que faites-vous ?",
"Que mettez-vous en place pour éviter que cela se reproduise ?"
]
},
{
"id": "inc2",
"type": "cas",
"titre": "Trop de demandes en même temps",
"contexte": "Vous recevez en une matinée : une demande de nouvelle fonction du directeur commercial, trois tickets de bugs mineurs et un bug bloquant pour la facturation.",
"q": "Comment priorisez-vous ?",
"but": "Tester votre priorisation selon l'impact.",
"conseil": "Classez selon l'impact sur l'activité et l'urgence. Communiquez sur les délais.",
"exemple": "Le bug bloquant de facturation passe en premier, car il empêche l'entreprise d'encaisser. Ensuite, je planifie la demande du directeur avec lui pour bien comprendre le besoin et fixer un délai. Les bugs mineurs sont traités après, ou regroupés.",
"attendus": [
"Traiter d'abord le bug bloquant (impact financier).",
"Clarifier la demande de nouvelle fonction et fixer un délai.",
"Regrouper les bugs mineurs.",
"Informer chacun des délais."
],
"relances": [
"Le directeur commercial insiste pour passer en premier. Que lui dites-vous ?"
]
},
{
"id": "inr1",
"type": "role",
"titre": "Un client qui veut tout, tout de suite",
"contexte": "Un client exige une fonctionnalité complexe pour la semaine prochaine. Votre estimation est de quatre semaines.",
"q": "Jouez la scène : que lui répondez-vous ?",
"but": "Évaluer votre capacité à négocier un périmètre.",
"conseil": "Ne promettez pas l'impossible. Comprenez le besoin réel et proposez une première version réduite.",
"exemple": "Je comprends que ce soit important pour vous. Qu'est-ce qui doit absolument fonctionner la semaine prochaine ? Je vous propose une première version avec l'essentiel dans une semaine, puis le reste en trois semaines.",
"attendus": [
"Ne pas promettre un délai irréaliste.",
"Comprendre le besoin prioritaire.",
"Proposer une version réduite rapide.",
"Fixer un calendrier clair pour la suite."
],
"relances": [
"Il menace d'aller voir un concurrent. Que répondez-vous ?"
]
}
],
"Santé et social": [
{
"id": "sa1",
"q": "Pourquoi avez-vous choisi ce métier d'accompagnement ou de soin ?",
"but": "Comprendre votre motivation profonde.",
"conseil": "Soyez sincère, appuyez-vous sur une expérience vécue, montrez que vous connaissez aussi les difficultés du métier.",
"exemple": "",
"attendus": [
"Une motivation sincère.",
"Une expérience qui l'illustre.",
"Conscience des difficultés du métier."
]
},
{
"id": "sa2",
"q": "Comment gérez-vous la fatigue émotionnelle ?",
"but": "Vérifier votre équilibre et votre capacité à durer.",
"conseil": "Parlez de la juste distance, de l'échange en équipe, de l'analyse de pratiques et de votre équilibre personnel.",
"exemple": "",
"attendus": [
"Juste distance professionnelle.",
"Échanges en équipe.",
"Ressources (analyse de pratiques, supervision).",
"Équilibre personnel."
]
},
{
"id": "sa3",
"q": "Qu'est-ce que le secret professionnel pour vous ?",
"but": "Tester votre éthique.",
"conseil": "Définissez-le, citez le partage d'informations strictement nécessaire avec l'équipe, et les situations où la loi impose de signaler.",
"exemple": "",
"attendus": [
"Ne pas divulguer les informations confiées.",
"Partage limité au strict nécessaire avec l'équipe.",
"Obligation de signaler les situations de danger."
]
},
{
"id": "sa4",
"q": "Comment respectez-vous l'autonomie et la dignité de la personne accompagnée ?",
"but": "Évaluer votre posture professionnelle.",
"conseil": "Donnez des exemples concrets : demander l'avis, laisser faire ce que la personne peut faire, respecter l'intimité.",
"exemple": "",
"attendus": [
"Demander l'avis de la personne.",
"Favoriser ce qu'elle peut faire seule.",
"Respecter son intimité et ses choix."
]
},
{
"id": "sa5",
"q": "Comment transmettez-vous les informations à l'équipe ?",
"but": "Vérifier la qualité de vos transmissions.",
"conseil": "Transmissions écrites et orales, claires, factuelles, datées, centrées sur ce qui est utile pour la suite.",
"exemple": "",
"attendus": [
"Transmissions écrites et orales.",
"Faits précis et datés.",
"Informations utiles pour la continuité."
]
},
{
"id": "sa6",
"q": "Comment réagissez-vous face à une personne agressive ?",
"but": "Tester votre gestion des situations de tension.",
"conseil": "Restez calme, assurez la sécurité, écoutez, cherchez la cause, passez le relais si besoin.",
"exemple": "",
"attendus": [
"Assurer la sécurité de tous.",
"Rester calme et écouter.",
"Chercher la cause.",
"Demander de l'aide si besoin."
]
},
{
"id": "sa7",
"q": "Comment travaillez-vous avec les familles ?",
"but": "Évaluer votre sens du partenariat.",
"conseil": "Écoute, information claire dans le respect du secret, implication dans le projet de la personne, gestion des désaccords.",
"exemple": "",
"attendus": [
"Écoute des familles.",
"Information dans le respect du secret.",
"Implication dans le projet."
]
},
{
"id": "sa8",
"q": "Qu'est-ce qu'un projet personnalisé et comment y contribuez-vous ?",
"but": "Vérifier vos connaissances du secteur.",
"conseil": "Expliquez qu'il est construit avec la personne, à partir de ses besoins et de ses souhaits, et réévalué régulièrement.",
"exemple": "",
"attendus": [
"Construit avec la personne.",
"À partir de ses besoins et souhaits.",
"Objectifs concrets.",
"Réévaluation régulière."
]
},
{
"id": "sac1",
"type": "cas",
"titre": "Une personne qui refuse un soin ou une aide",
"contexte": "Une personne âgée que vous accompagnez refuse la toilette ce matin et vous demande de partir.",
"q": "Que faites-vous ?",
"but": "Évaluer votre respect du consentement et votre sens de la solution.",
"conseil": "Respectez le refus, cherchez à comprendre, proposez autrement ou plus tard, transmettez à l'équipe.",
"exemple": "Je respecte son refus et je ne la force pas. Je lui demande calmement ce qui ne va pas : douleur, fatigue, pudeur. Je propose de revenir un peu plus tard ou de faire autrement. Je transmets l'information à l'équipe, surtout si le refus se répète.",
"attendus": [
"Respecter le refus, ne pas forcer.",
"Chercher à comprendre la raison.",
"Proposer une alternative ou un autre moment.",
"Transmettre à l'équipe."
],
"relances": [
"Le refus dure depuis trois jours. Que faites-vous ?"
]
},
{
"id": "sac2",
"type": "cas",
"titre": "Un signe inquiétant",
"contexte": "En visite à domicile, vous remarquez des bleus sur les bras d'une personne. Elle vous dit qu'elle est tombée, mais elle semble mal à l'aise devant son proche.",
"q": "Que faites-vous ?",
"but": "Tester votre vigilance et le respect des procédures.",
"conseil": "Ne jugez pas, observez, notez les faits, informez votre responsable selon la procédure de l'établissement.",
"exemple": "Je ne pose pas de diagnostic et je n'accuse personne. J'observe et je note les faits précisément. J'essaie de parler à la personne seule, avec bienveillance. J'informe ma responsable le jour même, selon la procédure en place, pour qu'une évaluation soit faite.",
"attendus": [
"Ne pas juger ni accuser.",
"Noter les faits précisément.",
"Parler à la personne seule si possible.",
"Informer la responsable selon la procédure, le jour même."
],
"relances": [
"Votre responsable n'est pas joignable. Que faites-vous ?"
]
},
{
"id": "sar1",
"type": "role",
"titre": "Une famille mécontente",
"contexte": "La fille d'une personne accueillie vous interpelle dans le couloir : « Ma mère n'est jamais habillée correctement, vous ne faites pas votre travail ! »",
"q": "Jouez la scène.",
"but": "Évaluer votre calme et votre sens du dialogue.",
"conseil": "Écoutez, ne vous justifiez pas tout de suite, proposez un échange au calme, cherchez une solution.",
"exemple": "Je comprends votre inquiétude, c'est important pour nous aussi. Je vous propose qu'on en parle au calme dans le bureau. Dites-moi ce que vous avez remarqué, et nous verrons ensemble ce que nous pouvons améliorer, avec l'équipe.",
"attendus": [
"Écouter sans se justifier immédiatement.",
"Proposer un lieu calme.",
"Recueillir des faits précis.",
"Chercher une solution avec l'équipe."
],
"relances": [
"Elle menace de porter plainte. Que répondez-vous ?"
]
}
],
"Logistique et transport": [
{
"id": "lo1",
"q": "Quelles sont les étapes du traitement d'une commande en entrepôt ?",
"but": "Vérifier votre connaissance du flux logistique.",
"conseil": "Réception, contrôle, stockage, préparation, emballage, expédition, et suivi informatique à chaque étape.",
"exemple": "",
"attendus": [
"Réception et contrôle.",
"Stockage et suivi des emplacements.",
"Préparation et contrôle de commande.",
"Emballage et expédition.",
"Traçabilité informatique."
]
},
{
"id": "lo2",
"q": "Comment éviter les erreurs de préparation ?",
"but": "Tester votre rigueur.",
"conseil": "Double contrôle, scanner, ordre de préparation logique, rangement clair, signaler les anomalies.",
"exemple": "",
"attendus": [
"Utiliser le scanner et vérifier les références.",
"Contrôler avant l'emballage.",
"Signaler les écarts de stock."
]
},
{
"id": "lo3",
"q": "Quelles règles de sécurité appliquez-vous dans un entrepôt ?",
"but": "Vérifier votre culture sécurité.",
"conseil": "Équipements de protection, circulation des engins, gestes et postures, charges, CACES si concerné.",
"exemple": "",
"attendus": [
"Équipements de protection individuelle.",
"Respect des zones de circulation.",
"Gestes et postures.",
"Habilitations (CACES)."
]
},
{
"id": "lo4",
"q": "Qu'est-ce qu'un inventaire et pourquoi est-il important ?",
"but": "Tester vos bases en gestion des stocks.",
"conseil": "Expliquez l'écart entre stock théorique et réel, et ses conséquences (ruptures, erreurs de commande, pertes).",
"exemple": "",
"attendus": [
"Comparer stock théorique et stock réel.",
"Analyser les écarts.",
"Éviter ruptures et pertes."
]
},
{
"id": "lo5",
"q": "Quels indicateurs logistiques connaissez-vous ?",
"but": "Mesurer votre sens de la performance.",
"conseil": "Taux de service, taux d'erreur, délais de livraison, productivité (lignes par heure), taux de rupture.",
"exemple": "",
"attendus": [
"Taux de service.",
"Taux d'erreur.",
"Délais de livraison.",
"Productivité."
]
},
{
"id": "lo6",
"q": "Comment réagissez-vous à un retard de livraison ?",
"but": "Évaluer votre réactivité.",
"conseil": "Informer le client tôt, chercher une solution alternative, comprendre la cause pour éviter la récidive.",
"exemple": "",
"attendus": [
"Informer rapidement le client.",
"Chercher une solution alternative.",
"Analyser la cause."
]
},
{
"id": "lo7",
"q": "Quels logiciels ou outils avez-vous utilisés (WMS, scanner, ERP, tableur) ?",
"but": "Vérifier votre autonomie sur les outils.",
"conseil": "Citez les outils, ce que vous y faisiez et votre niveau.",
"exemple": "",
"attendus": [
"Outils utilisés.",
"Usages concrets."
]
},
{
"id": "lo8",
"q": "Comment organisez-vous une tournée de livraison ?",
"but": "Tester votre sens de l'organisation (transport).",
"conseil": "Ordre des arrêts, créneaux clients, chargement dans l'ordre inverse, temps de conduite et de repos, imprévus.",
"exemple": "",
"attendus": [
"Optimiser l'ordre des arrêts.",
"Respecter les créneaux.",
"Charger dans l'ordre inverse.",
"Respecter la réglementation des temps de conduite."
]
},
{
"id": "loc1",
"type": "cas",
"titre": "Un écart d'inventaire",
"contexte": "Lors de l'inventaire, vous constatez des écarts sur trois références.",
"q": "Analysez ces écarts et dites ce que vous faites.",
"but": "Évaluer votre rigueur et votre méthode d'enquête.",
"conseil": "Calculez les écarts, recomptez avant de conclure, cherchez les causes possibles.",
"exemple": "La référence A manque de 30 unités, la B a 5 unités en trop, la C est juste. Avant de corriger, je recompte A et B. Si l'écart se confirme, je cherche les causes : erreur de réception, de préparation, mauvais emplacement, casse non déclarée. Je fais corriger le stock et je signale la situation à mon responsable.",
"attendus": [
"Calculer les écarts : A −30, B +5, C 0.",
"Recompter avant de conclure.",
"Chercher les causes (réception, préparation, emplacement, casse).",
"Corriger le stock et alerter le responsable."
],
"relances": [
"L'écart sur A revient chaque mois. Que proposez-vous ?"
],
"donnees": {
"titre": "Inventaire",
"colonnes": [
"Référence",
"Stock informatique",
"Stock compté"
],
"lignes": [
[
"A",
"250",
"220"
],
[
"B",
"80",
"85"
],
[
"C",
"120",
"120"
]
]
}
},
{
"id": "loc2",
"type": "cas",
"titre": "Un camion en retard",
"contexte": "Le camion qui doit livrer un client prioritaire à 14 heures est bloqué par une panne à 50 km. Il est 12 heures.",
"q": "Que faites-vous ?",
"but": "Tester votre réactivité et votre communication.",
"conseil": "Informez tout de suite, cherchez une solution de secours, documentez.",
"exemple": "Je préviens immédiatement le client et mon responsable, avec une nouvelle heure estimée. Je cherche une solution : un autre véhicule disponible, un transporteur de secours, ou un transfert de la marchandise. Je note l'incident pour le suivi.",
"attendus": [
"Prévenir immédiatement le client et le responsable.",
"Donner une nouvelle estimation réaliste.",
"Chercher une solution de secours.",
"Tracer l'incident."
],
"relances": [
"Le client menace d'annuler sa commande. Que lui dites-vous ?"
]
},
{
"id": "lor1",
"type": "role",
"titre": "Un collègue qui ne respecte pas la sécurité",
"contexte": "Vous voyez un collègue conduire un chariot élévateur trop vite dans une allée piétonne.",
"q": "Jouez la scène.",
"but": "Évaluer votre courage et votre diplomatie.",
"conseil": "Intervenez calmement, rappelez la règle, sans humilier. Si ça continue, prévenez le responsable.",
"exemple": "Je l'interpelle calmement quand il s'arrête : « Attention, il y a des piétons dans cette allée, si quelqu'un sort d'un rayon, ça peut mal finir. » Si cela se reproduit, j'en parle au responsable sécurité.",
"attendus": [
"Intervenir calmement.",
"Rappeler la règle et le risque.",
"Ne pas humilier.",
"Remonter au responsable si ça se répète."
],
"relances": [
"Il vous répond : « Occupe-toi de tes affaires. » Que faites-vous ?"
]
}
],
"Hôtellerie et restauration": [
{
"id": "ho1",
"q": "Qu'est-ce qu'un accueil client réussi pour vous ?",
"but": "Évaluer votre sens du service.",
"conseil": "Sourire, regard, rapidité, personnalisation, anticipation des besoins.",
"exemple": "",
"attendus": [
"Sourire et contact visuel.",
"Rapidité de prise en charge.",
"Personnalisation.",
"Anticiper les besoins."
]
},
{
"id": "ho2",
"q": "Quelles règles d'hygiène appliquez-vous ?",
"but": "Vérifier votre connaissance des règles HACCP.",
"conseil": "Lavage des mains, chaîne du froid, températures, traçabilité, nettoyage, séparation des produits crus et cuits.",
"exemple": "",
"attendus": [
"Hygiène des mains et tenue.",
"Chaîne du froid et températures.",
"Traçabilité.",
"Plan de nettoyage."
]
},
{
"id": "ho3",
"q": "Comment gérez-vous un coup de feu ?",
"but": "Tester votre résistance au stress.",
"conseil": "Organisation de votre poste avant le service, communication avec l'équipe, priorités, calme.",
"exemple": "",
"attendus": [
"Mise en place avant le service.",
"Communication avec l'équipe.",
"Priorisation.",
"Rester calme."
]
},
{
"id": "ho4",
"q": "Comment présentez-vous un plat ou une chambre à un client ?",
"but": "Évaluer votre sens de la vente et du conseil.",
"conseil": "Décrivez avec des mots qui donnent envie, adaptez-vous au client, proposez sans forcer.",
"exemple": "",
"attendus": [
"Description attractive.",
"Adaptation au client.",
"Vente additionnelle sans forcer."
]
},
{
"id": "ho5",
"q": "Comment gérez-vous les allergies alimentaires d'un client ?",
"but": "Vérifier votre sérieux sur un sujet de sécurité.",
"conseil": "Prise d'information précise, transmission claire à la cuisine, vérification des ingrédients, aucun risque pris.",
"exemple": "",
"attendus": [
"Demander précisément l'allergie.",
"Transmettre clairement à la cuisine.",
"Vérifier les ingrédients.",
"Ne prendre aucun risque."
]
},
{
"id": "ho6",
"q": "Êtes-vous à l'aise avec les horaires décalés et le travail le week-end ?",
"but": "Vérifier votre disponibilité réelle.",
"conseil": "Soyez honnête, et montrez que vous connaissez les contraintes du secteur.",
"exemple": "",
"attendus": [
"Réponse honnête.",
"Connaissance des contraintes."
]
},
{
"id": "ho7",
"q": "Comment travaillez-vous avec la cuisine (ou la salle) ?",
"but": "Évaluer votre esprit d'équipe.",
"conseil": "Communication claire, respect des annonces, entraide, pas de conflit devant les clients.",
"exemple": "",
"attendus": [
"Communication claire.",
"Entraide.",
"Respect mutuel."
]
},
{
"id": "ho8",
"q": "Comment gérez-vous un encaissement et une caisse en fin de service ?",
"but": "Tester votre rigueur sur l'argent.",
"conseil": "Vérification des montants, moyens de paiement, comptage, écarts justifiés.",
"exemple": "",
"attendus": [
"Vérifier chaque encaissement.",
"Compter la caisse.",
"Justifier les écarts."
]
},
{
"id": "hoc1",
"type": "cas",
"titre": "Un service débordé",
"contexte": "Samedi soir, un serveur est absent. Vous êtes deux pour 40 couverts, une table de 8 arrive sans réservation et la cuisine a 15 minutes de retard.",
"q": "Comment gérez-vous le service ?",
"but": "Évaluer votre organisation sous pression.",
"conseil": "Priorisez, communiquez avec les clients et la cuisine, répartissez les tables.",
"exemple": "Je répartis les tables avec mon collègue par zone. J'accueille la table de 8 en annonçant honnêtement un temps d'attente, avec une boisson en attendant si le responsable l'accepte. Je préviens les tables en cours du retard de la cuisine avant qu'elles ne s'impatientent, et je fais le point régulièrement avec le chef.",
"attendus": [
"Répartir les tables par zone.",
"Annoncer honnêtement l'attente à la table de 8.",
"Prévenir les clients du retard avant qu'ils demandent.",
"Communiquer régulièrement avec la cuisine."
],
"relances": [
"Un client se plaint bruyamment de l'attente. Que faites-vous ?"
]
},
{
"id": "hoc2",
"type": "cas",
"titre": "Un réfrigérateur trop chaud",
"contexte": "À l'ouverture, le thermomètre de la chambre froide indique 9 °C. La norme est entre 0 et 4 °C.",
"q": "Que faites-vous ?",
"but": "Tester votre réflexe sécurité alimentaire.",
"conseil": "Appliquez la procédure : isoler, évaluer depuis quand, ne pas servir de produits à risque, prévenir, tracer.",
"exemple": "Je préviens immédiatement le responsable. Je vérifie depuis quand la température est élevée grâce aux relevés. Les produits sensibles qui ont pu dépasser la température autorisée ne sont pas servis et sont isolés. Je fais appel au réparateur, je transfère ce qui peut l'être dans un autre froid et je note tout dans le registre.",
"attendus": [
"Prévenir le responsable.",
"Vérifier depuis quand (relevés).",
"Ne pas servir les produits à risque.",
"Transférer et faire réparer.",
"Tracer dans le registre."
],
"relances": [
"Le responsable vous dit de servir quand même les produits. Que faites-vous ?"
]
},
{
"id": "hor1",
"type": "role",
"titre": "Un client mécontent de sa chambre ou de son plat",
"contexte": "Un client vous appelle : son plat est froid, ou sa chambre n'est pas propre. Il est très déçu.",
"q": "Jouez la scène.",
"but": "Évaluer votre gestion de réclamation.",
"conseil": "Excusez-vous sincèrement, agissez vite, proposez une compensation selon la politique de l'établissement.",
"exemple": "Je suis vraiment désolée, ce n'est pas ce que nous voulons pour vous. Je vous rapporte un plat chaud tout de suite. Et je vous propose [geste commercial autorisé].",
"attendus": [
"Excuses sincères.",
"Action immédiate.",
"Geste commercial adapté.",
"Vérifier ensuite la satisfaction."
],
"relances": [
"Il demande à parler au directeur. Que faites-vous ?"
]
}
],
"Bâtiment et industrie": [
{
"id": "bi1",
"q": "Quelles règles de sécurité appliquez-vous sur un chantier ou en atelier ?",
"but": "Vérifier votre culture sécurité.",
"conseil": "Équipements de protection, consignation, rangement, signalisation, droit de retrait.",
"exemple": "",
"attendus": [
"Équipements de protection.",
"Consignation avant intervention.",
"Rangement et signalisation.",
"Signaler les situations dangereuses."
]
},
{
"id": "bi2",
"q": "Comment lisez-vous un plan ou un schéma technique ?",
"but": "Tester vos bases techniques.",
"conseil": "Échelle, cotes, légende, vues, et vérification avant de commencer.",
"exemple": "",
"attendus": [
"Échelle et cotes.",
"Légende et symboles.",
"Vérification avant exécution."
]
},
{
"id": "bi3",
"q": "Comment organisez-vous une intervention de maintenance ?",
"but": "Évaluer votre méthode.",
"conseil": "Diagnostic, préparation des pièces et outils, consignation, intervention, essais, compte rendu.",
"exemple": "",
"attendus": [
"Diagnostic.",
"Préparation.",
"Consignation et sécurité.",
"Essais et compte rendu."
]
},
{
"id": "bi4",
"q": "Quelle est la différence entre maintenance préventive et corrective ?",
"but": "Vérifier vos connaissances.",
"conseil": "Préventive : avant la panne, planifiée. Corrective : après la panne. Donnez l'intérêt de la préventive.",
"exemple": "",
"attendus": [
"Définition de chacune.",
"Intérêt de la préventive."
]
},
{
"id": "bi5",
"q": "Comment contrôlez-vous la qualité de votre travail ?",
"but": "Tester votre rigueur.",
"conseil": "Autocontrôle, mesures, check-lists, traçabilité, signalement des non-conformités.",
"exemple": "",
"attendus": [
"Autocontrôle.",
"Mesures et check-lists.",
"Signalement des non-conformités."
]
},
{
"id": "bi6",
"q": "Quels outils, machines ou habilitations maîtrisez-vous ?",
"but": "Mesurer votre autonomie.",
"conseil": "Citez précisément les outils, machines et habilitations (électrique, CACES, travail en hauteur…).",
"exemple": "",
"attendus": [
"Outils et machines.",
"Habilitations."
]
},
{
"id": "bi7",
"q": "Comment réagissez-vous si un délai de chantier ou de production est menacé ?",
"but": "Évaluer votre réactivité.",
"conseil": "Alerter tôt, proposer des solutions, ne jamais sacrifier la sécurité.",
"exemple": "",
"attendus": [
"Alerter tôt.",
"Proposer des solutions.",
"Ne pas sacrifier la sécurité."
]
},
{
"id": "bi8",
"q": "Comment travaillez-vous avec les autres corps de métier ou les autres équipes ?",
"but": "Tester votre esprit d'équipe.",
"conseil": "Coordination, respect du planning, communication des contraintes, entraide.",
"exemple": "",
"attendus": [
"Coordination.",
"Respect du planning.",
"Communication."
]
},
{
"id": "bic1",
"type": "cas",
"titre": "Une machine qui tombe en panne",
"contexte": "Une machine de production s'arrête en plein poste. Trois commandes urgentes dépendent d'elle.",
"q": "Que faites-vous ?",
"but": "Évaluer votre méthode et votre sécurité.",
"conseil": "Sécurité d'abord, puis diagnostic, communication et solution provisoire.",
"exemple": "Je mets la machine en sécurité et je la consigne. Je préviens mon responsable et la maintenance. Je fais un premier diagnostic : message d'erreur, bruit, dernier réglage. Pendant ce temps, on regarde si les commandes urgentes peuvent passer sur une autre machine. Je note la panne pour l'historique.",
"attendus": [
"Mettre en sécurité et consigner.",
"Prévenir le responsable et la maintenance.",
"Premier diagnostic.",
"Solution de repli pour les commandes urgentes.",
"Tracer la panne."
],
"relances": [
"Le responsable vous demande de redémarrer sans attendre la maintenance. Que faites-vous ?"
]
},
{
"id": "bic2",
"type": "cas",
"titre": "Une erreur de métré",
"contexte": "Vous préparez une commande de carrelage pour une pièce de 4,5 m sur 3,2 m. Les carreaux sont vendus par boîtes de 1,5 m². On prévoit 10 % de chutes.",
"q": "Combien de boîtes commandez-vous ?",
"but": "Tester vos calculs de base.",
"conseil": "Calculez la surface, ajoutez les chutes, divisez par la surface d'une boîte et arrondissez au-dessus.",
"exemple": "Surface : 4,5 × 3,2 = 14,4 m². Avec 10 % de chutes : 15,84 m². 15,84 ÷ 1,5 = 10,56 boîtes, donc je commande 11 boîtes.",
"attendus": [
"Surface : 14,4 m².",
"Avec 10 % de chutes : 15,84 m².",
"10,56 boîtes, arrondi à 11.",
"Arrondir toujours au-dessus."
],
"relances": [
"Le client veut économiser et ne commander que 10 boîtes. Que lui dites-vous ?"
]
},
{
"id": "bir1",
"type": "role",
"titre": "Un client qui change d'avis en cours de chantier",
"contexte": "En plein chantier, le client vous demande de modifier l'emplacement d'une cloison, ce qui n'était pas prévu au devis.",
"q": "Jouez la scène.",
"but": "Évaluer votre relation client et votre rigueur contractuelle.",
"conseil": "Écoutez, expliquez l'impact (délai, coût), ne faites rien sans accord écrit, prévenez votre responsable.",
"exemple": "C'est possible, mais cela change le travail prévu. Je vais faire chiffrer la modification et le délai avec mon responsable, et je vous envoie un avenant au devis. Nous la ferons dès que vous l'aurez validé.",
"attendus": [
"Écouter la demande.",
"Expliquer l'impact sur le coût et le délai.",
"Ne rien faire sans accord écrit (avenant).",
"Prévenir le responsable."
],
"relances": [
"Le client refuse de payer en plus. Que répondez-vous ?"
]
}
],
"Marketing et communication": [
{
"id": "ma1",
"q": "Comment construisez-vous une campagne de communication ?",
"but": "Vérifier votre méthode.",
"conseil": "Objectif, cible, message, canaux, budget, calendrier, indicateurs de réussite.",
"exemple": "",
"attendus": [
"Objectif mesurable.",
"Cible.",
"Message et canaux.",
"Budget et calendrier.",
"Indicateurs de résultat."
]
},
{
"id": "ma2",
"q": "Quels indicateurs suivez-vous pour mesurer une campagne digitale ?",
"but": "Tester votre sens de la mesure.",
"conseil": "Portée, taux de clic, taux de conversion, coût par acquisition, retour sur investissement.",
"exemple": "",
"attendus": [
"Portée et engagement.",
"Taux de clic.",
"Taux de conversion.",
"Coût par acquisition et ROI."
]
},
{
"id": "ma3",
"q": "Présentez une campagne ou un contenu que vous avez réalisé.",
"but": "Évaluer vos réalisations.",
"conseil": "Contexte, objectif, votre rôle, ce que vous avez produit, les résultats chiffrés.",
"exemple": "",
"attendus": [
"Objectif.",
"Votre rôle.",
"Résultats chiffrés."
]
},
{
"id": "ma4",
"q": "Que pensez-vous de notre communication actuelle ?",
"but": "Vérifier votre préparation et votre regard critique.",
"conseil": "Un point fort précis, une piste d'amélioration constructive, sans démolir.",
"exemple": "",
"attendus": [
"Un point fort précis.",
"Une amélioration constructive."
]
},
{
"id": "ma5",
"q": "Quels outils maîtrisez-vous (réseaux sociaux, emailing, PAO, analytics) ?",
"but": "Mesurer votre autonomie.",
"conseil": "Citez les outils et un usage concret de chacun.",
"exemple": "",
"attendus": [
"Outils.",
"Usages concrets."
]
},
{
"id": "ma6",
"q": "Comment adaptez-vous un message à différentes cibles ?",
"but": "Tester votre sens du public.",
"conseil": "Ton, canal, format, arguments selon la cible ; un exemple.",
"exemple": "",
"attendus": [
"Ton et vocabulaire.",
"Canal et format.",
"Exemple."
]
},
{
"id": "ma7",
"q": "Comment réagissez-vous à un commentaire négatif public sur les réseaux sociaux ?",
"but": "Évaluer votre gestion de crise.",
"conseil": "Réponse rapide, polie, factuelle, passage en message privé, remontée en interne si grave.",
"exemple": "",
"attendus": [
"Répondre vite et poliment.",
"Rester factuel.",
"Passer en privé.",
"Alerter en interne si nécessaire."
]
},
{
"id": "ma8",
"q": "Comment vous tenez-vous au courant des tendances ?",
"but": "Mesurer votre curiosité.",
"conseil": "Sources précises, veille organisée, tests.",
"exemple": "",
"attendus": [
"Sources précises.",
"Veille régulière."
]
},
{
"id": "mac1",
"type": "cas",
"titre": "Deux campagnes à comparer",
"contexte": "Vous avez lancé deux campagnes publicitaires avec le même budget de 1 000 euros.",
"q": "Laquelle est la plus efficace, et que faites-vous du budget du mois prochain ?",
"but": "Évaluer votre analyse de performance.",
"conseil": "Calculez le taux de clic, le taux de conversion et le coût par vente.",
"exemple": "La campagne A a plus de clics (2 % contre 1 %), mais B convertit mieux : 40 ventes contre 20. Le coût par vente est de 50 euros pour A et 25 euros pour B. B est donc plus efficace. Je renforcerais B, tout en testant une amélioration de la page d'arrivée de A.",
"attendus": [
"Taux de clic : A 2 %, B 1 %.",
"Ventes : A 20, B 40.",
"Coût par vente : A 50 €, B 25 €.",
"Conclure que B est plus efficace malgré moins de clics.",
"Réallouer le budget et tester une amélioration."
],
"relances": [
"Votre responsable préfère A « parce qu'elle fait plus de clics ». Que lui dites-vous ?"
],
"donnees": {
"titre": "Résultats des campagnes",
"colonnes": [
"Campagne",
"Affichages",
"Clics",
"Ventes",
"Budget"
],
"lignes": [
[
"A",
"100 000",
"2 000",
"20",
"1 000 €"
],
[
"B",
"100 000",
"1 000",
"40",
"1 000 €"
]
]
}
},
{
"id": "mac2",
"type": "cas",
"titre": "Un lancement en urgence",
"contexte": "Un nouveau produit sort dans deux semaines et rien n'est prêt côté communication.",
"q": "Quel plan proposez-vous ?",
"but": "Tester votre capacité à prioriser.",
"conseil": "Concentrez-vous sur l'essentiel : message clé, cible prioritaire, deux ou trois canaux, calendrier.",
"exemple": "Je définis d'abord le message clé et la cible prioritaire avec l'équipe produit. Je choisis deux ou trois canaux efficaces et rapides, par exemple l'emailing aux clients, les réseaux sociaux et la page produit. Je fais un calendrier jour par jour et je prévois les indicateurs pour mesurer le lancement.",
"attendus": [
"Message clé et cible prioritaire.",
"Peu de canaux, efficaces.",
"Calendrier précis.",
"Indicateurs de suivi."
],
"relances": [
"Le budget est divisé par deux. Que retirez-vous ?"
]
},
{
"id": "mar1",
"type": "role",
"titre": "Un commentaire très négatif",
"contexte": "Un client publie un avis très négatif et un peu exagéré sur la page de l'entreprise, qui commence à être partagé.",
"q": "Rédigez ou dites votre réponse publique.",
"but": "Évaluer votre ton et votre gestion de crise.",
"conseil": "Restez courtoise, reconnaissez le problème, proposez de régler en privé.",
"exemple": "Bonjour, merci d'avoir pris le temps de nous écrire. Nous sommes désolés de votre expérience. Pouvez-vous nous envoyer un message privé avec votre numéro de commande ? Nous voulons trouver une solution rapidement.",
"attendus": [
"Remercier et rester courtoise.",
"Reconnaître le problème sans se justifier.",
"Proposer de passer en privé.",
"Ne pas polémiquer."
],
"relances": [
"Le client répond encore plus fort en public. Que faites-vous ?"
]
}
],
"Enseignement et formation": [
{
"id": "en1",
"q": "Comment préparez-vous une séance ou un cours ?",
"but": "Vérifier votre méthode pédagogique.",
"conseil": "Objectifs, public, déroulé, activités, supports, évaluation.",
"exemple": "",
"attendus": [
"Objectifs clairs.",
"Adaptation au public.",
"Déroulé et activités.",
"Évaluation."
]
},
{
"id": "en2",
"q": "Comment gérez-vous un groupe agité ou un élève qui perturbe ?",
"but": "Tester votre gestion de classe.",
"conseil": "Règles claires, calme, interventions graduées, dialogue individuel, lien avec l'équipe.",
"exemple": "",
"attendus": [
"Règles posées dès le début.",
"Rester calme.",
"Réponse graduée.",
"Dialogue individuel."
]
},
{
"id": "en3",
"q": "Comment adaptez-vous votre enseignement aux différents niveaux ?",
"but": "Évaluer votre différenciation.",
"conseil": "Évaluation de départ, groupes, exercices différenciés, entraide, supports variés.",
"exemple": "",
"attendus": [
"Évaluer les niveaux.",
"Activités différenciées.",
"Supports variés."
]
},
{
"id": "en4",
"q": "Comment évaluez-vous les apprentissages ?",
"but": "Vérifier votre approche de l'évaluation.",
"conseil": "Évaluation de départ, en cours (formative) et finale, retours constructifs.",
"exemple": "",
"attendus": [
"Évaluation diagnostique.",
"Évaluation formative.",
"Retours constructifs."
]
},
{
"id": "en5",
"q": "Comment motivez-vous des apprenants peu intéressés ?",
"but": "Tester votre créativité pédagogique.",
"conseil": "Lien avec leur quotidien, activités concrètes, valorisation des progrès, choix laissés.",
"exemple": "",
"attendus": [
"Lien avec le concret.",
"Activités variées.",
"Valorisation des progrès."
]
},
{
"id": "en6",
"q": "Comment utilisez-vous le numérique en formation ?",
"but": "Mesurer votre aisance avec les outils.",
"conseil": "Citez des outils et ce qu'ils apportent vraiment, sans gadget.",
"exemple": "",
"attendus": [
"Outils précis.",
"Apport pédagogique réel."
]
},
{
"id": "en7",
"q": "Comment travaillez-vous avec les parents ou les entreprises partenaires ?",
"but": "Évaluer votre sens du partenariat.",
"conseil": "Communication régulière, rendez-vous, respect, transmission d'informations utiles.",
"exemple": "",
"attendus": [
"Communication régulière.",
"Respect.",
"Informations utiles."
]
},
{
"id": "en8",
"q": "Parlez-moi d'une séance qui ne s'est pas bien passée.",
"but": "Tester votre capacité d'analyse de pratique.",
"conseil": "Ce qui n'a pas marché, pourquoi, ce que vous avez changé.",
"exemple": "",
"attendus": [
"Analyse honnête.",
"Causes.",
"Ajustements."
]
},
{
"id": "enc1",
"type": "cas",
"titre": "Des résultats très hétérogènes",
"contexte": "Après une première évaluation, vous obtenez ces résultats dans un groupe de 20 apprenants.",
"q": "Comment organisez-vous les prochaines séances ?",
"but": "Évaluer votre différenciation.",
"conseil": "Analysez la répartition et proposez une organisation adaptée à chaque groupe.",
"exemple": "Huit apprenants sont en difficulté, sept ont un niveau moyen et cinq maîtrisent déjà. Je reprendrais les bases en petits groupes avec les huit en difficulté, je donnerais des exercices d'approfondissement aux cinq plus avancés, qui peuvent aussi aider les autres en tutorat, et je réévaluerais dans deux semaines.",
"attendus": [
"Lire la répartition : 8 en difficulté, 7 moyens, 5 avancés.",
"Reprise des bases pour le groupe en difficulté.",
"Approfondissement et tutorat pour les avancés.",
"Réévaluation prévue."
],
"relances": [
"Vous n'avez pas le temps de préparer trois versions. Que faites-vous ?"
],
"donnees": {
"titre": "Résultats de l'évaluation sur 20",
"colonnes": [
"Note",
"Nombre d'apprenants"
],
"lignes": [
[
"Moins de 8",
"8"
],
[
"De 8 à 13",
"7"
],
[
"14 et plus",
"5"
]
]
}
},
{
"id": "enc2",
"type": "cas",
"titre": "Un conflit entre deux apprenants",
"contexte": "Pendant une activité de groupe, deux apprenants se disputent violemment verbalement.",
"q": "Que faites-vous ?",
"but": "Tester votre gestion de crise.",
"conseil": "Faites cesser, séparez, gardez le groupe en sécurité, traitez ensuite à part.",
"exemple": "J'interviens calmement mais fermement pour arrêter la dispute, je sépare les deux personnes et je relance l'activité pour le reste du groupe. Ensuite, je les vois chacun puis ensemble, je rappelle les règles, et j'informe l'équipe si nécessaire.",
"attendus": [
"Faire cesser immédiatement.",
"Séparer et sécuriser le groupe.",
"Entretien à part, puis ensemble.",
"Rappel des règles et information de l'équipe."
],
"relances": [
"L'un des deux refuse de vous parler. Que faites-vous ?"
]
},
{
"id": "enr1",
"type": "role",
"titre": "Un parent mécontent d'une note",
"contexte": "Un parent vous interpelle : « Mon enfant a eu une mauvaise note injuste, vous l'avez dans le collimateur. »",
"q": "Jouez la scène.",
"but": "Évaluer votre posture professionnelle.",
"conseil": "Écoutez, restez factuelle, montrez les critères, proposez un plan pour progresser.",
"exemple": "Je comprends que vous soyez inquiet. Je vous propose de regarder ensemble la copie et les critères d'évaluation. Voici ce qui était attendu et ce qui manque. Et voici ce que nous pouvons faire ensemble pour qu'il progresse.",
"attendus": [
"Écouter sans se braquer.",
"S'appuyer sur la copie et les critères.",
"Proposer un plan de progression.",
"Garder une relation de confiance."
],
"relances": [
"Le parent menace d'aller voir la direction. Que répondez-vous ?"
]
}
],
"Service client et accueil": [
{
"id": "sc1",
"q": "Qu'est-ce qu'un bon service client pour vous ?",
"but": "Évaluer votre vision du métier.",
"conseil": "Écoute, rapidité, solution, suivi, ton adapté.",
"exemple": "",
"attendus": [
"Écoute.",
"Rapidité.",
"Solution concrète.",
"Suivi."
]
},
{
"id": "sc2",
"q": "Comment gérez-vous un client très énervé au téléphone ?",
"but": "Tester votre maîtrise de soi.",
"conseil": "Laisser parler, reformuler, s'excuser pour la gêne, proposer une solution, ne jamais le prendre personnellement.",
"exemple": "",
"attendus": [
"Laisser le client s'exprimer.",
"Reformuler.",
"Proposer une solution.",
"Ne pas le prendre personnellement."
]
},
{
"id": "sc3",
"q": "Comment faites-vous quand vous ne connaissez pas la réponse ?",
"but": "Vérifier votre honnêteté et votre réactivité.",
"conseil": "Ne pas inventer, se renseigner, rappeler avec un délai précis.",
"exemple": "",
"attendus": [
"Ne pas inventer.",
"Se renseigner.",
"Rappeler dans un délai annoncé."
]
},
{
"id": "sc4",
"q": "Quels indicateurs mesurent la qualité d'un service client ?",
"but": "Tester votre sens de la performance.",
"conseil": "Taux de résolution au premier contact, délai de réponse, satisfaction client, taux de réclamations.",
"exemple": "",
"attendus": [
"Résolution au premier contact.",
"Délai de réponse.",
"Satisfaction client."
]
},
{
"id": "sc5",
"q": "Comment gérez-vous un fort volume d'appels ou de messages ?",
"but": "Évaluer votre organisation.",
"conseil": "Priorisation, réponses types personnalisées, rapidité sans bâcler.",
"exemple": "",
"attendus": [
"Priorisation.",
"Réponses efficaces et personnalisées.",
"Qualité maintenue."
]
},
{
"id": "sc6",
"q": "Comment accueillez-vous un visiteur à l'accueil d'une entreprise ?",
"but": "Vérifier votre sens de l'accueil.",
"conseil": "Sourire, salutation, prise en charge rapide, orientation, consignes de sécurité.",
"exemple": "",
"attendus": [
"Accueil chaleureux.",
"Prise en charge rapide.",
"Orientation claire."
]
},
{
"id": "sc7",
"q": "Comment transmettez-vous une réclamation à un autre service ?",
"but": "Tester votre suivi.",
"conseil": "Informations complètes, priorité, suivi jusqu'à la résolution, retour au client.",
"exemple": "",
"attendus": [
"Informations complètes.",
"Suivi.",
"Retour au client."
]
},
{
"id": "sc8",
"q": "Racontez une situation où vous avez transformé un client mécontent en client satisfait.",
"but": "Voir votre efficacité en situation réelle.",
"conseil": "Méthode STAR.",
"exemple": "",
"attendus": [
"Situation.",
"Actions.",
"Résultat."
]
},
{
"id": "scc1",
"type": "cas",
"titre": "Des réclamations qui augmentent",
"contexte": "Votre responsable vous montre l'évolution des réclamations sur trois mois.",
"q": "Analysez et proposez des actions.",
"but": "Évaluer votre sens de l'analyse.",
"conseil": "Repérez le motif qui augmente le plus et proposez une action ciblée.",
"exemple": "Le total passe de 100 à 160 réclamations. Les retards de livraison triplent, de 30 à 90 : c'est le principal problème. Les autres motifs sont stables. Je proposerais d'en parler avec la logistique, d'informer les clients de façon proactive sur les délais, et de suivre ce motif chaque semaine.",
"attendus": [
"Total : de 100 à 160.",
"Retards de livraison : de 30 à 90, le motif principal.",
"Autres motifs stables.",
"Action ciblée avec la logistique et information proactive."
],
"relances": [
"La logistique dit que ce n'est pas de sa faute. Que faites-vous ?"
],
"donnees": {
"titre": "Réclamations par motif",
"colonnes": [
"Motif",
"Mois 1",
"Mois 2",
"Mois 3"
],
"lignes": [
[
"Retard de livraison",
"30",
"55",
"90"
],
[
"Produit défectueux",
"40",
"38",
"42"
],
[
"Erreur de facturation",
"30",
"28",
"28"
]
]
}
},
{
"id": "scc2",
"type": "cas",
"titre": "Une promesse impossible",
"contexte": "Un collègue a promis à un client un remboursement sous 24 heures. La procédure prévoit 10 jours.",
"q": "Le client vous appelle le lendemain. Que faites-vous ?",
"but": "Tester votre honnêteté et votre sens de la solution.",
"conseil": "Soyez transparente, excusez-vous, cherchez si une accélération est possible, donnez un délai fiable.",
"exemple": "Je m'excuse pour l'information erronée. Je vérifie avec mon responsable si le remboursement peut être accéléré exceptionnellement. Je rappelle le client avec un délai fiable, et je préviens mon collègue pour que cela ne se reproduise pas.",
"attendus": [
"Reconnaître l'erreur et s'excuser.",
"Chercher une accélération possible.",
"Donner un délai fiable.",
"Prévenir le collègue."
],
"relances": [
"Le client exige un geste commercial. Que répondez-vous ?"
]
},
{
"id": "scr1",
"type": "role",
"titre": "Un client qui hurle au téléphone",
"contexte": "Un client appelle pour la troisième fois pour le même problème. Il crie et vous insulte.",
"q": "Jouez la scène.",
"but": "Évaluer votre calme et vos limites.",
"conseil": "Restez calme, posez une limite polie aux insultes, recentrez sur la solution.",
"exemple": "Je comprends votre exaspération, c'est la troisième fois et ce n'est pas normal. Je veux vous aider, mais je vous demande de rester courtois. Je prends votre dossier en main personnellement et je vous rappelle demain avant midi avec une solution.",
"attendus": [
"Reconnaître l'exaspération.",
"Poser une limite polie aux insultes.",
"Prendre le dossier en main.",
"Engagement précis de rappel."
],
"relances": [
"Les insultes continuent. Que faites-vous ?"
]
}
]
}
};
