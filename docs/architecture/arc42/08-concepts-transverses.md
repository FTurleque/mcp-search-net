# Section 8 — Concepts transverses

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

---

## 8.1 Identité et accès

- **Aucune authentification utilisateur** : le serveur fait confiance au processus appelant (l'IDE).
- **Token Crawl4AI** : transmis par variable d'environnement `MCP_CRAWL4AI_TOKEN`, jamais exposé dans les réponses MCP.
- **Secret SearXNG** : uniquement nécessaire au démarrage de SearXNG (Docker Compose), non utilisé par le serveur MCP lui-même.
- **Credentials dans les URLs** : refusés explicitement (`url.username !== ''` → `BlockedAddressError`).

---

## 8.2 Sécurité

### Validation SSRF (`PublicUrlSecurityPolicy`)

1. Validation du protocole (HTTP/HTTPS uniquement, `allowHttp` contrôlé par profil).
2. Rejet des credentials dans l'URL.
3. Blocage des noms d'hôtes locaux (`localhost`, `*.local`, `*.internal`).
4. Validation du port contre la liste `allowedPorts` (80, 443 par défaut).
5. Résolution DNS → blocage des plages privées/réservées/loopback/CGNAT/multicast.
6. Épinglage de l'adresse approuvée pour la connexion.
7. Même processus appliqué après **chaque redirection**.

### Neutralisation HTML (`PreparedHtmlSanitizer`)

Avant d'envoyer un document HTML à Crawl4AI via `raw://`, les attributs de chargement de ressources (`src`, `href`, `srcdoc`, …) et les éléments actifs (`<script>`, `<iframe>`, `<object>`, …) sont supprimés. Les blocs actifs mal formés ou non fermés sont abandonnés.

### Contenu externe non fiable

Toutes les réponses JSON MCP contenant du contenu Web ou documentaire sont marquées `EXTERNAL_UNTRUSTED_CONTENT`. Le serveur n'exécute jamais le contenu récupéré comme instruction.

### robots.txt

Décision : [SEC-0023](../adr/SEC-0023-respecter-robots-txt-avant-chaque-telechargement.md). Chargé depuis la racine de l'origine uniquement ; appliqué à toutes les ressources de l'origine, y compris les chemins se terminant par `/robots.txt`. Supporte les jokers `*`, l'ancre terminale `$` et la priorité `Allow` à spécificité égale. Le budget d’octets est partagé entre `robots.txt`, redirections et ressource cible ; la deadline de l’opération couvre aussi les validations initiale/finale et le fallback natif Crawl4AI.

---

## 8.3 Données

### Schéma de cache V1 (`cache.sqlite`)

| Table               | Rôle                                  | TTL par défaut                              |
| ------------------- | ------------------------------------- | ------------------------------------------- |
| `search_cache`      | Résultats de recherche                | 1 h                                         |
| `content_cache`     | Contenu Markdown extrait              | 24 h (docs) / 6 h (README) / 24 h (sitemap) |
| `cache_usage`       | Compteurs d'entrées et d'octets       | —                                           |
| `schema_migrations` | Versions de migrations V1 (V001–V005) | —                                           |

### Schéma catalogue V2 (`catalog.db`)

Migrations C001–C014, appliquées dans l'ordre, immuables (checksum SHA-256) :

| Migration | Table créée / modifiée                              | Rôle                                                       |
| --------- | --------------------------------------------------- | ---------------------------------------------------------- |
| C001      | `catalog_sources`                                   | Sources documentaires                                      |
| C002      | `documents`                                         | Documents catalogués                                       |
| C003      | `document_versions`                                 | Versions avec ETag / hash                                  |
| C004      | `document_sections`                                 | Sections de contenu (≤ 12 000 chars)                       |
| C005      | `document_aliases`, `sync_runs`, `staleness_events` | Alias, runs et événements de péremption                    |
| C006      | `document_section_fts` (FTS5 classique)             | Index plein texte (initial, cf. C007)                      |
| C007      | `document_section_fts` (FTS5 contentless-delete)    | Index reconstruit selon DATA-0015 + triggers de cohérence  |
| C008      | Index de pagination                                 | Optimisation des filtres langue/statut                     |
| C009      | Reconstruction de `document_sections`               | Identité par occurrence ; répétitions de hash permises     |
| C010      | `sync_runs`                                         | Type de run                                                |
| C011      | `document_versions`                                 | Promotion de version en attente                            |
| C012      | Index de langue                                     | Comparaison insensible à la casse                          |
| C013      | `sync_runs`                                         | Bail et signe de vie du processus propriétaire             |
| C014      | Déclencheurs sur `sync_runs`                        | Refus de deux synchronisations concurrentes de même portée |

### Schéma du journal (`history.sqlite`)

Décision : [DATA-0021](../adr/DATA-0021-tenir-un-journal-local-separe-et-optionnel.md). H001 crée `search_history`. Le journal est désactivé par défaut ; activé, il garde 90 jours et 20 000 entrées par défaut. Il stocke la requête validée, des paramètres non secrets et des métadonnées d'exécution, jamais un contenu de page ou de section.

### Politique de rétention

- `cache.sqlite` : supprimable à tout moment sans perte métier.
- `history.sqlite` : supprimable, borné en durée et en nombre d'entrées.
- `catalog.db` : durable ; reconstruction explicite via `catalog rebuild-index`.

---

## 8.4 Interfaces et versionnement

- **Contrat MCP** : `schemaVersion = "1.0"` dans toutes les réponses JSON. Évolutions compatibles uniquement tant que la version reste à `"1.0"` (champs additifs, pas de renommage ni suppression).
- **Codes d'erreur publics** : stables par conception — `BLOCKED_ADDRESS`, `SEARCH_PROVIDER_UNAVAILABLE`, `CONTENT_PROVIDER_UNAVAILABLE`, `INVALID_ARGUMENT`, `INVALID_URL`, `REQUEST_TIMEOUT`, `RESPONSE_TOO_LARGE`, `HTTP_ERROR`, `NO_RELEVANT_CONTENT`, etc.
- **Annotations MCP** : décrites en [section 3.4](03-contexte-perimetre.md) ; la décision est dans [ARCH-0020](../adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md).

---

## 8.5 Gestion des erreurs

```mermaid
flowchart LR
    entry["Appel outil MCP"] --> uc["Use case"]
    uc --> ok["Succès\nToolExecution.status = success"]
    uc --> partial["Partiel\nstatus = partial + warnings"]
    uc --> err["ApplicationError\n(sous-classe)"]
    err --> tc["executeToolCall()\ntool-call.ts"]
    tc --> mapped["MCP isError:true\n{code stable, sans stack trace}"]
    tc --> log["StructuredLogger.error()\nsur stderr"]
```

- Les erreurs inattendues sont capturées par `executeToolCall` et mappées vers `INTERNAL_ERROR`.
- La stack trace et les messages internes ne quittent jamais le processus.
- En cas de panne du cache, le serveur continue avec `DISABLED` (si `continueOnError: true`).

---

## 8.6 Résilience

| Scénario                | Comportement                                                                    |
| ----------------------- | ------------------------------------------------------------------------------- |
| SearXNG transitoire     | Stale si disponible pour réseau, timeout, 408/425/429/5xx ; sinon erreur stable |
| SearXNG 4xx permanent   | Erreur propagée sans `STALE_FALLBACK`                                           |
| Crawl4AI indisponible   | `CONTENT_PROVIDER_UNAVAILABLE`                                                  |
| Cache SQLite inouvrable | Poursuite avec `DisabledCacheRepository` si `continueOnError: true`             |
| Journal indisponible    | Recherche servie normalement ; panne écrite sur `stderr`                        |
| Catalogue SQLite absent | Création/migrations puis vérification ; base vide saine acceptée                |
| Catalogue incohérent    | Démarrage échoue avec `ConfigurationError` sur `stderr`                         |
| Timeout réseau          | `RequestTimeoutError` → code `REQUEST_TIMEOUT`                                  |
| Trop de redirections    | `TooManyRedirectsError` → code `TOO_MANY_REDIRECTS`                             |
| Réponse > 10 Mo         | `ResponseTooLargeError` → code `RESPONSE_TOO_LARGE`                             |

---

## 8.7 Configuration

Ordre de priorité (le dernier écrase) :

1. Valeurs par défaut Zod (`applicationConfigSchema`)
2. Fichier YAML (`MCP_CONFIG_PATH`)
3. Variables d'environnement (`MCP_*`)
4. Paramètres d'outil entrants — dans les maxima absolus configurés

Variables d'environnement supportées : `MCP_CONFIG_PATH`, `MCP_PROFILE`, `MCP_LOG_LEVEL`, `MCP_CACHE_PATH`, `MCP_CATALOG_PATH`, `MCP_HISTORY_PATH`, `MCP_OFFICIAL_SOURCES_PATH`, `MCP_SEARXNG_URL`, `MCP_CRAWL4AI_URL`, `MCP_CRAWL4AI_TOKEN`, `MCP_ALLOWED_PUBLIC_PORTS`.

---

## 8.8 Observabilité

- **Logs structurés JSON** sur `stderr` uniquement (jamais sur `stdout`).
- **Niveaux** : `debug`, `info`, `warning`, `error` (configurable par `MCP_LOG_LEVEL`).
- **Corrélation** : chaque appel outil génère un `requestId` UUID v4, propagé dans tous les logs et événements de télémétrie.
- **Événements clés** : `server_started`, `server_stopped`, `cache_hit`, `cache_miss`, `provider_called`, `provider_failed`, `url_blocked`, `uncaught_exception`, `unhandled_rejection`.
- **Rapports de tests** : `JSON` dans `.data/test-reports/`, rapports de couverture V8 dans `coverage/`.

---

## 8.9 Persistance

| Données                | Stockage                         | Politique                                                                                                                                         |
| ---------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Résultats de recherche | `cache.sqlite` / `search_cache`  | TTL 1 h, stale retention 7 j                                                                                                                      |
| Contenu Web            | `cache.sqlite` / `content_cache` | TTL 6–24 h selon type                                                                                                                             |
| Sources documentaires  | `catalog.db`                     | Permanentes, CRUD CLI                                                                                                                             |
| Documents / versions   | `catalog.db`                     | Versionnés, purge explicite                                                                                                                       |
| Sections de contenu    | `catalog.db`                     | ≤ 12 000 chars/section, morceaux recouvrants de 400 caractères ([DATA-0024](../adr/DATA-0024-decouper-les-sections-longues-avec-recouvrement.md)) |
| Index FTS5             | `catalog.db` (dérivé)            | Reconstructible (`catalog rebuild-index`)                                                                                                         |

Les deux namespaces du cache partagent une limite LRU globale de 2 000 entrées et 256 Mio de
payloads JSON sérialisés par défaut. La rétention stale est appliquée avant ces deux bornes.

---

## 8.10 Performance

| Opération                   | Mesure observée                              | Seuil          |
| --------------------------- | -------------------------------------------- | -------------- |
| FTS5/BM25 p50               | 0,79 ms (10 000 sections, V2.13)             | —              |
| FTS5/BM25 p95               | 17,2 ms (10 000 sections, V2.13)             | ≤ 150 ms       |
| Recall@10 FTS5              | 0,74 (V2.13) ; 0,617 (benchmark #32)         | —              |
| Recall@10 embeddings locaux | 0,853 (benchmark #32, prototype non intégré) | —              |
| Download max                | 10 Mo                                        | Limite absolue |
| Timeout fetch               | 20 s                                         | Limite absolue |

---

## 8.11 Concurrence

- `better-sqlite3` est synchrone ; les opérations SQLite ne sont pas concurrentes au sein d'un même processus Node.js.
- La passerelle HTTP limite la concurrence à `maxConcurrency` connexions simultanées (défaut : 4).
- L'historique de throttling par origine est borné par un cache LRU pour éviter la croissance mémoire illimitée.
- Un `FileLeaseLock` protège les opérations CLI de catalogue contre les exécutions simultanées.

---

## 8.12 Tests

| Suite               | Contenu                                              | Commande                              |
| ------------------- | ---------------------------------------------------- | ------------------------------------- |
| `required`          | Tests essentiels sans réseau ni Docker               | `npm run test:required`               |
| `unit`              | Règles domaine, value-objects, ranking               | `npm run test:unit`                   |
| `contract`          | Contrat MCP STDIO, schémas Zod                       | `npm run test:contract`               |
| `security`          | SSRF, bloquage URL, DNS rebinding, intégrité release | `npm run test:security`               |
| `resilience`        | Panne cache, panne provider, stale                   | `npm run test:resilience`             |
| `performance`       | Seuils de latence (passerelle HTTP)                  | `npm run test:performance`            |
| `integration`       | SQLite en mémoire, config, migrations                | `npm run test:integration`            |
| `e2e:deterministic` | Processus réel STDIO sans réseau                     | `npm run test:e2e:deterministic`      |
| `e2e:live`          | Appels réels SearXNG + Crawl4AI                      | `npm run test:e2e` (nécessite Docker) |

---

## 8.13 Déploiement et rollback

- **Déploiement local** : `npm run build && npm start` ou `npm run dev`.
- **Rollback** : revenir au `build/` précédent ou re-builder depuis un tag git.
- **Windows** : l'installateur sauvegarde les fichiers clients avant modification ; la désinstallation ne retire que les entrées marquées `managed`.
- **Docker** : images figées par digest — pas de mise à jour silencieuse.
- **Catalogue** : `catalog.db` est préservé à la désinstallation par défaut ; suppression uniquement avec `-PurgeData`.
