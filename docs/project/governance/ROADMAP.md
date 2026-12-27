# Feuille de route — MCP Search Net

Mise à jour : 27 décembre 2026 · Version publiée : 1.1.6 (30 août 2026)

## En bref

- **But** : permettre à un assistant IA de chercher sur le Web et dans une documentation locale, sans service payant.
- **Où on en est** : l'application est complète et publiée. Quatre étapes sur six sont livrées, et aucun défaut n'est ouvert.
- **Prochaine étape** : passer à la version suivante de Node.js, puis améliorer la recherche par reformulation.
- **Ce qui bloque** : rien. Les deux étapes attendent d'être lancées.

## Vue d'ensemble

| Étape                                   | Ce qu'elle apporte                                            | État      | Avancement |
| --------------------------------------- | ------------------------------------------------------------- | --------- | ---------- |
| 1. Chercher et lire le Web (V1)         | Une recherche et une lecture de page, protégées               | Livré     |            |
| 2. Chercher dans la documentation (V2)  | Un catalogue local, consultable par section                   | Livré     |            |
| 3. Installer et exploiter               | Installateur Windows, historique et trois assistants vérifiés | Livré     |            |
| 4. Durcissement                         | Sécurité, dépendances et taille des réponses maîtrisées       | Livré     |            |
| 5. Passage à Node.js 26                 | Rester sur une version maintenue                              | À faire   | 0 / 4      |
| 6. Trouver malgré une autre formulation | Une réponse même quand les mots diffèrent                     | À décider | 0 / 4      |

L'avancement compte les cases cochées dans le détail de l'étape.

```mermaid
flowchart LR
    acquis["Étapes 1 à 4<br/>Livrées"] --> node["Étape 5 : Node.js 26<br/>À faire"]
    acquis --> sens["Étape 6 : autre formulation<br/>À décider"]
    choix(["Décision n° 1"]) --> sens
    node --> version["Prochaine version"]
```

## Prochaines actions

| Ordre | Action                                                 | Qui                             | Étape |
| ----- | ------------------------------------------------------ | ------------------------------- | ----- |
| 1     | Vérifier que la base locale fonctionne avec Node.js 26 | Assistant                       | 5     |
| 2     | Mesurer la recherche sur une vraie documentation       | Assistant, avec le propriétaire | 6     |
| 3     | Décider d'essayer ou non la recherche par le sens      | Propriétaire                    | 6     |

## Étapes en détail

Les étapes livrées sont repliées : un clic sur leur titre les ouvre.

<details>
<summary><strong>1. Chercher et lire le Web (V1) — Livré</strong></summary>

**Pourquoi** : donner à un assistant des sources à jour sans abonnement ni envoi à un tiers inconnu.

- Recherche d'adresses, avec les sources officielles mises en avant.
- Lecture d'une page publique, ramenée à l'essentiel.
- Adresses internes et redirections dangereuses refusées.
- Réponses gardées en cache.

**Détail** : [utilisation](../../user/usage.md), [outils](../../developer/reference/tools.md).

</details>

<details>
<summary><strong>2. Chercher dans la documentation (V2) — Livré</strong></summary>

**Pourquoi** : une documentation souvent consultée se cherche mieux en local.

- Catalogue de documents, séparé du cache Web.
- Recherche, liste des documents et lecture d'une seule section.
- Réponses courtes, pour ne pas remplir la mémoire de l'assistant.

**Limite connue** : une question formulée avec d'autres mots que le document ne trouve rien.

**Détail** : [catalogue](../../user/catalog-operations-v2.md), [taille des réponses](../../user/catalog-token-budget.md).

</details>

<details>
<summary><strong>3. Installer et exploiter — Livré</strong></summary>

**Pourquoi** : installer sans compiler et savoir ce qui a été recherché.

- Installateur Windows et archive.
- Historique local des recherches, à activer si on le souhaite.
- Trois assistants vérifiés sur trois.

**Détail** : [installation](../../user/installation-windows.md), [clients](../../user/clients-mcp.md).

</details>

<details>
<summary><strong>4. Durcissement — Livré</strong></summary>

**Pourquoi** : le serveur lit des contenus venus de n'importe où.

- Constats d'audit corrigés.
- Dépendances et images vérifiées à chaque changement.
- Consignes des sites respectées avant tout téléchargement.

**Détail** : [audits](../audits/README.md), [état courant](current-state.md).

</details>

### 5. Passage à Node.js 26 — À faire

**Pourquoi** : la version 24, seule acceptée aujourd'hui, entre en maintenance fin 2026.

**Reste**

- [ ] Vérifier la bibliothèque de base de données avec la version 26
- [ ] Élargir la version acceptée et adapter la CI
- [ ] Vérifier l'installateur Windows
- [ ] Publier une version

**Terminée quand** : l'installateur et tous les contrôles passent avec Node.js 26.

**Dépend de** : la disponibilité des composants compilés pour cette version.

**Détail** : [risque R02](../../architecture/risks/register.md).

### 6. Trouver malgré une autre formulation — À décider

**Pourquoi** : le banc de mesure ne retrouve aucun document quand la question est reformulée.

**Fait**

- Un prototype local est autorisé, sans intégration avant preuve.

**Reste**

- [ ] Mesurer la recherche actuelle sur une vraie documentation
- [ ] Construire un prototype de recherche par le sens, hors ligne
- [ ] Comparer le gain, la taille et la vitesse
- [ ] Décider de l'intégrer ou de l'abandonner

**Terminée quand** : la décision est prise sur des mesures, et consignée.

**Dépend de** : décision n° 1.

**Détail** : [décision en vigueur](../../architecture/adr/BE-0018-local-embeddings-evaluation.md), [mesures](../research/benchmark-v2.md).

## Décisions attendues

| N°  | Décision du propriétaire                            | Ce qu'elle débloque | Sans réponse                           |
| --- | --------------------------------------------------- | ------------------- | -------------------------------------- |
| 1   | Lancer ou non le prototype de recherche par le sens | L'étape 6           | La recherche reste fondée sur les mots |

## Risques

| Risque                                     | Effet possible                       | Ce qui est prévu                                 |
| ------------------------------------------ | ------------------------------------ | ------------------------------------------------ |
| Fin du support de Node.js 24 (R02)         | Plus de correctifs de sécurité       | Étape 5                                          |
| Faille dans le lecteur de PDF (R06)        | Un document piégé attaque le serveur | Version figée et surveillée                      |
| Faille dans les services Docker (R04, R07) | Accès au réseau du poste             | Images figées, services isolés et droits réduits |
| Nouvelle version d'un assistant (R05)      | Un outil n'est plus reconnu          | Nouvel essai à chaque évolution importante       |

## Hors périmètre

- Se connecter à un site ou remplir un formulaire.
- Suivre des liens de façon autonome.
- Embarquer un modèle de langage ou dépendre d'une API payante.
- Laisser un assistant modifier le catalogue.

## Livré

| Date         | Résultat                            |
| ------------ | ----------------------------------- |
| 30 août 2026 | Version 1.1.6                       |
| 24 août 2026 | Version 1.1.5                       |
| 22 août 2026 | Version 1.1.4                       |
| 14 août 2026 | Version 1.1.3                       |
| 10 août 2026 | Trois assistants vérifiés sur trois |
| 5 août 2026  | Version 1.1.1                       |
| 29 juin 2026 | Version 1.0.0                       |

## Améliorations envisagées

Ce qui marche déjà et pourrait marcher mieux. Rien n'est engagé ni daté.

| Amélioration                                 | Ce qu'elle change                        | Condition de départ  | Origine                                                                                                 |
| -------------------------------------------- | ---------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------- |
| Mesurer sur de vrais documents               | Des résultats représentatifs (D05)       | Corpus à choisir     | [Projet](../../architecture/arc42/11-risques-dette.md)                                                  |
| Retirer deux anciennes méthodes du catalogue | Un code plus simple (D01)                | Aucune               | [Projet](../../architecture/arc42/11-risques-dette.md)                                                  |
| Aligner la lecture des ressources            | Même chemin de code que les outils (D04) | Aucune               | [Projet](../../architecture/arc42/11-risques-dette.md)                                                  |
| Signer l'installateur Windows                | Plus d'avertissement au lancement        | Certificat à obtenir | [Projet](../../architecture/adr/GEN-0022-distribuer-sous-windows-par-un-setup-utilisateur-et-un-zip.md) |

## Idées de fonctionnalités

Ce que l'application ne fait pas encore. Une idée retenue devient une étape.

| Idée                                    | Intérêt                                | Condition de départ    | Origine                                                                 |
| --------------------------------------- | -------------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| Recherche par le sens dans le catalogue | Trouver sans les mots exacts           | Étape 6 concluante     | [Projet](../../architecture/adr/BE-0018-local-embeddings-evaluation.md) |
| Signaler un document périmé             | Savoir quand resynchroniser une source | Accord du propriétaire | Proposition                                                             |

**Origine** : « Projet » vient d'un document du dépôt ; « Proposition » est une suggestion de l'assistant, que le propriétaire n'a pas encore examinée.
