---
id: ARCH-0011
title: 'Figer la frontière entre la V1 et la V2 documentaire'
domain: architecture
rules: false
---

# Figer la frontière entre la V1 et la V2 documentaire

## Context

La V1 fournit une recherche Web et l'extraction contrôlée d'une URL. La V2 ajoute un catalogue documentaire sans transformer le cache opportuniste en base métier permanente.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : clôture du contrat V1.

1. Le cache V1 est opportuniste, soumis à TTL et entièrement supprimable.
2. Le catalogue V2 est un objet métier distinct du cache.
3. Les tables V1 `search_cache` et `content_cache` ne sont jamais réutilisées comme index V2.
4. L'index FTS5 est dérivé du catalogue, reconstructible et stocké séparément.
5. Les seuls outils MCP publics V1 sont `search_web` et `fetch_url`.
6. Leurs noms, entrées, enveloppes de sortie, codes d'erreur et invariants de sécurité sont gelés.
7. La synchronisation V2 est pilotée par une CLI ou un worker dédié.
8. Les opérations de synchronisation ne sont pas exposées librement au LLM.
9. Les migrations SQL sont numérotées, additives et transactionnelles. Celles de la V1 ne créent que `schema_migrations`, `search_cache` et `content_cache`, sans aucune table de catalogue ou d'index.

Périmètre : contrats publics, stockage et exploitation des deux versions. Hors périmètre : le détail des outils V2 ([ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md)).

## Do's and Don'ts

### Do

- Faire évoluer la V2 par ses propres modèles, tables, migrations et processus d'exploitation.

### Don't

- Ne pas faire dépendre la V2 de la présence ou du contenu du cache V1.
- Ne pas exposer une synchronisation par un outil MCP.

## Consequences

### Positive

- Le contrat V1 reste stable pour ses consommateurs.

### Negative

- Deux stockages et deux cycles de maintenance.

### Risks

- Aucun risque propre identifié dans la décision d'origine.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate de [DATA-0014](DATA-0014-catalog-db-isolation.md) et d'[ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md).

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Précisée par : [DATA-0014](DATA-0014-catalog-db-isolation.md) et [ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md)
- Ancien emplacement : `docs/adr/ADR-011-v1-v2-boundary.md`
