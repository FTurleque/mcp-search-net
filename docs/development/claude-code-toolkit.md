# Configuration Claude Code du dépôt

Le dépôt embarque sa configuration Claude Code dans `CLAUDE.md` et `.claude/`. Elle est versionnée et
s'applique à toute session ouverte à la racine.

| Emplacement             | Rôle                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| `CLAUDE.md`             | Règles globales, chargées à chaque session                              |
| `.claude/rules/`        | Contraintes chargées quand Claude touche un fichier couvert par `paths` |
| `.claude/skills/`       | Workflows réutilisables, appelables par `/nom`                          |
| `.claude/agents/`       | Agents spécialisés                                                      |
| `.claude/hooks/`        | Scripts des garde-fous                                                  |
| `.claude/settings.json` | Permissions partagées et branchement des hooks                          |

`AGENTS.md` porte les mêmes règles pour Codex. `.claude/settings.local.json` contient les réglages
personnels et reste ignoré par Git.

## Skills

| Commande             | Usage                                      | Exécution                  |
| -------------------- | ------------------------------------------ | -------------------------- |
| `/fix-bug`           | Reproduire et corriger un défaut           | Session courante           |
| `/add-feature`       | Ajouter une fonctionnalité                 | Session courante           |
| `/continue-roadmap`  | Poursuivre la roadmap, sur appel explicite | Session courante           |
| `/audit-project`     | Audit de santé du dépôt                    | Agent `project-maintainer` |
| `/security-audit`    | Audit de sécurité                          | Agent `security-auditor`   |
| `/dependency-review` | Revue des dépendances et images            | Agent `security-auditor`   |
| `/release-readiness` | Décision GO/NO-GO                          | Agent `release-guardian`   |

`maintain-mcp-search-net` centralise le workflow de maintenance, la carte du projet et la checklist
de sécurité. Il est préchargé dans tous les agents.

## Agents

- `project-maintainer` : maintenance générale et orchestration ;
- `feature-engineer` : fonctionnalité complète, tests et documentation compris ;
- `bug-fixer` : diagnostic, correction minimale et test de régression ;
- `security-auditor` et `release-guardian` : sans outil d'édition. Ils gardent un accès au terminal
  pour les vérifications ; leur consigne leur interdit de modifier le dépôt.

## Hooks

- `guard-dangerous-command.mjs` (`PreToolUse`) examine les commandes Bash et PowerShell. Il refuse les
  suppressions récursives forcées, la suppression du dépôt et le contournement du ruleset. Il demande
  une confirmation pour les autres actions destructrices ou publiques, comme `git reset --hard`, un
  force-push ou une release. Une entrée invalide ou un hook en échec bloque la commande.
- `post-sensitive-edit.mjs` (`PostToolUse`) rappelle les vérifications utiles après la modification
  d'un fichier sensible. Il ne bloque rien.

La détection repose sur le texte de la commande : elle évite les accidents, sans être un bac à sable.
Pour désactiver temporairement les hooks sur un poste, ajouter `"disableAllHooks": true` dans
`.claude/settings.local.json`. Le blocage sur échec demande Claude Code 2.1.295 ou plus récent.

## Serveur MCP

Le serveur installé par le setup Windows est enregistré dans la configuration utilisateur de Claude
Code. Vérifier son état :

```powershell
claude mcp get mcp-search-net
```

## Validation

```powershell
npm run check:claude
```

Le contrôle vérifie le frontmatter, la correspondance entre noms et fichiers, les agents et skills
référencés, les `paths` des règles et la présence des scripts de hooks. Il fait partie de
`npm run check`.
