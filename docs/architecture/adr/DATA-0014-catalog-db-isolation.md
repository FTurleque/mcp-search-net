---
id: DATA-0014
title: 'Isoler le catalogue V2 dans `catalog.db`'
domain: data
rules: true
---

# Isoler le catalogue V2 dans `catalog.db`

## Context

Le cache V1 est soumis à TTL et peut être purgé ; le catalogue V2 est durable, versionné et reconstructible. Mélanger les migrations V2 dans le flux du cache risquerait de créer des tables métier dans la base opportuniste.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-07-03).** Origine : cadrage de la V2.

La V2 utilise une base SQLite distincte : `.data/cache.sqlite` est le cache supprimable, `.data/catalog.db` le catalogue durable. Le catalogue dispose de son propre runner de migrations (`catalog-migrations/`), de sa propre connexion, de ses propres repositories et de ses propres tests d'intégration.

1. Le cache V1 ne référence jamais le catalogue V2.
2. Le catalogue V2 ne dépend jamais du contenu du cache V1.
3. Les outils V1 utilisent uniquement `cache.sqlite`.
4. Les outils et resources V2 lisent uniquement `catalog.db`.
5. L'index FTS5 est dérivé du catalogue et peut être reconstruit.
6. La suppression de `cache.sqlite` ne supprime jamais un document du catalogue.
7. La reconstruction de `catalog.db` est une opération explicite.

Une migration appliquée n'est jamais réécrite : le registre conserve son nom et son empreinte SHA-256 normalisée.

Périmètre : `migrations/`, `catalog-migrations/`, `src/infrastructure/cache`, `src/infrastructure/catalog`. Hors périmètre : `history.sqlite`, troisième base décrite en [section 8.3](../arc42/08-concepts-transverses.md).

## Do's and Don'ts

### Do

- Ajouter une migration numérotée `CNNN__` pour toute évolution du catalogue.
- Refuser au démarrage des chemins de bases identiques.

### Don't

- Ne pas créer de table du catalogue dans `migrations/`, ni de table du cache dans `catalog-migrations/`.
- Ne pas réécrire une migration publiée.

## Consequences

### Positive

- Séparation forte entre cache supprimable et base métier.
- Sauvegarde et restauration plus claires, tests de migration isolés, risque de corruption croisée réduit.

### Negative

- Plusieurs connexions et stratégies de maintenance à gérer.
- Documentation d'exploitation plus importante.

### Risks

- Chemins configurés vers le même fichier : refusés par `assertDistinctDatabasePaths`.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate `migration-streams-are-disjoint` et `database-paths-are-checked-at-startup`.
- Runners de migrations protégés par empreinte et leurs tests d'intégration.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 8.3](../arc42/08-concepts-transverses.md)
- Schéma : [catalogue V2](../../developer/reference/catalog-schema-v2.md)
- Texte d'origine, mesures et preuves datées : [fiche 0014](../../project/history/adr/mise-en-oeuvre/0014-catalog-db-isolation.md)
- Ancien emplacement : `docs/adr/ADR-014-catalog-db-isolation.md`
