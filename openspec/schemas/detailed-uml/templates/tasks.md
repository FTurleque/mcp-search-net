# Tâches : <!-- titre court du changement -->

<!-- Format suivi par apply : `## <n>. <groupe>` puis `- [ ] X.Y <tâche>`. Chaque tâche nomme
     l'exigence servie et sa vérification. Chaque groupe livre ses tests, ses diagrammes et
     sa documentation durable. Un test à écrire est annoncé « à écrire ». -->

## 1. <!-- groupe : première unité livrable -->

- [ ] 1.1 <!-- action --> — exigence : `<capability-path>` › <!-- titre exact --> ; vérification : <!-- test nommé, commande ou artefact -->
- [ ] 1.2 <!-- test de reproduction ou de contrat, écrit avant le correctif --> — vérification : <!-- le test échoue avant, passe après -->
- [ ] 1.3 <!-- report de <ligne de « Vues du changement »> dans la page durable ou la vue arc42 --> — vérification : <!-- page et lien relus, diagramme rendu -->

## 2. <!-- groupe suivant -->

- [ ] 2.1 <!-- action --> — exigence : `<capability-path>` › <!-- titre exact --> ; vérification : <!-- preuve -->

## 3. Vérification d'ensemble

- [ ] 3.1 Lancer `openspec validate <change> --strict` — vérification : aucun avertissement
- [ ] 3.2 Relire la « Stratégie de vérification » de design.md (exigence → scénario → preuve) — vérification : chaque exigence a une preuve existante ou est marquée « preuve manquante »
- [ ] 3.3 Vérifier que chaque ligne dessinée de « Vues du changement » a atteint sa destination et que chaque diagramme se rend — vérification : <!-- pages relues, syntaxe Mermaid contrôlée -->
- [ ] 3.4 Lancer `npm run check` — vérification : <!-- commit ou état de l'arbre, date, décomptes de tests, sautés compris -->
- [ ] 3.5 Lancer `archgate check` et les validateurs touchés par le changement — vérification : <!-- commande exacte et verdict, une case par commande -->

## Workflow follow-up

- Archiver le changement après la revue, sur demande explicite.
- Après l'archivage, relire la spec principale consolidée et la page durable.
