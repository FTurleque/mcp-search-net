# Section 6 — Vue d'exécution (dynamique)

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

Les noms d'acteurs sont strictement cohérents avec ceux de la [section 5](05-vue-blocs.md).

---

## 6.1 Scénario nominal — Recherche Web (`search_web`)

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Agent LLM
    participant Pres as Présentation MCP
    participant UC as TrackedSearchWeb
    participant Cache as SqliteCacheRepository
    participant Prov as SearxngSearchProvider
    participant SearXNG as SearXNG (Docker)
    participant Hist as SqliteSearchHistoryRepository

    LLM->>Pres: MCP tools/call search_web {query, maxResults, …}
    Pres->>Pres: Validation Zod entrée
    Pres->>UC: execute(request, {requestId})
    UC->>UC: normalizeSearchRequest()
    UC->>UC: createSearchCacheKey()
    UC->>Cache: getSearch(key, allowStale=true)
    Cache-->>UC: undefined (MISS)
    UC->>Prov: search({query, language, maxResults × oversampling})
    Prov->>SearXNG: GET /search?q=…&format=json
    SearXNG-->>Prov: JSON résultats
    Prov-->>UC: SearchProviderResponse
    UC->>UC: rankAndDeduplicate() + applySourcePolicy()
    UC->>UC: truncate snippets
    UC->>Cache: setSearch(key, value, ttlMs)
    opt history.enabled
        UC->>Hist: record(requête, paramètres, statut)
        Note over UC,Hist: Une panne du journal ne change pas la réponse
    end
    UC-->>Pres: ToolExecution{status, data, cacheStatus=MISS}
    Pres->>Pres: Validation Zod sortie
    Pres->>Pres: formatSearchText()
    Pres-->>LLM: MCP structuredContent + text fallback
```

---

## 6.2 Scénario nominal — Extraction de contenu (`fetch_url`)

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Agent LLM
    participant Pres as Présentation MCP
    participant UC as FetchUrl
    participant Sec as PublicUrlSecurityPolicy
    participant Cache as SqliteCacheRepository
    participant C4 as Crawl4aiContentFetcher
    participant GW as SecureHttpGateway
    participant Html as extractHtmlDocument
    participant Crawl4AI as Crawl4AI (Docker)

    LLM->>Pres: MCP tools/call fetch_url {url, maxCharacters, …}
    Pres->>Pres: Validation Zod entrée
    Pres->>UC: execute(request, {requestId})
    UC->>Sec: assertAllowed(url)
    Sec->>Sec: Protocole, port, DNS, adresses publiques
    Sec-->>UC: URL approuvée
    UC->>Cache: getContent(key, allowStale=true)
    Cache-->>UC: undefined (MISS)
    UC->>C4: fetch(url, budgets, validateurs de cache)
    C4->>GW: download(url, en-têtes conditionnels)
    GW->>GW: robots.txt, connexion épinglée, validation de chaque redirection
    GW-->>C4: DownloadedResource
    C4->>Html: extraction et neutralisation
    Html-->>C4: Markdown et HTML neutralisé
    opt renderMode auto et Markdown statique inutilisable
        C4->>Crawl4AI: POST /crawl {raw://document neutralisé}
        Crawl4AI-->>C4: Markdown rendu
    end
    C4-->>UC: FetchedContent
    UC->>Cache: setContent(key, content, ttl)
    UC->>UC: Sélection des sections et budget de caractères
    UC-->>Pres: ToolExecution{status, data, cacheStatus=MISS}
    Pres-->>LLM: MCP structuredContent + text fallback
```

---

## 6.3 Scénario nominal — Recherche documentaire (`search_docs` + `read_doc_section`)

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Agent LLM
    participant Pres as Présentation MCP
    participant UC as TrackedSearchCatalogDocuments
    participant Read as ReadCatalogSection
    participant Repo as SqliteCatalogRepository
    participant FTS as SQLite FTS5 (catalog.db)

    LLM->>Pres: MCP tools/call search_docs {query, maxResults, …}
    Pres->>Pres: Validation Zod entrée
    Pres->>UC: execute({query, limit})
    UC->>Repo: searchDocuments({query, limit})
    Repo->>FTS: SELECT … FROM document_section_fts WHERE … MATCH ? ORDER BY bm25(…)
    FTS-->>Repo: Rows (section_id, document_id, …)
    Repo->>Repo: JOIN document_sections, documents, sources
    Repo-->>UC: CatalogDocumentSearchResult[]
    UC-->>Pres: SearchCatalogDocumentsOutput {results, query, resultCount}
    Pres->>Pres: toSearchDocsData() + truncate snippets
    Pres-->>LLM: search_docs response (sectionId dans chaque résultat)

    LLM->>Pres: MCP tools/call read_doc_section {sectionId, maxCharacters}
    Pres->>Read: execute({sectionId, maxCharacters})
    Read->>Repo: getCurrentDocumentSectionById(sectionId)
    Repo->>FTS: SELECT … FROM document_sections JOIN documents … WHERE id = ?
    Repo-->>Read: CatalogCurrentDocumentSection
    Read->>Read: truncateUnicode(content, maxCharacters)
    Read-->>Pres: ReadCatalogSectionOutput
    Pres-->>LLM: read_doc_section response (content, heading, url, …)
```

---

## 6.4 Scénario d'erreur — URL bloquée par SSRF

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Agent LLM
    participant Pres as Présentation MCP
    participant UC as FetchUrl
    participant Sec as PublicUrlSecurityPolicy
    participant Tel as StructuredLogger (stderr)

    LLM->>Pres: MCP tools/call fetch_url {url: "http://192.168.1.1/secret"}
    Pres->>UC: execute(request)
    UC->>Sec: assertAllowed("http://192.168.1.1/secret")
    Sec->>Sec: isPublicIpv4("192.168.1.1") → false
    Sec->>Tel: record url_blocked {code: BLOCKED_ADDRESS, domain: "192.168.1.1"}
    Sec-->>UC: throw BlockedAddressError
    UC-->>Pres: throw BlockedAddressError
    Pres->>Tel: error log {tool: fetch_url, code: BLOCKED_ADDRESS}
    Pres-->>LLM: MCP isError:true {status: error, code: BLOCKED_ADDRESS}\n(sans adresse interne dans le message)
```

---

## 6.5 Scénario d'erreur — Panne SearXNG avec stale fallback

```mermaid
sequenceDiagram
    autonumber
    participant LLM as Agent LLM
    participant UC as SearchWeb
    participant Cache as SqliteCacheRepository
    participant Prov as SearxngSearchProvider
    participant Tel as StructuredLogger (stderr)

    LLM->>UC: search_web {query}
    UC->>Cache: getSearch(key, allowStale=true)
    Cache-->>UC: CachedEntry {value, stale: true}
    UC->>Prov: search(…)
    Prov-->>UC: throw SearchProviderUnavailableError
    UC->>UC: isTransientProviderError → true
    UC->>Tel: log cache_hit {stale: true}
    UC-->>LLM: ToolExecution{status: partial, cacheStatus: STALE_FALLBACK,\nwarnings: [STALE_CACHE_USED]}
```

---

## 6.6 Scénario d'exploitation — Démarrage du processus

```mermaid
sequenceDiagram
    autonumber
    participant OS as Système d'exploitation
    participant Main as main.ts
    participant Guard as runtime-guard.ts
    participant Cfg as loadConfiguration()
    participant Cnt as createContainer()
    participant Srv as McpServer

    OS->>Main: node build/bootstrap/main.js
    Main->>Guard: assertSupportedNodeVersion(process.versions.node)
    Guard-->>Main: OK (Node 24.x)
    Main->>Main: loadLocalEnvironment() → process.loadEnvFile('.env')
    Main->>Cfg: loadConfiguration(configPath)
    Cfg->>Cfg: YAML parse + env merge + Zod validation
    Cfg-->>Main: LoadedConfiguration
    Main->>Cnt: createContainer(loaded)
    Cnt->>Cnt: SqliteCacheRepository.open()
    Cnt->>Cnt: assertDistinctDatabasePaths()
    Cnt->>Cnt: SqliteSearchHistoryRepository.open() si history.enabled
    Cnt->>Cnt: SqliteCatalogRepository.open() + migrations C001-C014
    Cnt->>Cnt: integrity_check + foreign_key_check + invariants current/FTS
    alt catalogue incohérent
        Cnt-->>Main: ConfigurationError (fail-closed)
    end
    Cnt->>Cnt: createMcpServer() : web tools + catalog tools + resources
    Cnt-->>Main: {cache, catalog, history, logger, mcpServer}
    Main->>Main: register SIGINT / SIGTERM / uncaughtException
    Main->>Srv: connectStdio() → StdioServerTransport
    Main->>Main: logger.record server_started
    Note over Srv,OS: Le processus lit stdin en boucle et écrit JSON-RPC sur stdout
```
