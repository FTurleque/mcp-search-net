---
id: BE-0018
title: 'Évaluer les embeddings locaux sans les intégrer avant preuve'
domain: backend
rules: false
---

# Évaluer les embeddings locaux sans les intégrer avant preuve

## Context

L'étude devait dire si un modèle **local**, redistribuable et sans API commerciale améliore assez le rappel sémantique pour justifier le coût d'un index vectoriel. Le candidat évalué est `minishlab/potion-multilingual-128M`.

### Critères de décision

Prototype autorisé si gain absolu Recall@10 ou nDCG@10 ≥ 0,02, **et** gain de rappel ≥ 0,10 sur les paraphrases ou le multi-document, **et** p95 de la fusion ≤ 150 ms à environ 10 000 sections.

### Alternatives

| Méthode           | Recall@10 | Paraphrases | Multi-document | p95          |
| ----------------- | --------- | ----------- | -------------- | ------------ |
| FTS5/BM25         | 0,6167    | 0           | 0              | non consigné |
| Embeddings locaux | 0,8528    | 0,70        | 0,4167         | 2,756 ms     |
| Fusion RRF        | 0,8528    | 0,70        | 0,4167         | 28,216 ms    |

Mesure du 6 août 2026, run `31124100736`.

## Decision

**Statut : acceptée (2026-08-06).** Origine : étude autorisée par [BE-0017](BE-0017-search-quality-strategy-v2.md), issue 32.

```text
recommendation: prototype-local-vector-index
adoptEmbeddingRuntimeNow: false
```

Un **prototype produit séparé** d'index vectoriel local est autorisé. Le runtime reste FTS5/BM25 : aucune dépendance Python, aucun modèle, index vectoriel ou surface MCP n'est ajouté.

Même si les seuils passent, l'intégration runtime reste `NON` tant qu'un prototype ne prouve pas :

- persistance et reconstruction de l'index ;
- comportement de synchronisation incrémentale ;
- packaging Windows et Docker ;
- licence et redistribution du modèle ;
- fonctionnement hors ligne après installation ;
- absence de régression majeure sur API exacte, identifiants et configuration ;
- budget mémoire acceptable sur une machine développeur.

Une intégration exige ces preuves et un nouvel ADR.

Périmètre : recherche du catalogue et dépendances distribuées. Hors périmètre : `scripts/benchmark-local-embeddings.py`, outil de recherche non distribué.

## Do's and Don'ts

### Do

- Garder le prototype séparé du runtime.

### Don't

- Ne pas ajouter Python, `model2vec`, un modèle ou un moteur vectoriel aux dépendances distribuées.

## Consequences

### Positive

- Un gain de rappel est démontré sans alourdir l'installation.

### Negative

- Les paraphrases et les questions multi-document restent mal servies par le produit.

### Risks

- Résultat obtenu sur corpus synthétique ; un corpus réel peut le contredire.

## Compliance and Enforcement

### Automated Enforcement

- `npm run check:audit-invariants` vérifie les termes de cette décision.
- Règle `no-llm-or-inference-dependency` d'[ARCH-0007](ARCH-0007-sans-llm-interne.md).

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Texte d'origine, mesures et preuves datées : [fiche 0018](../../project/history/adr/mise-en-oeuvre/0018-local-embeddings-evaluation.md)
- Ancien emplacement : `docs/adr/ADR-018-local-embeddings-evaluation.md`
