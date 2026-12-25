# Section 5 — Vue des blocs (statique)

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

---

## 5.1 Diagramme C4 Level 2 — Container

Type : C4 niveau 2. Portée : processus et bases de `mcp-search-net`. Le serveur MCP et la CLI du catalogue sont deux processus Node.js distincts, issus du même code.

```mermaid
C4Container
    title Conteneurs de mcp-search-net

    Person(dev, "Développeur", "Configure et alimente le catalogue")
    System_Ext(llm, "Agent LLM", "Client MCP")

    System_Boundary(sys, "mcp-search-net") {
        Container(server, "Serveur MCP", "Node.js 24, TypeScript", "Expose les outils et les resources")
        Container(cli, "CLI catalogue", "Node.js 24, TypeScript", "Initialise, synchronise, vérifie et purge le catalogue")
        ContainerDb(cache, "cache.sqlite", "SQLite", "Cache Web supprimable")
        ContainerDb(catalog, "catalog.db", "SQLite FTS5", "Catalogue documentaire durable")
        ContainerDb(history, "history.sqlite", "SQLite", "Journal opt-in des recherches")
    }

    System_Ext(searxng, "SearXNG", "Méta-recherche Web")
    System_Ext(crawl4ai, "Crawl4AI", "Rendu de secours")
    System_Ext(web, "Web public", "Pages et robots.txt")

    Rel(llm, server, "Appelle", "MCP JSON-RPC, STDIO")
    Rel(dev, cli, "Lance", "ligne de commande")
    Rel(server, cache, "Lit et écrit")
    Rel(server, catalog, "Lit ; applique les migrations au démarrage")
    Rel(server, history, "Lit et écrit si activé")
    Rel(cli, catalog, "Lit et écrit")
    Rel(server, searxng, "Cherche", "HTTP JSON")
    Rel(server, crawl4ai, "Fait rendre", "HTTP JSON, raw://")
    Rel(server, web, "Télécharge", "HTTP(S)")
    Rel(cli, web, "Télécharge les documents à synchroniser", "HTTP(S)")
```

---

## 5.2 Diagramme C4 Level 3 — Composants de la couche Application

Type : C4 niveau 3. Portée : cas d'usage appelés par le serveur MCP et ports qu'ils utilisent.

```mermaid
C4Component
    title Couche Application, cas d'usage du serveur

    Container_Boundary(app, "src/application") {
        Component(searchWeb, "TrackedSearchWeb", "cas d'usage", "Cherche, classe et journalise ; étend SearchWeb")
        Component(fetchUrl, "FetchUrl", "cas d'usage", "Lit une URL et sélectionne ses sections")
        Component(searchDocs, "TrackedSearchCatalogDocuments", "cas d'usage", "Cherche dans le catalogue et journalise ; étend SearchCatalogDocuments")
        Component(listHistory, "ListSearchHistory", "cas d'usage", "Pagine le journal")
        Component(searchProvider, "«interface» SearchProvider", "port", "Recherche brute")
        Component(contentFetcher, "«interface» ContentFetcher", "port", "Extraction d'une URL")
        Component(urlPolicy, "«interface» UrlSecurityPolicy", "port", "Validation SSRF")
        Component(sources, "«interface» OfficialSourceRegistry", "port", "Sources officielles")
        Component(cacheRepo, "«interface» CacheRepository", "port", "Cache Web")
        Component(catalogRepo, "«interface» CatalogRepository", "port", "Catalogue")
        Component(historyRepo, "«interface» SearchHistoryRepository", "port", "Journal")
    }

    Rel(searchWeb, searchProvider, "Cherche par")
    Rel(searchWeb, sources, "Classe avec")
    Rel(searchWeb, cacheRepo, "Lit et écrit")
    Rel(searchWeb, historyRepo, "Journalise dans")
    Rel(fetchUrl, urlPolicy, "Valide par")
    Rel(fetchUrl, contentFetcher, "Extrait par")
    Rel(fetchUrl, sources, "Qualifie avec")
    Rel(fetchUrl, cacheRepo, "Lit et écrit")
    Rel(searchDocs, catalogRepo, "Cherche dans")
    Rel(searchDocs, historyRepo, "Journalise dans")
    Rel(listHistory, historyRepo, "Lit")
```

Les ports `DnsResolver`, `Clock`, `Telemetry` et `Logger` complètent la liste de `src/application/ports/`.

La CLI appelle les autres cas d'usage, tous fondés sur `CatalogRepository` : `LoadCatalogSources`, `PlanCatalogSync`, `SyncCatalogDocuments` (qui utilise aussi `ContentFetcher`), `MaintainCatalog`, `RebuildCatalogIndex`, `PurgeCatalogVersions`, `VerifyCatalog` et `RerankedSearchCatalogDocuments`, réservé à la mesure.

---

## 5.3 Diagramme C4 Level 3 — Composants de la couche Infrastructure

Type : C4 niveau 3. Portée : adaptateurs du chemin Web et des trois bases.

```mermaid
C4Component
    title Couche Infrastructure, adaptateurs

    Container_Boundary(infra, "src/infrastructure") {
        Component(searxngAdp, "«adapter» SearxngSearchProvider", "TypeScript", "Implémente SearchProvider")
        Component(fetcher, "«adapter» Crawl4aiContentFetcher", "TypeScript", "Implémente ContentFetcher : extraction statique puis rendu de secours")
        Component(gateway, "«adapter» SecureHttpGateway", "TypeScript", "Connexion épinglée, redirections, robots.txt, quotas")
        Component(policy, "«adapter» PublicUrlSecurityPolicy", "TypeScript", "Implémente UrlSecurityPolicy")
        Component(dns, "«adapter» NodeDnsResolver", "TypeScript", "Implémente DnsResolver")
        Component(html, "extractHtmlDocument", "TypeScript", "Neutralise le HTML et en tire le Markdown")
        Component(pdf, "extractPdfText", "worker", "Extrait le texte d'un PDF")
        Component(pool, "RecoveringWorkerPool", "TypeScript", "Pool borné et auto-réparant")
        Component(safeCache, "«adapter» SafeCacheRepository", "TypeScript", "Poursuit sans cache en cas de panne")
        Component(cacheRepo, "«adapter» SqliteCacheRepository", "TypeScript", "Implémente CacheRepository")
        Component(catalogRepo, "«adapter» SqliteCatalogRepository", "TypeScript", "Implémente CatalogRepository")
        Component(safeHistory, "«adapter» SafeSearchHistoryRepository", "TypeScript", "Journal fail-open")
        Component(historyRepo, "«adapter» SqliteSearchHistoryRepository", "TypeScript", "Implémente SearchHistoryRepository")
    }

    Rel(fetcher, gateway, "Télécharge par")
    Rel(fetcher, html, "Extrait le HTML par")
    Rel(fetcher, pdf, "Extrait le PDF par")
    Rel(pdf, pool, "S'exécute dans")
    Rel(gateway, policy, "Valide chaque saut par")
    Rel(policy, dns, "Résout par")
    Rel(safeCache, cacheRepo, "Décore")
    Rel(safeHistory, historyRepo, "Décore")
```

S'y ajoutent `StructuredLogger`, `SystemClock`, le chargement de configuration (`src/infrastructure/config/`) et le verrou inter-processus `file-lease-lock.ts`.

---

## 5.4 Composants du catalogue SQLite (zoom interne)

`SqliteCatalogRepository` est une façade qui délègue à cinq classes spécialisées partageant **une seule connexion SQLite** (intentionnel pour les transactions atomiques).

```mermaid
classDiagram
    class SqliteCatalogRepository {
        «adapter»
        +addSource()
        +commitDocumentRevision()
        +searchDocuments()
        +rebuildSearchIndex()
        +verifyIntegrity()
        +close()
    }
    class SqliteCatalogSourceStore {
        «adapter»
        +add()
        +update()
        +getByKey()
        +listPage()
    }
    class SqliteCatalogReadModel {
        «adapter»
        +getDocumentByPublicId()
        +listDocumentsPage()
        +getCurrentDocumentSectionById()
    }
    class SqliteCatalogRevisionWriter {
        «adapter»
        +commit() : transaction atomique
        +upsertDocument()
        +replaceDocumentSections()
    }
    class SqliteCatalogSearch {
        «adapter»
        +search() : FTS5 BM25
    }
    class SqliteCatalogSyncStore {
        «adapter»
        +start()
        +complete()
    }

    SqliteCatalogRepository --> SqliteCatalogSourceStore : partage connexion SQLite
    SqliteCatalogRepository --> SqliteCatalogReadModel : partage connexion SQLite
    SqliteCatalogRepository --> SqliteCatalogRevisionWriter : partage connexion SQLite
    SqliteCatalogRepository --> SqliteCatalogSearch : partage connexion SQLite
    SqliteCatalogRepository --> SqliteCatalogSyncStore : partage connexion SQLite
```

---

## 5.5 Composants de la couche Présentation MCP

Type : C4 niveau 3. Portée : `src/presentation/mcp/`.

```mermaid
C4Component
    title Couche Présentation MCP

    Container_Boundary(pres, "src/presentation/mcp") {
        Component(server, "createMcpServer", "mcp-server.ts", "Compose les outils et les resources")
        Component(webTools, "registerWebTools", "web-tools-registration.ts", "search_web, fetch_url")
        Component(catalogTools, "registerCatalogTools", "catalog-tools-registration.ts", "search_docs, list_docs, read_doc_section")
        Component(historyTool, "registerSearchHistoryTool", "search-history-tool.ts", "list_search_history, opt-in")
        Component(resources, "registerCatalogResources", "catalog-resources.ts", "4 resources et 9 modèles")
        Component(call, "executeToolCall", "tool-call.ts", "Corrélation, journal, erreurs, repli texte")
        Component(schemas, "schemas", "Zod", "Entrées et sorties des outils")
    }

    Rel(server, webTools, "Enregistre")
    Rel(server, catalogTools, "Enregistre")
    Rel(server, historyTool, "Enregistre si exposé")
    Rel(server, resources, "Enregistre")
    Rel(webTools, call, "S'exécute par")
    Rel(catalogTools, call, "S'exécute par")
    Rel(webTools, schemas, "Valide avec")
    Rel(catalogTools, schemas, "Valide avec")
```

---

## 5.6 Hiérarchie des erreurs du domaine

```mermaid
classDiagram
    class ApplicationError {
        «domain»
        +code: ToolErrorCode
    }
    class ConfigurationError
    class UrlSecurityError {
        +code: BLOCKED_ADDRESS | INVALID_URL | …
    }
    class ExternalServiceError {
        +service: searxng | crawl4ai
    }
    class InvalidArgumentError
    class RequestTimeoutError
    class ResponseTooLargeError
    class HttpError { +status: number }
    class CacheUnavailableError
    class NoRelevantContentError

    ApplicationError <|-- ConfigurationError
    ApplicationError <|-- UrlSecurityError
    ApplicationError <|-- ExternalServiceError
    ApplicationError <|-- InvalidArgumentError
    ApplicationError <|-- RequestTimeoutError
    ApplicationError <|-- ResponseTooLargeError
    ApplicationError <|-- HttpError
    ApplicationError <|-- CacheUnavailableError
    ApplicationError <|-- NoRelevantContentError
    UrlSecurityError <|-- BlockedAddressError
    UrlSecurityError <|-- DnsResolutionError
    ExternalServiceError <|-- SearchProviderUnavailableError
    ExternalServiceError <|-- ContentProviderUnavailableError
    InvalidArgumentError <|-- InvalidSearchQueryError
    InvalidArgumentError <|-- InvalidDomainError
    InvalidArgumentError <|-- ContextBudgetExceededError
    ApplicationError <|-- InvalidWebUrlError
    ApplicationError <|-- UnsupportedProtocolError
    ApplicationError <|-- TooManyRedirectsError
    ApplicationError <|-- UnsupportedContentTypeError
    ApplicationError <|-- ExtractionError
    ApplicationError <|-- OcrRequiredError
    ApplicationError <|-- InternalApplicationError
    OcrRequiredError <|-- OcrRequiredNotSupportedError
    NoRelevantContentError <|-- NoOfficialSourceFoundError
```

---

## 5.7 Référence des fichiers source par composant

| Composant                | Fichier(s) principal(aux)                                                                                   |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Bootstrap                | `src/bootstrap/main.ts`, `src/bootstrap/container.ts`, `src/bootstrap/runtime-guard.ts`                     |
| MCP Server (canonique)   | `src/presentation/mcp/mcp-server.ts`                                                                        |
| Web tools (search/fetch) | `src/presentation/mcp/web-tools-registration.ts`                                                            |
| Catalog tools            | `src/presentation/mcp/catalog-tools-registration.ts`                                                        |
| Catalog Resources        | `src/presentation/mcp/catalog-resources.ts`                                                                 |
| Tool execution           | `src/presentation/mcp/tool-call.ts`                                                                         |
| SearchWeb                | `src/application/use-cases/search-web.ts`                                                                   |
| FetchUrl                 | `src/application/use-cases/fetch-url.ts`                                                                    |
| SearchCatalogDocuments   | `src/application/use-cases/search-catalog-documents.ts`                                                     |
| ListCatalogDocuments     | `src/application/use-cases/list-catalog-documents.ts`                                                       |
| ReadCatalogSection       | `src/application/use-cases/read-catalog-section.ts`                                                         |
| SyncCatalogDocuments     | `src/application/use-cases/sync-catalog-documents.ts`                                                       |
| Ports (interfaces)       | `src/application/ports/*.ts`                                                                                |
| Domain models            | `src/domain/models/*.ts`, `src/domain/value-objects/*.ts`                                                   |
| Domain errors            | `src/domain/errors/domain-errors.ts`                                                                        |
| SearxngSearchProvider    | `src/infrastructure/search/searxng-search-provider.ts`                                                      |
| Crawl4aiContentFetcher   | `src/infrastructure/fetch/crawl4ai-content-fetcher.ts`                                                      |
| SecureHttpGateway        | `src/infrastructure/fetch/secure-http-gateway.ts`                                                           |
| PreparedHtmlSanitizer    | `src/infrastructure/fetch/prepared-html-sanitizer.ts`                                                       |
| PublicUrlSecurityPolicy  | `src/infrastructure/security/public-url-security-policy.ts`                                                 |
| SqliteCacheRepository    | `src/infrastructure/cache/sqlite-cache-repository.ts`                                                       |
| SqliteCatalogRepository  | `src/infrastructure/catalog/sqlite-catalog-repository.ts`                                                   |
| Configuration            | `src/infrastructure/config/application-config.ts`, `src/infrastructure/config/load-configuration.ts`        |
| StructuredLogger         | `src/infrastructure/logging/structured-logger.ts`                                                           |
| CLI catalogue            | `src/cli/catalog.ts` et les autres fichiers de `src/cli/`                                                   |
| Journal des recherches   | `src/infrastructure/history/`, `src/application/use-cases/list-search-history.ts`                           |
| Extraction HTML et PDF   | `src/infrastructure/fetch/html-document-extractor.ts`, `pdf-text-extractor.ts`, `recovering-worker-pool.ts` |
