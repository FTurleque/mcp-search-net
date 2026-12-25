---
id: GEN-0013
title: 'Conserver le SDK MCP de génération 1.x'
domain: general
rules: true
---

# Conserver le SDK MCP de génération 1.x

## Context

Les contrats publics V1 sont gelés par [ARCH-0011](ARCH-0011-v1-v2-boundary.md). Migrer le SDK pendant le cadrage du catalogue introduirait un risque transversal sans bénéfice fonctionnel immédiat, alors que le SDK 1.x suffit pour les outils, les resources et STDIO.

### Alternatives

- **Migrer pendant le cadrage V2** : écartée, risque transversal sans bénéfice immédiat.

## Decision

**Statut : acceptée (2026-07-03).** Origine : démarrage de la V2.

Conserver `@modelcontextprotocol/sdk` en génération 1.x, épinglé à une version exacte. Une mise à jour dans la génération 1.x est une maintenance.

Une migration vers une autre génération ne peut être décidée qu'après :

1. consultation des releases officielles ;
2. identification d'une version stable de production ;
3. lecture d'un guide de migration officiel ;
4. validation d'un prototype STDIO minimal ;
5. passage de tous les tests V1 ;
6. validation avec les clients ;
7. rédaction d'un nouvel ADR remplaçant explicitement cette décision.

Périmètre : dépendance `@modelcontextprotocol/sdk`. Hors périmètre : les autres dépendances.

## Do's and Don'ts

### Do

- Épingler une version exacte dans `package.json` et le lockfile.
- Garder les tests STDIO de bout en bout comme barrière de non-régression.

### Don't

- Ne pas changer de génération du SDK sans nouvel ADR.
- Ne pas coupler les modèles du domaine au SDK.

## Consequences

### Positive

- Pas de régression induite par le SDK ; contrats V1 préservés.

### Negative

- Le serveur ne bénéficie pas des nouveautés de la génération suivante.
- Une migration ultérieure peut rester nécessaire.

### Risks

- À réexaminer si la génération 1.x est dépréciée, si une génération plus récente devient stable et recommandée, si les resources MCP requises ne sont pas supportées ou si un client l'impose.

## Compliance and Enforcement

### Automated Enforcement

- Règle Archgate `mcp-sdk-is-pinned-to-generation-1`.

### Manual Enforcement

- Veille des releases du SDK.

## References

- Remplace : [ADR-012](../../project/history/adr/0012-migration-sdk-mcp-v2.md)
- Texte d'origine, mesures et preuves datées : [fiche 0013](../../project/history/adr/mise-en-oeuvre/0013-sdk-mcp-v2-start-decision.md)
- Ancien emplacement : `docs/adr/ADR-013-sdk-mcp-v2-start-decision.md`
