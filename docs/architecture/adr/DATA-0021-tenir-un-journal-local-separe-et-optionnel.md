---
id: DATA-0021
title: 'Tenir un journal local des recherches, séparé et optionnel'
domain: data
rules: false
---

# Tenir un journal local des recherches, séparé et optionnel

## Context

Un développeur peut vouloir relire les recherches faites par son agent. Le cache ne le permet pas : ses entrées expirent, s'évincent et se partagent entre deux appels identiques. Une requête de recherche peut aussi révéler un sujet de travail confidentiel.

### Critères de décision

La confidentialité par défaut prime, puis l'indépendance vis-à-vis de la recherche principale.

### Alternatives

- **Réutiliser `cache.sqlite`** : écartée, l'expiration effacerait des occurrences. Analyse du 2026-12-25.
- **Activer le journal par défaut** : écartée, il conserverait des requêtes sans accord explicite. Analyse du 2026-12-25.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, qui consigne un choix en place dans le code.

1. Les occurrences de `search_web` et `search_docs` vont dans une base dédiée, `history.sqlite`, avec son propre flux de migrations `history-migrations/`.
2. `history.enabled` et `history.exposeTool` valent `false` par défaut et dans les profils Windows et Docker. Le profil de développement les active. Une mise à jour Windows ramène à `false` une valeur `true` héritée d'un ancien défaut.
3. `list_search_history` n'est enregistré que si `history.exposeTool` vaut `true`.
4. Une panne du journal ne change jamais le résultat d'une recherche.
5. Le journal garde la requête validée, des paramètres non secrets et des métadonnées bornées ; il ne garde aucun contenu de page ou de section.
6. La conservation est bornée par `history.retentionDays` (90 par défaut) et `history.maxEntries` (20 000 par défaut).

Périmètre : `src/infrastructure/history`, `history-migrations`, l'outil `list_search_history`. Hors périmètre : `fetch_url`, `list_docs` et `read_doc_section`, qui ne sont pas journalisés.

## Do's and Don'ts

### Do

- Passer toute écriture par `SafeSearchHistoryRepository`, qui nettoie l'enregistrement et absorbe la panne.

### Don't

- Ne pas activer le journal dans un profil de production livré.
- Ne pas y écrire un contenu téléchargé, un en-tête ou un secret.

## Consequences

### Positive

- Aucune requête n'est conservée sans choix de l'utilisateur.
- L'expiration du cache n'efface pas le journal.

### Negative

- Une troisième base et un troisième flux de migrations à maintenir et à livrer.

### Risks

- Journal activé puis oublié : la durée et le nombre d'entrées restent bornés.

### Réversibilité

Le journal se désactive par configuration ; le fichier existant n'est pas supprimé.

## Compliance and Enforcement

### Automated Enforcement

- Valeurs par défaut et migration : `tests/infrastructure/application-config.test.ts` et `tests/security/windows-upgrade-contract.test.ts`.
- `tests/application/search-history-exposure.test.ts`, `tests/infrastructure/search-history-resilience.test.ts` et `tests/infrastructure/search-history-readonly-retention.test.ts`.
- Règles Archgate de [DATA-0014](DATA-0014-catalog-db-isolation.md) : tables et chemins des trois bases distincts.

### Manual Enforcement

- La revue vérifie qu'un nouveau champ journalisé ne porte ni secret ni contenu.

## References

- Vue arc42 : [section 8.3](../arc42/08-concepts-transverses.md)
- Contrat : [`list_search_history`](../../developer/reference/tools.md)
- Réglages : [configuration](../../user/configuration.md)
