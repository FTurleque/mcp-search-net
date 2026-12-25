# Section 4 — Stratégie de solution

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

---

## 4.1 Principes architecturaux

| #   | Principe                                                                                                  | Application dans le code                                                                                                                                                  |
| --- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | **Architecture hexagonale** — le domaine est protégé des détails techniques                               | `src/domain/` n'importe rien d'`infrastructure/`, MCP SDK, SQLite, YAML ni Zod (ARCH-0003)                                                                                |
| P2  | **Ports et adaptateurs** — chaque service externe est abstrait par un port                                | `SearchProvider`, `ContentFetcher`, `CacheRepository`, `CatalogRepository`, `UrlSecurityPolicy`, `DnsResolver`, `SearchHistoryRepository`, `Clock`, `Telemetry`, `Logger` |
| P3  | **Confiance zéro envers les entrées** — toute URL, contenu Web et argument outil est traité comme hostile | Validation Zod en entrée, SSRF systématique, neutralisation HTML avant Crawl4AI                                                                                           |
| P4  | **Séparation des contrats V1/V2** — le cache opportuniste et le catalogue durable ne se mélangent jamais  | Bases SQLite distinctes, migrations séparées, outils dédiés (ARCH-0011, DATA-0014)                                                                                        |
| P5  | **Pas de LLM, pas d'API commerciale** — tout traitement est déterministe et local                         | Classement BM25, règles de pertinence lexicales, pas d'embedding en runtime (ARCH-0007, BE-0018)                                                                          |
| P6  | **Immuabilité des décisions de migration SQL** — une migration appliquée ne change jamais                 | SHA-256 normalisé de chaque migration, runner qui refuse toute dérive (DATA-0014)                                                                                         |
| P7  | **STDIO réservé au JSON-RPC** — aucun `console.log` dans le code de production                            | `stderr` pour tous les logs structurés ; CI vérifie l'absence de pollution `stdout`                                                                                       |

---

## 4.2 Style de décomposition

Le code est organisé en cinq couches et une CLI. Les **dépendances d'import pointent exclusivement vers l'intérieur** :

```
presentation  →  application  →  domain
infrastructure  →  application/ports
bootstrap, cli  →  tout (points de composition)
```

| Couche             | Dossier                 | Rôle                                                                          |
| ------------------ | ----------------------- | ----------------------------------------------------------------------------- |
| **Domaine**        | `src/domain/`           | Modèles, objets de valeur, règles déterministes, hiérarchie d'erreurs stables |
| **Application**    | `src/application/`      | Ports (interfaces), cas d'usage, services d'application                       |
| **Infrastructure** | `src/infrastructure/`   | Adaptateurs : SearXNG, Crawl4AI, SQLite, YAML, DNS, horloge, logs             |
| **Présentation**   | `src/presentation/mcp/` | Schémas Zod, handlers MCP, formatage texte, resources MCP                     |
| **Bootstrap**      | `src/bootstrap/`        | Composition des dépendances, cycle de vie STDIO, garde de version Node        |
| **CLI**            | `src/cli/`              | Commandes du catalogue : processus distinct, seul lieu de ses écritures       |

---

## 4.3 Technologies structurantes

| Technologie                 | Version épinglée    | Rôle                                                            |
| --------------------------- | ------------------- | --------------------------------------------------------------- |
| Node.js                     | 24 LTS (`>=24 <25`) | Runtime — imposé par GEN-0001                                   |
| TypeScript                  | 5.9.3               | Langage — strict mode + ESM NodeNext                            |
| `@modelcontextprotocol/sdk` | 1.32.3              | Transport STDIO + registration outils/resources                 |
| `better-sqlite3`            | 13.0.3              | Cache V1, catalogue V2 et journal, FTS5, transactions atomiques |
| `zod`                       | 4.x                 | Validation entrées/sorties, schémas d'outils MCP                |
| `yaml`                      | 2.x                 | Chargement de la configuration et du registre de sources        |
| `pdfjs-dist`                | 6.2.108             | Extraction texte depuis PDF (hors OCR)                          |
| SearXNG                     | digest `d0f6ccf9…`  | Méta-recherche Web — Docker local                               |
| Crawl4AI                    | digest `385042cb…`  | Extraction HTML — Docker local                                  |

---

## 4.4 Mécanismes répondant aux objectifs qualité

| Attribut           | Mécanisme                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sécurité**       | `PublicUrlSecurityPolicy` : blocklist IP, validation DNS, re-validation post-redirect, limitation des ports ; `PreparedHtmlSanitizer` : neutralisation avant Crawl4AI |
| **Fiabilité**      | `SafeCacheRepository` : fallback contrôlé si erreur SQLite ; stale réservé aux pannes transitoires ; catalogue vérifié fail-closed ; codes d'erreur stables           |
| **Maintenabilité** | Architecture hexagonale, ports injectables, tests par couche, `npm run check` automatisé                                                                              |
| **Performance**    | Cache SQLite TTL + LRU global borné en entrées/octet ; FTS5 BM25 p95 < 20 ms ; index C008 ; chunks C009 exhaustifs                                                    |
| **Portabilité**    | ZIP Windows auto-extractible avec Node.js 24 embarqué, installateur Inno Setup, configuration 100 % par variables d'environnement                                     |
| **Auditabilité**   | Logs structurés JSON sur `stderr`, `requestId` de corrélation, codes d'erreur publics stables, `schemaVersion` dans chaque réponse                                    |

---

## 4.5 Liens vers les décisions architecturales

| ADR                                                      | Décision                         |
| -------------------------------------------------------- | -------------------------------- |
| [GEN-0001](../adr/GEN-0001-typescript-node.md)           | TypeScript + Node.js 24          |
| [ARCH-0002](../adr/ARCH-0002-mcp-stdio.md)               | Transport MCP STDIO              |
| [ARCH-0003](../adr/ARCH-0003-architecture-hexagonale.md) | Architecture hexagonale          |
| [ARCH-0007](../adr/ARCH-0007-sans-llm-interne.md)        | Pas de LLM interne               |
| [SEC-0009](../adr/SEC-0009-securite-reseau.md)           | Blocage des réseaux privés       |
| [ARCH-0011](../adr/ARCH-0011-v1-v2-boundary.md)          | Frontière V1/V2                  |
| [DATA-0014](../adr/DATA-0014-catalog-db-isolation.md)    | Isolation `catalog.db`           |
| [BE-0017](../adr/BE-0017-search-quality-strategy-v2.md)  | Stratégie de recherche FTS5/BM25 |
| [BE-0018](../adr/BE-0018-local-embeddings-evaluation.md) | Évaluation embeddings locaux     |
