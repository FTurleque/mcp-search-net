---
paths:
  - docs/architecture/**
  - src/**/*.ts
  - migrations/**
  - catalog-migrations/**
  - history-migrations/**
  - compose*.yaml
  - Dockerfile
  - packaging/**
  - package.json
  - .archgate/**
---

# Architecture — arc42, C4, ADR

La documentation d'architecture vit dans `docs/architecture/` : 12 sections arc42, vues C4 en Mermaid, registre d'ADR lu par Archgate. Elle se met à jour dans le même changement que le code.

## Ce qui déclenche une mise à jour

| Changement                                         | À mettre à jour                                   |
| -------------------------------------------------- | ------------------------------------------------- |
| Processus, conteneur ou composant ajouté ou retiré | `05-vue-blocs.md`, `07-vue-deploiement.md`        |
| Système externe                                    | `03-contexte-perimetre.md`, `05-vue-blocs.md`     |
| Outil, resource, annotation ou code d'erreur MCP   | `03` §3.4, `06`, `08` §8.4                        |
| Base, table ou migration                           | `05`, `08` §8.3                                   |
| Dépendance structurante                            | `04-strategie-solution.md`                        |
| Exigence de sécurité, performance ou disponibilité | `10-exigences-qualite.md`, `quality/scenarios.md` |
| Contournement accepté                              | `11-risques-dette.md`, `risks/register.md`        |
| Décision structurante                              | ADR, index `adr/README.md`, `09-decisions.md`     |

## ADR

- Appliquer le filtre de `docs/architecture/adr/README.md` avant d'en écrire un, puis partir d'un gabarit de `docs/architecture/adr/gabarit/`.
- Fichier `{PRÉFIXE}-{NNNN}-{slug}.md`, numéro suivant de l'index. Ne pas lancer `archgate adr create`.
- Ne jamais changer le sens d'une décision acceptée : écrire l'ADR qui la remplace, puis déplacer l'ancienne dans `docs/project/history/adr/` avec un bandeau.
- Lancer `archgate check` après toute modification d'un ADR ou du code qu'il gouverne. `"total": 0` n'est pas une conformité.
- Un ADR décrit la décision en vigueur, pas l'histoire de sa rédaction.

## Diagrammes

- Mermaid seulement. Contexte `C4Context`, conteneurs `C4Container`, composants `C4Component`, exécution `sequenceDiagram`, déploiement `C4Deployment`, modèle `classDiagram`.
- Annoncer le type et la portée au-dessus du bloc. Libeller chaque relation par un verbe.
- Reprendre les noms réels du code, identiques d'une vue à l'autre.
- Scinder un diagramme de plus d'une quinzaine d'éléments.

## Vérité

- Une information non confirmée porte `Hypothèse à valider` ; une information absente, `Non déterminé`.
- N'inventer ni composant, ni seuil, ni justification historique.
- Vérifier dans le code avant d'écrire ; en cas d'écart, le code dit ce qui existe et l'écart se consigne.
