---
id: ARCH-0003
title: 'Retenir une architecture hexagonale simplifiée'
domain: architecture
rules: true
---

# Retenir une architecture hexagonale simplifiée

## Context

SearXNG, Crawl4AI, SQLite et MCP doivent rester remplaçables et testables sans réseau.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Séparer domaine, application et ports, infrastructure, présentation MCP et bootstrap. Les dépendances pointent vers l'intérieur et les handlers ne portent aucune logique métier.

| Couche             | Peut importer du projet                    |
| ------------------ | ------------------------------------------ |
| `domain`           | rien d'autre que `domain`                  |
| `application`      | `domain`                                   |
| `infrastructure`   | `domain`, `application`                    |
| `presentation`     | `domain`, `application`                    |
| `bootstrap`, `cli` | toutes les couches (points de composition) |

Périmètre : `src/`. Hors périmètre : `tests/` et `scripts/`.

## Do's and Don'ts

### Do

- Définir un port dans `src/application/ports/` pour toute entrée-sortie d'un cas d'usage.
- Composer les adaptateurs dans `src/bootstrap/container.ts` ou dans une commande de `src/cli`.

### Don't

- Ne pas importer un package externe ou un module Node dans `src/domain`.
- Ne pas importer `infrastructure` depuis `application` ou `presentation`.

## Consequences

### Positive

- Les tests substituent les ports et les changements techniques restent localisés.

### Negative

- Cette séparation ajoute quelques interfaces, jugées acceptables pour la sécurité et la maintenabilité.

### Risks

- Une règle métier peut glisser dans un handler sans violer d'import : la revue la cherche.

## Compliance and Enforcement

### Automated Enforcement

- Règle Archgate `layer-imports-point-inward`, second exécutant de `tests/architecture/hexagonal-import-boundaries.test.ts` (suite Vitest, jouée par `npm run check`).

### Manual Enforcement

- La revue vérifie qu'un handler valide, appelle un seul cas d'usage et met en forme.

### Écarts constatés

- 2026-12-25 — `list_docs` et `read_doc_section` appellent `CatalogRepository` depuis leur handler, sans cas d'usage (`src/presentation/mcp/catalog-tools-registration.ts`, `listDocs` et `readDocSection`). Suite : décision du mainteneur, par deux cas d'usage ou une exception écrite pour les lectures directes.
- 2026-12-25 — `CLAUDE.md` et `AGENTS.md` limitent `infrastructure` à `application/ports` ; le code importe aussi des types et fonctions de `application/use-cases` et `application/services`. Suite : aligner la règle ou le code.

## References

- Vue arc42 : [section 5](../arc42/05-vue-blocs.md)
- Ancien emplacement : `docs/adr/ADR-003-architecture-hexagonale.md`
