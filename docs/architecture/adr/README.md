# Architecture Decision Records

Ce dossier est le registre unique des décisions d'architecture en vigueur. Il est lu par [Archgate](../../developer/archgate.md).

Prochain numéro libre : **0025**.

## Statuts

- **proposée** : en évaluation, sans valeur de règle ;
- **acceptée** : décision en vigueur.

Le statut et sa date ouvrent la section `Decision`. Un ADR remplacé ou rejeté quitte le registre pour les [archives](../../project/history/adr/README.md).

## Quand écrire un ADR

Un ADR mémorise une décision durable, en vigueur et coûteuse à inverser. Il faut répondre aux trois questions :

1. **Décision** : quel choix entre plusieurs options réelles est fixé ?
2. **Portée et durée** : contraint-il durablement plusieurs couches, un contrat MCP, un format persisté, la sécurité, la toolchain ou la livraison ?
3. **Coût du retour arrière** : l'inverser casserait-il des données, un contrat ou une garantie de sécurité ?

| Ce n'est pas un ADR                       | Où l'écrire                                            |
| ----------------------------------------- | ------------------------------------------------------ |
| preuve de qualification, mesure datée     | `docs/project/validation/` ou `docs/project/research/` |
| plan, backlog                             | `docs/project/roadmap/` ou un changement OpenSpec      |
| exigence et scénarios d'un comportement   | `openspec/specs/`, par un changement OpenSpec          |
| description d'un mécanisme, mode d'emploi | `docs/developer/` ou `docs/user/`                      |
| convention locale, style                  | `.claude/rules/`                                       |

## Format

La convention est fixée par [GEN-0019](GEN-0019-tenir-le-registre-d-adr-au-format-archgate.md) : fichier `{PRÉFIXE}-{NNNN}-{slug}.md`, en-tête YAML en ligne 1, titre `#` égal au `title`. Le numéro est unique, archives comprises, et ne change jamais. Choisir le gabarit le plus court qui explique le choix :

| Gabarit                             | Quand                                                       |
| ----------------------------------- | ----------------------------------------------------------- |
| [Light](gabarit/adr-light.md)       | effet circonscrit, retour simple                            |
| [Standard](gabarit/template.md)     | plusieurs couches ou options, avec un compromis à expliquer |
| [Extended](gabarit/adr-extended.md) | migration difficile à inverser, risque majeur               |

## Index

### Architecture (`ARCH`)

| ADR                                                                                    | Décision                                                             | Statut   | Date       | Règle Archgate |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------- | ---------- | -------------- |
| [ARCH-0002](ARCH-0002-mcp-stdio.md)                                                    | Utiliser le transport MCP STDIO                                      | acceptée | 2026-06-22 | oui            |
| [ARCH-0003](ARCH-0003-architecture-hexagonale.md)                                      | Retenir une architecture hexagonale simplifiée                       | acceptée | 2026-06-22 | oui            |
| [ARCH-0007](ARCH-0007-sans-llm-interne.md)                                             | Ne pas utiliser de LLM interne                                       | acceptée | 2026-06-22 | oui            |
| [ARCH-0008](ARCH-0008-deux-outils-v1.md)                                               | Limiter la V1 à deux outils MCP                                      | acceptée | 2026-06-22 | non            |
| [ARCH-0011](ARCH-0011-v1-v2-boundary.md)                                               | Figer la frontière entre la V1 et la V2 documentaire                 | acceptée | 2026-06-22 | non            |
| [ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md) | Exposer le catalogue par des outils ciblés, annotés selon leur effet | acceptée | 2026-12-25 | oui            |

### Backend (`BE`)

| ADR                                               | Décision                                                     | Statut   | Date       | Règle Archgate |
| ------------------------------------------------- | ------------------------------------------------------------ | -------- | ---------- | -------------- |
| [BE-0004](BE-0004-searxng.md)                     | Utiliser SearXNG pour la recherche                           | acceptée | 2026-06-22 | non            |
| [BE-0005](BE-0005-crawl4ai.md)                    | Utiliser Crawl4AI pour l'extraction                          | acceptée | 2026-06-22 | non            |
| [BE-0017](BE-0017-search-quality-strategy-v2.md)  | Choisir la stratégie de recherche V2 sur benchmark mesuré    | acceptée | 2026-07-29 | non            |
| [BE-0018](BE-0018-local-embeddings-evaluation.md) | Évaluer les embeddings locaux sans les intégrer avant preuve | acceptée | 2026-08-06 | non            |

### Données (`DATA`)

| ADR                                                                       | Décision                                                   | Statut   | Date       | Règle Archgate |
| ------------------------------------------------------------------------- | ---------------------------------------------------------- | -------- | ---------- | -------------- |
| [DATA-0006](DATA-0006-sqlite-cache.md)                                    | Utiliser SQLite comme cache V1                             | acceptée | 2026-06-22 | non            |
| [DATA-0010](DATA-0010-v2-sqlite-fts5.md)                                  | Préparer la V2 avec SQLite FTS5                            | acceptée | 2026-06-22 | non            |
| [DATA-0014](DATA-0014-catalog-db-isolation.md)                            | Isoler le catalogue V2 dans `catalog.db`                   | acceptée | 2026-07-03 | oui            |
| [DATA-0015](DATA-0015-fts5-contentless-delete.md)                         | Utiliser FTS5 `contentless-delete` comme index dérivé      | acceptée | 2026-07-03 | oui            |
| [DATA-0021](DATA-0021-tenir-un-journal-local-separe-et-optionnel.md)      | Tenir un journal local des recherches, séparé et optionnel | acceptée | 2026-12-25 | non            |
| [DATA-0024](DATA-0024-decouper-les-sections-longues-avec-recouvrement.md) | Découper les sections longues avec recouvrement            | acceptée | 2026-12-25 | non            |

### Général (`GEN`)

| ADR                                                                                | Décision                                                                  | Statut   | Date       | Règle Archgate |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------- | ---------- | -------------- |
| [GEN-0001](GEN-0001-typescript-node.md)                                            | Utiliser TypeScript et Node.js                                            | acceptée | 2026-06-22 | oui            |
| [GEN-0013](GEN-0013-sdk-mcp-v2-start-decision.md)                                  | Conserver le SDK MCP de génération 1.x                                    | acceptée | 2026-07-03 | oui            |
| [GEN-0019](GEN-0019-tenir-le-registre-d-adr-au-format-archgate.md)                 | Tenir le registre d'ADR au format Archgate, selon trois gabarits          | acceptée | 2026-12-25 | oui            |
| [GEN-0022](GEN-0022-distribuer-sous-windows-par-un-setup-utilisateur-et-un-zip.md) | Distribuer sous Windows par un setup utilisateur et un ZIP au même moteur | acceptée | 2026-12-25 | non            |

### Sécurité (`SEC`)

| ADR                                                                      | Décision                                                 | Statut   | Date       | Règle Archgate |
| ------------------------------------------------------------------------ | -------------------------------------------------------- | -------- | ---------- | -------------- |
| [SEC-0009](SEC-0009-securite-reseau.md)                                  | Bloquer les réseaux privés et contrôler les redirections | acceptée | 2026-06-22 | oui            |
| [SEC-0023](SEC-0023-respecter-robots-txt-avant-chaque-telechargement.md) | Respecter robots.txt avant chaque téléchargement         | acceptée | 2026-12-25 | non            |
