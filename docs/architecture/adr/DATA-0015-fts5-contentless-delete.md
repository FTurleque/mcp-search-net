---
id: DATA-0015
title: 'Utiliser FTS5 `contentless-delete` comme index dérivé'
domain: data
rules: true
---

# Utiliser FTS5 `contentless-delete` comme index dérivé

## Context

La V2 fournit une recherche locale, multi-document, rapide et reproductible. Le contenu métier vit dans `document_sections` ; l'index plein texte doit rester dérivé et reconstructible.

### Alternatives

- **FTS5 `external content`** : écartée, sa cohérence applicative avec `document_sections` est plus délicate.
- **Table contentless historique** : écartée, mise à jour et suppression moins pratiques.

## Decision

**Statut : acceptée (2026-07-03).** Origine : cadrage de la V2.

Utiliser un index FTS5 `contentless-delete` (`document_section_fts`) dans `catalog.db`. L'index n'est pas une source de vérité.

- La correspondance est exclusivement `document_section_fts.rowid = document_sections.id` ; recherches et vérifications rejoignent la table métier par `rowid`.
- `CatalogRepository.commitDocumentRevision` écrit document, version, sections et index dans une transaction unique, puis bascule `documents.current_version_id` en dernier.
- Une entrée utilisateur devient une requête FTS par requête préparée et tokenisation contrôlée ; une requête vide est rejetée, la longueur, le timeout et le budget de résultats sont bornés.
- `catalog rebuild-index` reconstruit l'index ; `catalog verify` contrôle sa cohérence avec le catalogue.

Périmètre : index plein texte du catalogue. Hors périmètre : les embeddings ([BE-0018](BE-0018-local-embeddings-evaluation.md)), un moteur externe et le format des extraits.

## Do's and Don'ts

### Do

- Recréer l'index avec `content = ''` et `contentless_delete = 1` dans toute migration qui le touche.
- Garder l'index et la révision dans la même transaction.

### Don't

- Ne pas lire un contenu métier dans l'index.
- Ne pas concaténer une entrée utilisateur dans une requête SQL ou FTS.

## Consequences

### Positive

- Index local, compact, reconstructible, sans service externe.

### Negative

- La recherche sémantique n'est pas couverte.
- La qualité dépend des pondérations et du découpage en sections.

### Risks

- Divergence entre index et sections : détectée par `catalog verify` et au démarrage.

## Compliance and Enforcement

### Automated Enforcement

- Règle Archgate `fts-index-is-contentless-delete`.
- Tests d'intégration du catalogue.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 8.3](../arc42/08-concepts-transverses.md)
- Texte d'origine, mesures et preuves datées : [fiche 0015](../../project/history/adr/mise-en-oeuvre/0015-fts5-contentless-delete.md)
- Ancien emplacement : `docs/adr/ADR-015-fts5-contentless-delete.md`
