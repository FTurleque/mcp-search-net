> **Archivé.** Décision remplacée par [ARCH-0020](../../../architecture/adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md).

# ARCH-0016 — Exposer la V2 avec des outils ciblés et des resources MCP bornées

## Context

La V2 doit permettre de rechercher dans le catalogue et de fournir un contexte documentaire stable, sans transformer les opérations de synchronisation en actions librement appelables par le LLM. Les outils conviennent aux actions paramétrées, les resources aux données adressables.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : remplacée (2026-12-25), acceptée le 2026-07-03.** Origine : cadrage de la V2.

Exposer un outil de recherche compact (`search_docs`), deux lectures ciblées (`list_docs`, `read_doc_section`) et des resources paginées pour les sources, documents, versions et sections. `search_web` et `fetch_url` gardent leur contrat V1. Aucun alias n'est exposé.

- Workflow recommandé : `search_docs`, choisir 1 à 3 résultats, `read_doc_section`.
- Tous les outils annoncent `readOnlyHint = true`, `destructiveHint = false` et `idempotentHint = true` ; les outils Web sont `openWorldHint = true`, ceux du catalogue `openWorldHint = false`.
- Les resources sont en lecture seule ; collections, tailles sérialisées et sections sont bornées par le serveur.
- Tant que `schemaVersion` vaut `1.0`, une évolution est additive : ni champ renommé ou supprimé, ni type ou sens changé, ni budget élargi en silence, ni opération en lecture seule rendue mutable. Toute rupture exige une nouvelle version de schéma.
- Initialisation, ajout de source, synchronisation, reconstruction d'index et purge restent dans la CLI.

Périmètre : `src/presentation/mcp`. Hors périmètre : le sous-contrat Web, gelé par [ARCH-0011](../../../architecture/adr/ARCH-0011-v1-v2-boundary.md).

## Do's and Don'ts

### Do

- Documenter tout outil enregistré dans `docs/developer/reference/tools.md`.
- Lire par identifiant ou par page, sans charger le catalogue complet.

### Don't

- Ne pas exposer d'opération mutable du catalogue par MCP.
- Ne pas rompre `schemaVersion = "1.0"`.

## Consequences

### Positive

- Taille de réponse indépendante de la taille du catalogue pour les parcours paginés.
- Moins de surface d'action mutable exposée au LLM.

### Negative

- Les clients MCP peuvent exposer des sous-ensembles différents des capacités.
- Toute évolution incompatible nécessite une nouvelle version de contrat.

### Risks

- Client qui n'expose pas les resources : `search_docs` et `read_doc_section` suffisent au workflow.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate `registered-tools-match-reference` et `tools-are-never-destructive`.
- `npm run docs:check`, `tests/contract/` et `tests/e2e/mcp-stdio.test.ts`.

### Manual Enforcement

- Requalification native des clients après une évolution notable.

### Écarts constatés

- 2026-12-25 — La décision fixe `readOnlyHint = true` et `idempotentHint = true` pour tous les outils. Le code annonce `false` pour `search_web`, `fetch_url` (`src/presentation/mcp/web-tools-registration.ts:42` et `:84`) et `search_docs` (`src/presentation/mcp/catalog-tools-registration.ts:143`), qui peuvent écrire le cache ou l'historique. L'[état courant](../../governance/current-state.md) décrit le comportement du code. Suite : décision du mainteneur, par un ADR de remplacement ou un retour du code.
- 2026-12-25 — La décision porte sur cinq outils. Le code enregistre aussi `list_search_history` quand `history.exposeTool` est vrai (`src/presentation/mcp/search-history-tool.ts`). Aucun ADR ne porte ce choix ni la base `history.sqlite`. Suite : ADR à écrire.

## References

- Vue arc42 : [section 3.4](../../../architecture/arc42/03-contexte-perimetre.md)
- Contrat : [outils MCP](../../../developer/reference/tools.md)
- Texte d'origine, mesures et preuves datées : [fiche 0016](mise-en-oeuvre/0016-mcp-v2-tools-resources.md)
- Ancien emplacement : `docs/adr/ADR-016-mcp-v2-tools-resources.md`
