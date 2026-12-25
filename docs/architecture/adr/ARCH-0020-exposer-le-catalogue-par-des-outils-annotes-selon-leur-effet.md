---
id: ARCH-0020
title: 'Exposer le catalogue par des outils ciblés, annotés selon leur effet'
domain: architecture
rules: true
---

# Exposer le catalogue par des outils ciblés, annotés selon leur effet

## Context

La V2 permet de rechercher dans le catalogue et de lire un contexte documentaire stable, sans donner au LLM les opérations de synchronisation. Un client MCP se fie aux annotations d'un outil pour décider d'une demande de confirmation ou d'un nouvel essai : elles doivent dire ce que l'appel fait réellement. `search_web` et `fetch_url` peuvent écrire le cache ; `search_web` et `search_docs` peuvent écrire le journal local.

### Critères de décision

L'exactitude de l'annonce faite au client prime, puis la stabilité du contrat `schemaVersion = "1.0"`.

### Alternatives

- **Annoncer tous les outils en lecture seule et idempotents** : écartée, l'annonce serait fausse pour les trois outils qui écrivent. Analyse du 2026-12-25.
- **Retirer les écritures de ces outils** : écartée, le cache et le journal sont des fonctions du produit. Analyse du 2026-12-25.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, en remplacement d'ARCH-0016.

Exposer un outil de recherche compact (`search_docs`), deux lectures ciblées (`list_docs`, `read_doc_section`) et des resources paginées pour les sources, documents, versions et sections. `search_web` et `fetch_url` gardent leur contrat V1. `list_search_history` s'y ajoute sur activation explicite ([DATA-0021](DATA-0021-tenir-un-journal-local-separe-et-optionnel.md)). Aucun alias n'est exposé.

| Outil                                                  | `readOnlyHint` | `idempotentHint` | `openWorldHint` |
| ------------------------------------------------------ | -------------- | ---------------- | --------------- |
| `search_web`, `fetch_url`                              | `false`        | `false`          | `true`          |
| `search_docs`                                          | `false`        | `false`          | `false`         |
| `list_docs`, `read_doc_section`, `list_search_history` | `true`         | `true`           | `false`         |

- Aucun outil n'est destructif (`destructiveHint = false`).
- Workflow recommandé : `search_docs`, choisir 1 à 3 résultats, `read_doc_section`.
- Les resources sont en lecture seule ; collections, tailles sérialisées et sections sont bornées par le serveur.
- Tant que `schemaVersion` vaut `1.0`, une évolution est additive : ni champ renommé ou supprimé, ni type ou sens changé, ni budget élargi en silence, ni opération en lecture seule rendue mutable. Toute rupture exige une nouvelle version de schéma.
- Initialisation, ajout de source, synchronisation, reconstruction d'index et purge restent dans la CLI.

Périmètre : `src/presentation/mcp`. Hors périmètre : le sous-contrat Web, gelé par [ARCH-0011](ARCH-0011-v1-v2-boundary.md).

## Do's and Don'ts

### Do

- Documenter tout outil enregistré dans `docs/developer/reference/tools.md`.
- Annoter un outil selon ses écritures locales, cache et journal compris.
- Lire par identifiant ou par page, sans charger le catalogue complet.

### Don't

- Ne pas exposer d'opération mutable du catalogue par MCP.
- Ne pas rompre `schemaVersion = "1.0"`.

## Consequences

### Positive

- Le client reçoit une annonce exacte de l'effet de chaque appel.
- Taille de réponse indépendante de la taille du catalogue pour les parcours paginés.

### Negative

- Un client peut demander une confirmation pour une recherche, parce qu'elle écrit le cache ou le journal.
- Les clients MCP peuvent exposer des sous-ensembles différents des capacités.

### Risks

- Client qui n'expose pas les resources : `search_docs` et `read_doc_section` suffisent au workflow.

### Réversibilité

Changer une annotation modifie le contrat observé par les clients et demande leur requalification.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate `registered-tools-match-reference`, `tools-are-never-destructive` et `tool-annotations-match-effect`.
- `npm run docs:check`, `tests/presentation/mcp-tool-annotations.test.ts` et `tests/e2e/mcp-stdio.test.ts`.

### Manual Enforcement

- La revue vérifie qu'un nouvel outil qui écrit est ajouté à la liste `WRITING_TOOLS` de la règle.
- Requalification native des clients après une évolution notable.

## References

- Vue arc42 : [section 3.4](../arc42/03-contexte-perimetre.md)
- Contrat : [outils MCP](../../developer/reference/tools.md)
- Remplace : [ARCH-0016](../../project/history/adr/0016-mcp-v2-tools-resources.md)
