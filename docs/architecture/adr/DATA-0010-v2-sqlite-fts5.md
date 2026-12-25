---
id: DATA-0010
title: 'Préparer la V2 avec SQLite FTS5'
domain: data
rules: false
---

# Préparer la V2 avec SQLite FTS5

## Context

La V2 gère un catalogue, des versions, la fraîcheur et une recherche multi-document.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1, pour préparation de la V2.

Retenir SQLite FTS5 et BM25 comme premier socle lexical V2. Les embeddings ne sont considérés qu'après un benchmark démontrant un gain.

Périmètre : recherche du catalogue. Hors périmètre : la forme de l'index ([DATA-0015](DATA-0015-fts5-contentless-delete.md)) et l'étude des embeddings ([BE-0018](BE-0018-local-embeddings-evaluation.md)).

## Do's and Don'ts

### Do

- Mesurer avant d'ajouter une autre stratégie de recherche.

### Don't

- Ne pas introduire de table FTS dans `cache.sqlite`.

## Consequences

### Positive

- Aucun moteur externe à exploiter.

### Negative

- La recherche reste lexicale.

### Risks

- Rappel insuffisant sur les paraphrases : risque R01 du [registre](../risks/register.md).

## Compliance and Enforcement

### Automated Enforcement

- Règle de séparation des schémas de [DATA-0014](DATA-0014-catalog-db-isolation.md).

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Précisée par : [DATA-0015](DATA-0015-fts5-contentless-delete.md) et [BE-0017](BE-0017-search-quality-strategy-v2.md)
- Ancien emplacement : `docs/adr/ADR-010-v2-sqlite-fts5.md`
