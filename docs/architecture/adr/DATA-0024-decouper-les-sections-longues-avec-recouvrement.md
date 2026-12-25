---
id: DATA-0024
title: 'Découper les sections longues avec recouvrement'
domain: data
rules: false
---

# Découper les sections longues avec recouvrement

## Context

Le catalogue indexe et rend des sections. Une section trop longue dilue le classement de FTS5 et dépasse ce qu'un agent peut lire en un appel. Une coupe franche peut séparer deux phrases qui se complètent.

L'alternative, garder une section entière quelle que soit sa taille, est écartée : une page sans titre deviendrait une seule section non bornée. Analyse du 2026-12-25.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, qui consigne un choix en place dans le code.

1. Une section de plus de 12 000 caractères Unicode est découpée avant l'écriture en base et l'indexation.
2. Deux morceaux voisins partagent 400 caractères.
3. Chaque morceau garde le titre et le chemin de titres de sa section ; à partir du deuxième, son ancre porte le suffixe `-part-N`.
4. Empreinte, nombre de caractères et nombre de mots sont recalculés pour chaque morceau.
5. Ces valeurs sont des constantes du serveur, hors configuration.

Périmètre : écriture des sections par `src/infrastructure/catalog/sqlite-catalog-repository.ts`. Hors périmètre : le découpage par titres Markdown, fait en amont.

## Do's and Don'ts

### Do

- Compter en caractères Unicode, jamais en octets ni en unités UTF-16.
- Mesurer la qualité de recherche avant de changer une des deux valeurs ([BE-0017](BE-0017-search-quality-strategy-v2.md)).

### Don't

- Ne pas dédoublonner deux morceaux de même empreinte placés à deux endroits du document.

## Consequences

### Positive

- Taille de section bornée en base, dans l'index et dans les réponses.

### Negative

- Le texte recouvert est stocké et indexé deux fois ; deux résultats voisins peuvent se répéter.
- `read_doc_section` rend 8 000 caractères au plus : la fin d'un morceau plus long n'est pas lisible par cet outil.

### Risks

- La coupe ignore les phrases et les blocs de code. Réévaluer si un benchmark montre une perte de rappel.

## Compliance and Enforcement

### Automated Enforcement

- `tests/infrastructure/audit-catalog-remediation.test.ts` : bornes, recouvrement, ordre et morceaux identiques.

### Manual Enforcement

- La revue demande une resynchronisation du catalogue si une valeur change.

## References

- Vue arc42 : [section 8.3](../arc42/08-concepts-transverses.md)
- Index : [DATA-0015](DATA-0015-fts5-contentless-delete.md)
