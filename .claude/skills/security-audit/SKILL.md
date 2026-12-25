---
name: security-audit
description: 'Audit de sécurité lecture seule de mcp-search-net : SSRF, DNS rebinding,
  redirects, budgets de contenu, isolation Crawl4AI, injection de prompt, cache, logging,
  Docker, dépendances et secrets.'
argument-hint: '[domaine à auditer]'
context: fork
agent: security-auditor
---

# Audit de sécurité — mcp-search-net

## Périmètre d'audit

Domaine demandé : $ARGUMENTS

Sans domaine indiqué, auditer tous les domaines :

- SSRF et validation URL (`src/infrastructure/security/`)
- Budgets et limites (taille, timeout, redirects, concurrence)
- Isolation Crawl4AI (`src/infrastructure/fetch/`)
- Injection de prompt et contenu hostile
- Cache SQLite (`src/infrastructure/cache/`)
- Logging et error disclosure (`src/infrastructure/logging/`)
- Docker et déploiement (`Dockerfile`, `compose.yaml`)
- Dépendances et CI (`package.json`, `.github/workflows/`)
- Secrets et configuration (`config/`, scripts)

## Ce que l'agent doit faire

1. **Lire** `.claude/skills/maintain-mcp-search-net/references/security-checklist.md` et `docs/developer/reference/security.md`.
2. **Analyser** le code et la configuration dans le périmètre demandé.
3. **Documenter** chaque finding avec : fichier:ligne, scénario d'exploitation, impact, test manquant, remédiation.
4. **Ne pas modifier** de fichier, installer de paquet, démarrer de service, ni contacter de cible externe.
5. **Lister** les incertitudes résiduelles (code conditionnel non atteignable, tests live non exécutés).

## Format de sortie attendu

```
## Résumé : X critiques, Y élevés, Z moyens, W faibles

### [CRITIQUE] Titre
Fichier : src/...
Scénario : ...
Impact : ...
Test manquant : ...
Remédiation : ...

## Incertitudes résiduelles
...
```

## Règle absolue

L'agent ne doit jamais implémenter des corrections dans cette session. Si des corrections sont souhaitées, utilise le skill `/fix-bug` ou `/add-feature` dans une session dédiée.
