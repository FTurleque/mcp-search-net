# Configurer un client MCP

Les clients pris en charge et certifiés sont Claude Code, Claude Desktop et Codex. Sous Windows,
l'installateur détecte ces clients et enregistre `mcp-search-net` dans ceux que vous sélectionnez :
suivre [Installer sous Windows](installation-windows.md). Ce guide couvre l'enregistrement manuel et
la vérification.

Le setup de release installe le serveur dans `%LOCALAPPDATA%\Programs\mcp-search-net` et définit
`MCP_SEARCH_HOME` sur ce dossier. L'installation depuis les sources cible
`%LOCALAPPDATA%\mcp-search-net` et ne définit pas cette variable. Dans les exemples, remplacer
`<installation>` par votre dossier ; le fichier `mcp.json.example` qui s'y trouve contient les chemins
absolus exacts.

## Claude Code

Après une installation par le setup, ouvrir un nouveau terminal PowerShell et enregistrer le serveur
pour tous vos projets. Pour une installation depuis les sources, définir d'abord
`$env:MCP_SEARCH_HOME` sur votre dossier dans ce terminal :

```powershell
claude mcp add --scope user mcp-search-net --env "MCP_SEARCH_HOME=$env:MCP_SEARCH_HOME" --env "MCP_CONFIG_PATH=$env:MCP_SEARCH_HOME\config\application.yml" --env "MCP_CATALOG_PATH=$env:MCP_SEARCH_HOME\data\catalog.db" -- cmd.exe /d /s /c "$env:MCP_SEARCH_HOME\bin\mcp-search-net.cmd"
```

Vérifier la connexion :

```powershell
claude mcp get mcp-search-net
```

Dans une session, `/mcp` affiche l'état du serveur et ses outils.

## Claude Desktop

Ajouter l'entrée sous `mcpServers` dans `%APPDATA%\Claude\claude_desktop_config.json`, puis quitter
et relancer complètement l'application :

```json
{
  "mcpServers": {
    "mcp-search-net": {
      "command": "cmd.exe",
      "args": ["/d", "/s", "/c", "<installation>\\bin\\mcp-search-net.cmd"],
      "env": {
        "MCP_SEARCH_HOME": "<installation>",
        "MCP_CONFIG_PATH": "<installation>\\config\\application.yml",
        "MCP_CATALOG_PATH": "<installation>\\data\\catalog.db"
      }
    }
  }
}
```

## Codex

Ajouter la table dans `%USERPROFILE%\.codex\config.toml` :

```toml
[mcp_servers.mcp-search-net]
command = "cmd.exe"
args = ["/d", "/s", "/c", "<installation>\\bin\\mcp-search-net.cmd"]
enabled = true

[mcp_servers.mcp-search-net.env]
MCP_SEARCH_HOME = "<installation>"
MCP_CONFIG_PATH = "<installation>\\config\\application.yml"
MCP_CATALOG_PATH = "<installation>\\data\\catalog.db"
```

## Depuis un checkout du dépôt

Après `npm run build`, un client MCP peut lancer directement le serveur compilé :

```json
{
  "command": "node",
  "args": ["N:/chemin/vers/mcp-search-net/build/bootstrap/main.js"],
  "env": {
    "MCP_CONFIG_PATH": "N:/chemin/vers/mcp-search-net/config/application.yml",
    "MCP_CRAWL4AI_TOKEN": "votre-jeton-local"
  }
}
```

## Vérification

1. Exécuter `mcp-search-net-services.cmd ps` et vérifier que SearXNG et Crawl4AI sont sains.
2. Afficher les outils MCP du client : `search_web`, `fetch_url`, `search_docs`, `list_docs` et
   `read_doc_section`. `list_search_history` n'apparaît que si l'historique est activé.
3. Demander une recherche simple, puis la récupération d'une URL publique HTTPS.
4. Pour une question documentaire, observer le workflow `search_docs`, sélection de 1 à 3 résultats,
   puis `read_doc_section`.

L'affichage des resources et templates dépend du client. Leur absence dans son interface n'est pas un
échec du serveur si le workflow par outils fonctionne.

Les logs du serveur apparaissent sur `stderr` ; `stdout` est réservé au protocole MCP.
