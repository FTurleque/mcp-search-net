---
id: DATA-0006
title: 'Utiliser SQLite comme cache V1'
domain: data
rules: false
---

# Utiliser SQLite comme cache V1

## Context

Les appels Web doivent être sobres, rapides et résilients sans créer une base de connaissance permanente.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Utiliser SQLite avec les tables explicites `search_cache`, `content_cache` et `schema_migrations`, des TTL, validateurs HTTP, hash, nettoyage et stale fallback. Le cache peut être désactivé ou abandonné après panne selon la configuration.

Périmètre : `src/infrastructure/cache`, `migrations/`. Hors périmètre : le catalogue ([DATA-0014](DATA-0014-catalog-db-isolation.md)) et l'historique.

## Do's and Don'ts

### Do

- Exposer l'état du cache dans la réponse : `HIT`, `MISS`, `STALE_FALLBACK` ou `DISABLED`.
- Ajouter une migration numérotée pour toute évolution de schéma.

### Don't

- Ne pas utiliser le cache comme catalogue, index plein texte ou synchronisation durable.
- Ne pas réécrire une migration publiée.

## Consequences

### Positive

- Un fournisseur en panne peut être compensé par une entrée expirée autorisée.

### Negative

- Le cache ne fournit ni catalogue, ni FTS, ni synchronisation documentaire.

### Risks

- Base corrompue ou inouvrable : `cache.continueOnError` décide de poursuivre sans cache.

## Compliance and Enforcement

### Automated Enforcement

- `tests/infrastructure/sqlite-cache-repository.test.ts` et tests de résilience. Aucune règle Archgate propre ; [DATA-0014](DATA-0014-catalog-db-isolation.md) vérifie la séparation des schémas.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 8.3](../arc42/08-concepts-transverses.md)
- Ancien emplacement : `docs/adr/ADR-006-sqlite-cache.md`
