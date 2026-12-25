# Section 9 — Décisions architecturales (index ADR)

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

---

Les décisions en vigueur vivent dans [`docs/architecture/adr/`](../adr/README.md), au format Archgate. Cette section en donne la vue d'ensemble sans en recopier le contenu.

## 9.1 Index des ADR

### Architecture (`ARCH`)

| ADR                                                                                           | Décision                                                             | Statut   | Date       | Règle Archgate |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------- | ---------- | -------------- |
| [ARCH-0002](../adr/ARCH-0002-mcp-stdio.md)                                                    | Utiliser le transport MCP STDIO                                      | acceptée | 2026-06-22 | oui            |
| [ARCH-0003](../adr/ARCH-0003-architecture-hexagonale.md)                                      | Retenir une architecture hexagonale simplifiée                       | acceptée | 2026-06-22 | oui            |
| [ARCH-0007](../adr/ARCH-0007-sans-llm-interne.md)                                             | Ne pas utiliser de LLM interne                                       | acceptée | 2026-06-22 | oui            |
| [ARCH-0008](../adr/ARCH-0008-deux-outils-v1.md)                                               | Limiter la V1 à deux outils MCP                                      | acceptée | 2026-06-22 | non            |
| [ARCH-0011](../adr/ARCH-0011-v1-v2-boundary.md)                                               | Figer la frontière entre la V1 et la V2 documentaire                 | acceptée | 2026-06-22 | non            |
| [ARCH-0020](../adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md) | Exposer le catalogue par des outils ciblés, annotés selon leur effet | acceptée | 2026-12-25 | oui            |

### Backend (`BE`)

| ADR                                                      | Décision                                                     | Statut   | Date       | Règle Archgate |
| -------------------------------------------------------- | ------------------------------------------------------------ | -------- | ---------- | -------------- |
| [BE-0004](../adr/BE-0004-searxng.md)                     | Utiliser SearXNG pour la recherche                           | acceptée | 2026-06-22 | non            |
| [BE-0005](../adr/BE-0005-crawl4ai.md)                    | Utiliser Crawl4AI pour l'extraction                          | acceptée | 2026-06-22 | non            |
| [BE-0017](../adr/BE-0017-search-quality-strategy-v2.md)  | Choisir la stratégie de recherche V2 sur benchmark mesuré    | acceptée | 2026-07-29 | non            |
| [BE-0018](../adr/BE-0018-local-embeddings-evaluation.md) | Évaluer les embeddings locaux sans les intégrer avant preuve | acceptée | 2026-08-06 | non            |

### Données (`DATA`)

| ADR                                                                              | Décision                                                   | Statut   | Date       | Règle Archgate |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------- | ---------- | -------------- |
| [DATA-0006](../adr/DATA-0006-sqlite-cache.md)                                    | Utiliser SQLite comme cache V1                             | acceptée | 2026-06-22 | non            |
| [DATA-0010](../adr/DATA-0010-v2-sqlite-fts5.md)                                  | Préparer la V2 avec SQLite FTS5                            | acceptée | 2026-06-22 | non            |
| [DATA-0014](../adr/DATA-0014-catalog-db-isolation.md)                            | Isoler le catalogue V2 dans `catalog.db`                   | acceptée | 2026-07-03 | oui            |
| [DATA-0015](../adr/DATA-0015-fts5-contentless-delete.md)                         | Utiliser FTS5 `contentless-delete` comme index dérivé      | acceptée | 2026-07-03 | oui            |
| [DATA-0021](../adr/DATA-0021-tenir-un-journal-local-separe-et-optionnel.md)      | Tenir un journal local des recherches, séparé et optionnel | acceptée | 2026-12-25 | non            |
| [DATA-0024](../adr/DATA-0024-decouper-les-sections-longues-avec-recouvrement.md) | Découper les sections longues avec recouvrement            | acceptée | 2026-12-25 | non            |

### Général (`GEN`)

| ADR                                                                                       | Décision                                                                  | Statut   | Date       | Règle Archgate |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------- | ---------- | -------------- |
| [GEN-0001](../adr/GEN-0001-typescript-node.md)                                            | Utiliser TypeScript et Node.js                                            | acceptée | 2026-06-22 | oui            |
| [GEN-0013](../adr/GEN-0013-sdk-mcp-v2-start-decision.md)                                  | Conserver le SDK MCP de génération 1.x                                    | acceptée | 2026-07-03 | oui            |
| [GEN-0019](../adr/GEN-0019-tenir-le-registre-d-adr-au-format-archgate.md)                 | Tenir le registre d'ADR au format Archgate, selon trois gabarits          | acceptée | 2026-12-25 | oui            |
| [GEN-0022](../adr/GEN-0022-distribuer-sous-windows-par-un-setup-utilisateur-et-un-zip.md) | Distribuer sous Windows par un setup utilisateur et un ZIP au même moteur | acceptée | 2026-12-25 | non            |

### Sécurité (`SEC`)

| ADR                                                                             | Décision                                                 | Statut   | Date       | Règle Archgate |
| ------------------------------------------------------------------------------- | -------------------------------------------------------- | -------- | ---------- | -------------- |
| [SEC-0009](../adr/SEC-0009-securite-reseau.md)                                  | Bloquer les réseaux privés et contrôler les redirections | acceptée | 2026-06-22 | oui            |
| [SEC-0023](../adr/SEC-0023-respecter-robots-txt-avant-chaque-telechargement.md) | Respecter robots.txt avant chaque téléchargement         | acceptée | 2026-12-25 | non            |

## 9.2 Relations entre décisions

- [ARCH-0008](../adr/ARCH-0008-deux-outils-v1.md) est complétée par [ARCH-0020](../adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md).
- [DATA-0010](../adr/DATA-0010-v2-sqlite-fts5.md) est précisée par [DATA-0015](../adr/DATA-0015-fts5-contentless-delete.md) et [BE-0017](../adr/BE-0017-search-quality-strategy-v2.md).
- [BE-0018](../adr/BE-0018-local-embeddings-evaluation.md) prolonge [BE-0017](../adr/BE-0017-search-quality-strategy-v2.md).
- [DATA-0021](../adr/DATA-0021-tenir-un-journal-local-separe-et-optionnel.md) complète [DATA-0014](../adr/DATA-0014-catalog-db-isolation.md) pour la troisième base.
- [SEC-0023](../adr/SEC-0023-respecter-robots-txt-avant-chaque-telechargement.md) complète [SEC-0009](../adr/SEC-0009-securite-reseau.md).
- L'ADR 0016, remplacé par [ARCH-0020](../adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md), est dans les [archives](../../project/history/adr/README.md).
- L'ADR 0012, remplacé par [GEN-0013](../adr/GEN-0013-sdk-mcp-v2-start-decision.md), est dans les [archives](../../project/history/adr/README.md).

## 9.3 ADR à créer (lacunes identifiées)

| Sujet                                         | Justification                                                                             |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Prototype vectoriel local (suite BE-0018)** | À créer lorsque le prototype démarrera, couvrant persistance, packaging, licence, offline |
