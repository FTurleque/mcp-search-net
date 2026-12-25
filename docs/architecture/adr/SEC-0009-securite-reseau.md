---
id: SEC-0009
title: 'Bloquer les réseaux privés et contrôler les redirections'
domain: security
rules: true
---

# Bloquer les réseaux privés et contrôler les redirections

## Context

Une URL fournie par un agent est hostile et peut viser une ressource locale, privée ou une redirection trompeuse.

### Alternatives

Non déterminé : la décision d'origine ne consigne aucune alternative.

## Decision

**Statut : acceptée (2026-06-22).** Origine : cadrage de la V1.

Valider protocole, identifiants, port, nom et toutes les réponses DNS avant chaque connexion. Épingler l'adresse approuvée, revalider chaque redirection et borner taille, délai, concurrence et nombre de sauts.

Périmètre : toute connexion sortante du serveur vers une URL publique. Hors périmètre : les appels aux fournisseurs locaux configurés, bornés par `provider-endpoint-policy.ts`.

## Do's and Don'ts

### Do

- Passer par `SecureHttpGateway` pour toute URL reçue d'un appelant, d'un résultat ou d'une source.
- Revalider la cible après chaque redirection.

### Don't

- Ne pas ouvrir de connexion HTTP depuis un autre fichier que ceux nommés par la règle.
- Ne pas rendre les bornes configurables par l'appelant.

## Consequences

### Positive

- Un agent ne peut pas atteindre une ressource interne par une URL.

### Negative

- Certaines ressources légitimes non publiques sont refusées.

### Risks

- DNS rebinding : l'adresse validée est celle utilisée pour la connexion.

## Compliance and Enforcement

### Automated Enforcement

- Règle Archgate `network-egress-is-confined`.
- `tests/security/` prouve qu'aucune connexion n'atteint une cible bloquée ; `npm run docs:check` compare les plages IP documentées.

### Manual Enforcement

- Revue de sécurité de tout fichier touchant URL, DNS, HTTP ou redirection.

## References

- Vue arc42 : [section 8.2](../arc42/08-concepts-transverses.md)
- Ancien emplacement : `docs/adr/ADR-009-securite-reseau.md`
