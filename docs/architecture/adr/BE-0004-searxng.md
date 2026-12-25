---
id: BE-0004
title: 'Utiliser SearXNG pour la recherche'
domain: backend
rules: false
---

# Utiliser SearXNG pour la recherche

## Context

La V1 doit rechercher le Web sans API commerciale obligatoire et recevoir des résultats JSON structurés.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Utiliser une instance SearXNG locale derrière le port `SearchProvider`, avec format JSON explicitement activé, timeout et réponse validée par Zod.

Périmètre : `src/infrastructure/search`, `config/searxng`, `compose.yaml`. Hors périmètre : le classement des résultats, qui appartient au domaine.

## Do's and Don'ts

### Do

- Valider toute réponse SearXNG par un schéma Zod.
- Mapper une panne vers un code d'erreur public stable.

### Don't

- Ne pas rendre une API de recherche commerciale obligatoire.
- Ne pas télécharger les pages trouvées depuis `search_web`.

## Consequences

### Positive

- Aucun quota ni clé commerciale.

### Negative

- La qualité dépend des moteurs configurés.

### Risks

- Panne de l'instance : un cache expiré autorisé peut être servi ([DATA-0006](DATA-0006-sqlite-cache.md)).

## Compliance and Enforcement

### Automated Enforcement

- `tests/contract/provider-contract.test.ts` et les tests de `tests/infrastructure/`. Aucune règle Archgate.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 3](../arc42/03-contexte-perimetre.md)
- Ancien emplacement : `docs/adr/ADR-004-searxng.md`
