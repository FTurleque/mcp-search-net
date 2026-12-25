---
id: SEC-0023
title: 'Respecter robots.txt avant chaque téléchargement'
domain: security
rules: false
---

# Respecter robots.txt avant chaque téléchargement

## Context

`fetch_url` télécharge des pages de sites tiers pour le compte d'un agent. Un site dit par `robots.txt` ce qu'il refuse aux programmes automatiques. Ce fichier est lui-même un contenu hostile, chargé par le réseau.

L'alternative, confier le contrôle à Crawl4AI, est écartée : Crawl4AI ne reçoit qu'un document déjà téléchargé et neutralisé ([BE-0005](BE-0005-crawl4ai.md)). Analyse du 2026-12-25.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, qui consigne un choix en place dans le code.

1. `SecureHttpGateway` lit `robots.txt` à la racine de l'origine avant de télécharger une ressource, et refait le contrôle après chaque redirection.
2. Le téléchargement de `robots.txt` passe par les mêmes contrôles d'URL, et partage le budget d'octets et la deadline de l'appel.
3. Une réponse 404 vaut absence de règle. Tout autre échec de lecture arrête l'appel.
4. Le groupe nommé d'après l'agent du serveur prime sur `*` ; la règle la plus précise gagne, `Allow` l'emporte à égalité.
5. Un refus renvoie le code public `BLOCKED_ADDRESS`.
6. Le contrôle est actif par défaut (`security.respectRobotsTxt: true`). Seul l'exploitant peut le couper ; l'appelant MCP ne le peut pas.

Périmètre : `src/infrastructure/fetch/secure-http-gateway.ts`. Hors périmètre : `search_web`, qui ne télécharge aucune page.

## Do's and Don'ts

### Do

- Garder l'agent annoncé au site identique à celui comparé aux règles.

### Don't

- Ne pas ajouter à `fetch_url` un paramètre qui contourne `robots.txt`.
- Ne pas lire `robots.txt` hors de la passerelle sécurisée.

## Consequences

### Positive

- Le serveur respecte le choix du site, redirections comprises.

### Negative

- Une requête de plus par origine et par appel : les règles ne sont gardées que pendant l'appel.
- Une page publique devient illisible si son site répond par une erreur sur `robots.txt`.

### Risks

- Syntaxe non prévue : une ligne non reconnue est ignorée. Réévaluer si des sites sont lus ou refusés à tort.

## Compliance and Enforcement

### Automated Enforcement

- `tests/infrastructure/secure-http-gateway.test.ts`, `tests/infrastructure/post-audit-hardening.test.ts` et `tests/infrastructure/final-audit-remediation-2026-08-12.test.ts`.

### Manual Enforcement

- La revue vérifie que tout nouveau chemin de téléchargement passe par la passerelle.

## References

- Vue arc42 : [section 8.2](../arc42/08-concepts-transverses.md)
- Complète : [SEC-0009](SEC-0009-securite-reseau.md)
