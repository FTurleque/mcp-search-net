---
id: GEN-0001
title: 'Utiliser TypeScript et Node.js'
domain: general
rules: true
---

# Utiliser TypeScript et Node.js

## Context

Le serveur doit intégrer le SDK MCP officiel, exécuter un transport STDIO portable et conserver des contrats strictement typés.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Utiliser TypeScript strict sur Node.js 24 LTS, avec compilation ESM NodeNext, lockfile npm, sortie unique dans `build/`, nettoyage avant compilation et `noEmitOnError: true`.

Périmètre : tout le code du dépôt, la CI, l'image Docker et la distribution Windows. Hors périmètre : le choix de la version du SDK MCP ([GEN-0013](GEN-0013-sdk-mcp-v2-start-decision.md)).

## Do's and Don'ts

### Do

- Déclarer la version majeure de Node dans `engines.node` et l'aligner dans `.node-version` et `.nvmrc`.
- Garder `strict` et `noEmitOnError` actifs.

### Don't

- Ne pas élargir `engines.node` à une autre version majeure sans remplacer cette décision.
- Ne pas produire d'artefact hors de `build/`.

## Consequences

### Positive

- Les erreurs de types sont bloquantes en CI.
- Le runtime majeur est vérifié avant la suite de tests.

### Negative

- Le projet dépend du cycle LTS de Node et doit planifier ses migrations de runtime.

### Risks

- Fin de support de Node 24 : risque R02 du [registre](../risks/register.md).

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate `node-major-is-consistent` et `typescript-stays-strict`.
- `npm run check:runtime`, `npm run typecheck` et `src/bootstrap/runtime-guard.ts`.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 2](../arc42/02-contraintes.md)
- Ancien emplacement : `docs/adr/ADR-001-typescript-node.md`
