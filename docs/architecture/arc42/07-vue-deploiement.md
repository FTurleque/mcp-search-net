# Section 7 — Vue de déploiement

> arc42 · mcp-search-net 1.1.6 · 2026-12-25

---

## 7.1 Environnements

| Environnement           | Description                                         | Spécificités                                                                                                                                  |
| ----------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Développement local** | Source + `npm run dev` + Docker Compose hybrid      | Mode overlay `compose.hybrid.yaml`, SearXNG sur `127.0.0.1:8888`, relais Crawl4AI sur `127.0.0.1:11235`                                       |
| **Conteneurisé Docker** | `docker compose --profile stdio run mcp-search-net` | Réseau `backend` interne, réseau `egress` pour le Web                                                                                         |
| **Windows portable**    | ZIP `mcp-search-net-1.1.6-windows-x64.zip`          | Node.js 24.18.0 embarqué, installateur Inno Setup ([GEN-0022](../adr/GEN-0022-distribuer-sous-windows-par-un-setup-utilisateur-et-un-zip.md)) |
| **CI GitHub Actions**   | Ubuntu + Node 24 + Docker                           | Jobs : Node.js validation, Docker integration, Windows packaging                                                                              |

---

## 7.2 Diagramme de déploiement — Mode développement hybride

Type : C4 déploiement. Portée : poste de développement, `compose.yaml` et `compose.hybrid.yaml`.

```mermaid
C4Deployment
    title Mode développement hybride

    Deployment_Node(host, "Poste développeur", "Windows, Linux ou macOS") {
        Deployment_Node(client, "Client MCP", "IDE ou CLI") {
            Container(llm, "Agent LLM", "Claude Code, Claude Desktop, Codex", "Lance le serveur")
        }
        Deployment_Node(node, "Processus Node.js", "Node.js 24") {
            Container(mcp, "Serveur MCP", "TypeScript", "npm run dev ou build/bootstrap/main.js")
        }
        Deployment_Node(data, "Dossier .data", "fichiers") {
            ContainerDb(cache, "cache.sqlite", "SQLite", "Cache Web")
            ContainerDb(catalog, "catalog.db", "SQLite FTS5", "Catalogue")
            ContainerDb(history, "history.sqlite", "SQLite", "Journal opt-in")
        }
        Deployment_Node(docker, "Docker Desktop", "Compose") {
            Container(searxng, "SearXNG", "backend et egress", "Publié sur 127.0.0.1:8888")
            Container(relay, "crawl4ai-loopback", "backend et egress", "Relais TCP publié sur 127.0.0.1:11235")
            Container(crawl4ai, "Crawl4AI", "backend seul", "Rendu de secours")
        }
    }

    Rel(llm, mcp, "Appelle", "MCP STDIO")
    Rel(mcp, cache, "Lit et écrit")
    Rel(mcp, catalog, "Lit")
    Rel(mcp, history, "Lit et écrit si activé")
    Rel(mcp, searxng, "Cherche", "HTTP")
    Rel(mcp, relay, "Fait rendre", "HTTP")
    Rel(relay, crawl4ai, "Relaie", "TCP")
```

---

## 7.3 Diagramme de déploiement — Mode Docker conteneurisé

Type : C4 déploiement. Portée : `compose.yaml`, profil `stdio`.

```mermaid
C4Deployment
    title Mode Docker conteneurisé

    Deployment_Node(docker, "Hôte Docker", "Compose") {
        Deployment_Node(both, "Réseaux backend et egress", "backend est interne") {
            Container(mcp, "Serveur MCP", "Node.js 24, user node, lecture seule", "Profil stdio")
            Container(searxng, "SearXNG", "user 977, lecture seule", "Méta-recherche")
        }
        Deployment_Node(backend, "Réseau backend seul", "sans accès Internet") {
            Container(crawl4ai, "Crawl4AI", "user appuser", "Rendu de secours")
        }
        Deployment_Node(volumes, "Volumes nommés", "Docker") {
            ContainerDb(mcpCache, "mcp-cache", "volume", "Bases SQLite")
            ContainerDb(searxngCache, "searxng-cache", "volume", "Cache SearXNG")
            ContainerDb(crawlData, "crawl4ai-data", "volume", "Données Crawl4AI")
        }
    }
    System_Ext(web, "Web public", "Pages et moteurs")

    Rel(mcp, searxng, "Cherche", "HTTP")
    Rel(mcp, crawl4ai, "Fait rendre", "HTTP, raw://")
    Rel(mcp, mcpCache, "Lit et écrit")
    Rel(searxng, searxngCache, "Écrit")
    Rel(crawl4ai, crawlData, "Écrit")
    Rel(mcp, web, "Télécharge", "HTTP(S)")
    Rel(searxng, web, "Interroge", "HTTPS")
```

---

## 7.4 Diagramme de déploiement — Distribution Windows portable

Type : C4 déploiement. Portée : `packaging/windows` et `.github/workflows/release-windows.yml`.

```mermaid
C4Deployment
    title Distribution Windows

    Deployment_Node(pc, "Poste utilisateur", "Windows x64") {
        Container(setup, "Installateur", "Inno Setup 6.7.3", "Extrait l'application et enregistre les clients MCP")
        Deployment_Node(install, "Dossier d'installation", "fichiers") {
            Container(node, "Runtime Node.js", "24.18.0", "SHA-256 et signature vérifiés")
            Container(app, "Serveur MCP", "build/bootstrap/main.js", "Lancé par le client MCP")
        }
        Deployment_Node(data, "Données locales", "SQLite") {
            ContainerDb(cache, "cache.sqlite", "SQLite", "Cache Web")
            ContainerDb(catalog, "catalog.db", "SQLite FTS5", "Catalogue")
        }
    }

    Rel(setup, app, "Installe")
    Rel(node, app, "Exécute")
    Rel(app, cache, "Lit et écrit")
    Rel(app, catalog, "Lit")
```

L'archive portable `mcp-search-net-1.1.6-windows-x64.zip` contient le même runtime, `app/`, la configuration et la licence.

---

## 7.5 Protocoles et ports

| Connexion                         | Protocole            | Port(s)                        | Remarque                                  |
| --------------------------------- | -------------------- | ------------------------------ | ----------------------------------------- |
| Client MCP → mcp-search-net       | STDIO (JSON-RPC 2.0) | —                              | Pas de port réseau                        |
| mcp-search-net → SearXNG (local)  | HTTP                 | 8080 (Docker) / 8888 (hybride) | Réseau Docker `backend` interne           |
| mcp-search-net → Crawl4AI (local) | HTTP                 | 11235                          | Réseau Docker `backend` / relais loopback |
| mcp-search-net → Web public       | HTTPS                | 80, 443                        | Via réseau `egress` ou hôte direct        |
| SearXNG → Web public              | HTTPS                | 443                            | Via réseau `egress`                       |

---

## 7.6 Sécurité du déploiement

| Mesure                      | Détail                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Images figées par digest    | `searxng@sha256:d0f6ccf9…` / `crawl4ai@sha256:385042cb…` / `node@sha256:6f7b03f7…`                                                             |
| Moindre privilège           | `user: node` / `user: 977:977` / `user: appuser` ; `cap_drop: ALL` ; `no-new-privileges: true`                                                 |
| Filesystem en lecture seule | `read_only: true` sur `mcp-search-net` et `searxng` ; tmpfs dédié                                                                              |
| Crawl4AI sans egress        | Confiné au réseau `backend` ; en mode hybride, le relais `crawl4ai-loopback`, membre de `backend` et `egress`, publie son port sur `127.0.0.1` |
| Runtime Node.js signé       | SHA-256 officiel + signature OpenJS vérifiés avant activation (installateur Windows)                                                           |
| Label OCI propriétaire      | `LicenseRef-mcp-search-net-Proprietary` + `LICENSE` embarqué dans l'image                                                                      |
