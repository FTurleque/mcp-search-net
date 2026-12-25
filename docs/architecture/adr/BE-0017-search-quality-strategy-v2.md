---
id: BE-0017
title: 'Choisir la stratégie de recherche V2 sur benchmark mesuré'
domain: backend
rules: false
---

# Choisir la stratégie de recherche V2 sur benchmark mesuré

## Context

FTS5/BM25 sert la recherche du catalogue. Un prototype dit « semantic/hybrid » n'utilisait ni embedding ni modèle appris, mais un hachage lexical, et le premier benchmark (cinq requêtes) ne permettait pas de conclure.

### Critères de décision

Baseline FTS5/BM25 à 10 000 sections : Recall@10 ≥ 0,85, MRR@10 ≥ 0,70, nDCG@10 ≥ 0,75, p95 ≤ 150 ms.

Reranker lexical, pour être retenu : gain absolu Recall@10 ou nDCG@10 ≥ 0,02, p95 ≤ 150 ms, ratio p95 ≤ 2,5.

### Alternatives

| Option                 | Recall@10      | nDCG@10        | p95            | Verdict                               |
| ---------------------- | -------------- | -------------- | -------------- | ------------------------------------- |
| FTS5/BM25              | 0,74           | 0,74           | 17,246 ms      | conservée, sous les seuils de qualité |
| Reranker lexical hashé | 0,74           | 0,74           | 17,939 ms      | écartée, gain nul                     |
| Embeddings locaux      | non mesuré ici | non mesuré ici | non mesuré ici | étude séparée                         |

Mesure du 29 juillet 2026 ; protocole et rapport dans la fiche citée en références.

## Decision

**Statut : acceptée (2026-07-29).** Origine : jalon V2.13, issue 16.

1. Conserver FTS5/BM25 comme stratégie du produit.
2. Ne pas généraliser le reranker lexical hashé : son gain mesuré est nul.
3. Autoriser une étude séparée d'embeddings **locaux** pour les paraphrases et le rappel multi-document.
4. Ne pas intégrer d'embeddings sans benchmark comparatif dédié, sur corpus réel ou plus représentatif.
5. Ne pas introduire d'API commerciale obligatoire.

Les noms décrivent la technologie réelle : `HashedLexicalVectorizer`, `rerankScore`, `combinedScore`, `fts5-hashed-lexical-rerank`.

Périmètre : recherche du catalogue et son vocabulaire public. Hors périmètre : la recherche Web.

## Do's and Don'ts

### Do

- Mesurer MRR@10, nDCG@10, Recall@10, Precision@5, zero-result rate et p95 avant toute généralisation.

### Don't

- Ne pas nommer « sémantique » un traitement lexical.
- Ne pas présenter un résultat sur corpus synthétique comme une preuve sur des documentations réelles.

## Consequences

### Positive

- Recherche locale, sans coût d'API, au vocabulaire exact.

### Negative

- La baseline manque les seuils Recall@10 et nDCG@10, surtout sur les paraphrases et le multi-document.

### Risks

- Le corpus est synthétique : la portée externe des conclusions est limitée.

## Compliance and Enforcement

### Automated Enforcement

- `npm run benchmark:v2:search-quality`, à la demande. Aucune règle Archgate.

### Manual Enforcement

- La revue exige une mesure reproductible pour toute complexité ajoutée à la recherche.

## References

- Vue arc42 : [section 10](../arc42/10-exigences-qualite.md)
- Suite : [BE-0018](BE-0018-local-embeddings-evaluation.md)
- Texte d'origine, mesures et preuves datées : [fiche 0017](../../project/history/adr/mise-en-oeuvre/0017-search-quality-strategy-v2.md)
- Ancien emplacement : `docs/adr/ADR-017-search-quality-strategy-v2.md`
