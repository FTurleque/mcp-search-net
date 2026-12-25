---
id: GEN-0019
title: "Tenir le registre d'ADR au format Archgate, selon trois gabarits"
domain: general
rules: true
---

# Tenir le registre d'ADR au format Archgate, selon trois gabarits

## Context

Deux emplacements d'ADR et un format libre ne permettent ni à un agent de lire les décisions applicables à ses fichiers, ni à un outil d'en vérifier une partie. MINOS, NEXUS et MORPHEUS tiennent leur registre au format Archgate ; un mainteneur unique gagne à garder la même convention partout.

### Alternatives

- **Garder `docs/adr/` au format libre** : écartée, Archgate ne lit pas ces fichiers.
- **Registre dans `.archgate/adrs/`** : écartée, les décisions sortiraient du dossier d'architecture.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, alignement sur MINOS, NEXUS et MORPHEUS.

1. `docs/architecture/adr/` est le registre unique, lu par Archgate (`paths.adrs` de `.archgate/config.json`). `.archgate/adrs/` ne contient que `.gitkeep`.
2. Un ADR s'appelle `{PRÉFIXE}-{NNNN}-{slug}.md`. Le préfixe est celui du domaine (`ARCH`, `BE`, `DATA`, `GEN`, `SEC`) ; le numéro est unique, archives comprises, et ne change jamais. Le titre `#` reprend le `title`.
3. Un ADR suit le plus court des trois gabarits de `gabarit/` ; `Decision` s'ouvre par le statut et sa date et porte le périmètre.
4. Une contrainte vérifiable par lecture de fichiers porte une règle compagnon `{ID}-{slug}.rules.ts`. Les fonctions partagées y sont recopiées à l'identique depuis `gabarit/fonctions-communes.ts`, car une règle ne peut importer aucun fichier local.
5. Un ADR remplacé ou rejeté quitte le registre pour `docs/project/history/adr/`, avec un bandeau qui dit ce qui le remplace.
6. Le contrôle Archgate se lance à la demande et complète `npm run check`, qui reste le contrôle de la CI.

Périmètre : `docs/architecture/adr`, `docs/project/history/adr`, `.archgate`. Hors périmètre : le contenu des décisions.

## Do's and Don'ts

### Do

- Partir d'un gabarit et prendre le numéro suivant de l'index.
- Ajouter l'ADR à `README.md` et à la section 9 d'arc42.

### Don't

- Ne pas lancer `archgate adr create`, qui numérote par domaine.
- Ne pas changer le sens d'une décision acceptée : écrire l'ADR qui la remplace.

## Consequences

### Positive

- Les agents reçoivent les décisions applicables par `archgate review-context`.
- Même convention dans les quatre dépôts.

### Negative

- Un outil de plus à connaître, hors de la CI.

### Risks

- Une règle peut diverger du test qui fait foi ; le test a raison et la règle se corrige.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate de ce fichier : nommage, unicité, index, titre, gabarit, archives, `.archgate/adrs`.
- `npm run docs:check` vérifie l'index et les liens.

### Manual Enforcement

- La revue vérifie qu'un ADR tranche entre de vraies options et ne raconte pas son chantier.

## References

- Vue arc42 : [section 9](../arc42/09-decisions.md)
- Guide : [Archgate](../../developer/archgate.md)
