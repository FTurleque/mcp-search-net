---
id: ARCH-0007
title: 'Ne pas utiliser de LLM interne'
domain: architecture
rules: true
---

# Ne pas utiliser de LLM interne

## Context

La réduction de contexte doit être reproductible, locale, économique et indépendante d'un quota IA.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Utiliser des règles déterministes et une pertinence lexicale locale pour classer les résultats et sections. Aucun SDK ou appel LLM n'est autorisé dans le serveur.

Périmètre : dépendances d'exécution et `src/`. Hors périmètre : les outils de mesure de `scripts/`, non distribués.

## Do's and Don'ts

### Do

- Classer par des règles lisibles et testées dans `src/domain/services`.

### Don't

- Ne pas ajouter de SDK LLM, de runtime d'inférence ou de modèle aux dépendances d'exécution.
- Ne pas présenter un score comme une probabilité de vérité.

## Consequences

### Positive

- Les scores restent explicables et bornés.

### Negative

- Pas de sélection sémantique avancée ; l'étude des embeddings suit [BE-0018](BE-0018-local-embeddings-evaluation.md).

### Risks

- Une dépendance inconnue de la liste de la règle passerait ; la revue des dépendances la rattrape.

## Compliance and Enforcement

### Automated Enforcement

- Règle Archgate `no-llm-or-inference-dependency`.

### Manual Enforcement

- Revue de toute nouvelle dépendance d'exécution.

## References

- Vue arc42 : [section 4](../arc42/04-strategie-solution.md)
- Ancien emplacement : `docs/adr/ADR-007-sans-llm-interne.md`
