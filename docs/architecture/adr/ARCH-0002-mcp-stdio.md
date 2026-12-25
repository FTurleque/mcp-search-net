---
id: ARCH-0002
title: 'Utiliser le transport MCP STDIO'
domain: architecture
rules: true
---

# Utiliser le transport MCP STDIO

## Context

Le client MCP lance un processus local ; aucun serveur réseau MCP supplémentaire n'est nécessaire.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Exposer MCP uniquement par STDIO, avec le SDK officiel `@modelcontextprotocol/sdk` de génération 1.x (`McpServer`, `StdioServerTransport`, `registerTool(...)`, validation des schémas et `structuredContent`). Les packages séparés de la génération suivante ne remplacent pas automatiquement ce SDK.

`stdout` contient exclusivement du JSON-RPC ; tous les diagnostics structurés vont sur `stderr`.

Périmètre : processus serveur (`src/bootstrap`, `src/presentation`, `src/infrastructure`, `src/application`, `src/domain`). Hors périmètre : la CLI `src/cli`, processus distinct dont `stdout` porte le résultat JSON, et la version du SDK ([GEN-0013](GEN-0013-sdk-mcp-v2-start-decision.md)).

## Do's and Don'ts

### Do

- Journaliser par le port `Logger`, dont l'adaptateur écrit sur `stderr`.
- Connecter le serveur par `connectStdio` dans `src/presentation/mcp/mcp-server.ts`.

### Don't

- Ne pas écrire sur `stdout` depuis le serveur (`console.log`, `process.stdout.write`).
- Ne pas ouvrir de transport MCP HTTP, SSE ou WebSocket.

## Consequences

### Positive

- Le déploiement reste local et sans port MCP.

### Negative

- Les lanceurs, tests et conteneurs doivent préserver la séparation des flux et fonctionner sans TTY.

### Risks

- Une dépendance qui écrit sur `stdout` corromprait le flux JSON-RPC sans que la règle textuelle la voie ; les tests STDIO de bout en bout couvrent ce cas.

## Compliance and Enforcement

### Automated Enforcement

- Règles Archgate `server-stdout-reserved-for-json-rpc` et `mcp-transport-is-stdio-only`.
- `tests/e2e/mcp-stdio.test.ts` observe le processus réel.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 3](../arc42/03-contexte-perimetre.md)
- Ancien emplacement : `docs/adr/ADR-002-mcp-stdio.md`
