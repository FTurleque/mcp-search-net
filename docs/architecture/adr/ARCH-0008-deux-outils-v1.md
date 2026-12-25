---
id: ARCH-0008
title: 'Limiter la V1 à deux outils MCP'
domain: architecture
rules: false
---

# Limiter la V1 à deux outils MCP

## Context

La découverte d'URL et l'extraction ciblée couvrent le besoin prioritaire tout en limitant la surface d'attaque.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Exposer exactement `search_web` et `fetch_url` dans le sous-contrat V1. Le premier ne télécharge pas les résultats ; le second ne recherche ni ne suit les liens automatiquement.

Périmètre : sous-contrat Web V1. Hors périmètre : les outils du catalogue ([ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md)).

## Do's and Don'ts

### Do

- Garder la découverte (`search_web`) et la lecture (`fetch_url`) dans deux outils distincts.

### Don't

- Ne pas faire télécharger une page de résultat par `search_web`.
- Ne pas faire suivre des liens ou rechercher par `fetch_url`.

## Consequences

### Positive

- Le contrat est simple à auditer et tester.

### Negative

- Les opérations documentaires, versions et synchronisations relèvent de la V2.

### Risks

- Aucun risque propre identifié dans la décision d'origine.

## Compliance and Enforcement

### Automated Enforcement

- Tests de `tests/application/` et de `tests/contract/`. L'inventaire complet est contrôlé par la règle d'[ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md).

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Complétée par : [ARCH-0011](ARCH-0011-v1-v2-boundary.md) et [ARCH-0020](ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md)
- Ancien emplacement : `docs/adr/ADR-008-deux-outils-v1.md`
