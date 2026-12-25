---
id: BE-0005
title: "Utiliser Crawl4AI pour l'extraction"
domain: backend
rules: false
---

# Utiliser Crawl4AI pour l'extraction

## Context

Les pages dynamiques nécessitent parfois un rendu que l'extraction statique locale ne fournit pas.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Conserver Crawl4AI comme rendu de secours du port `ContentFetcher`. La cible publique est d'abord téléchargée par la passerelle sécurisée ; Crawl4AI reçoit uniquement un document `raw://` neutralisé, transport natif qui ne déclenche aucune requête réseau.

Périmètre : `src/infrastructure/fetch`, `compose.yaml`. Hors périmètre : la validation des URL ([SEC-0009](SEC-0009-securite-reseau.md)).

## Do's and Don'ts

### Do

- Télécharger par `SecureHttpGateway`, puis neutraliser par `prepared-html-sanitizer.ts` avant tout envoi.
- Garder le mode statique prioritaire.

### Don't

- Ne pas transmettre l'URL publique à Crawl4AI.
- Ne pas accepter de JavaScript, hook, cookie, proxy ou identifiant fourni par l'appelant.

## Consequences

### Positive

- La protection SSRF ne dépend pas du navigateur.

### Negative

- Un contenu produit par le JavaScript de la page n'est pas rendu.

### Risks

- Faille du navigateur : risque R07 du [registre](../risks/register.md).

## Compliance and Enforcement

### Automated Enforcement

- Tests de `tests/infrastructure/` et de `tests/security/`. Aucune règle Archgate.

### Manual Enforcement

- Revue de PR par `.claude/rules/`.

## References

- Vue arc42 : [section 6.2](../arc42/06-vue-execution.md)
- Ancien emplacement : `docs/adr/ADR-005-crawl4ai.md`
