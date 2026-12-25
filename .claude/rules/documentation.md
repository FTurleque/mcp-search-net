---
paths:
  - docs/**/*.md
  - README.md
  - AGENTS.md
  - CLAUDE.md
---

# Documentation — mcp-search-net

## Langue et style

- Rédige en **français clair et direct**. Évite le jargon inutile.
- Les commandes terminal sont **copiables telles quelles** sur la plateforme documentée (Windows PowerShell pour les scripts `.ps1`, Linux/macOS pour les commandes Docker).
- Les noms de fichiers, commandes, paramètres, et valeurs de configuration sont en `code inline`.
- Les sections longues utilisent des titres H2/H3 avec ancres descriptives.

````markdown
<!-- ✅ Correct — français, commande copiable -->

## Installation

Exécute le script d'installation depuis le répertoire du projet :

```powershell
.\scripts\install-user.ps1
```
````

<!-- ❌ Incorrect — anglais, commande non copiable -->

## Setup

Run the install script.

````

## Contenu et précision

### Ne décrire que le comportement implémenté et validé

```markdown
<!-- ✅ État actuel clair -->
## Outil `search_web`
Renvoie jusqu'à 10 résultats de recherche avec URL, titre et extrait.
**Limitation** : les pages résultats ne sont pas téléchargées.

<!-- ❌ Comportement futur présenté comme actuel -->
## Outil `search_web`
Renvoie les résultats avec analyse sémantique et scoring de pertinence.
````

### Séparer clairement état actuel, planifié, et limites connues

Utiliser des admonitions ou des sections distinctes :

```markdown
> **Limitation V1** : SQLite est un cache de session, pas un index permanent.
> Les résultats ne persistent pas entre les redémarrages.

> **Prévu en V2** : historique des recherches persistant.
```

## Organisation par dossier

`docs/README.md` est le seul fichier à la racine de `docs/`. `user/`, `developer/`, `architecture/` et `project/` sont les seuls dossiers de premier niveau. Ranger une page selon son **lecteur** :

| Le lecteur veut…                                          | Emplacement                                        |
| --------------------------------------------------------- | -------------------------------------------------- |
| installer, configurer, utiliser, dépanner                 | `docs/user/`                                       |
| compiler, tester, contribuer                              | `docs/developer/`                                  |
| lire un contrat, un schéma, la sécurité                   | `docs/developer/reference/`                        |
| comprendre l'architecture, un risque, un scénario qualité | `docs/architecture/`                               |
| retrouver ou écrire une décision structurante             | `docs/architecture/adr/`                           |
| connaître l'état et les priorités                         | `docs/project/governance/`                         |
| lire le plan d'un jalon                                   | `docs/project/roadmap/`                            |
| lire une preuve, un audit, une étude                      | `docs/project/validation/`, `audits/`, `research/` |
| lire un document remplacé                                 | `docs/project/history/`                            |

- Ajouter toute nouvelle page à l'index `README.md` de son dossier, dans le même changement.
- Ne jamais dupliquer une page, ni recréer un ancien dossier (`docs/adr/`, `docs/reference/`, `docs/operations/`, `docs/development/`, `docs/getting-started/`, `docs/planning/`, `docs/status/`).
- Ne jamais écrire d'ADR dans `.archgate/adrs/`.
- `docs/project/rapport-supervisor/` est le dossier local du superviseur de code, ignoré par Git.

### Déplacer une page

1. Utiliser `git mv`.
2. Chercher l'ancien chemin dans tout le dépôt, sous ses deux écritures (`docs/x` et `docs\x`) : scripts, tests, workflows et `.claude/` en citent.
3. Recalculer les liens de la page et de celles qui pointent vers elle.
4. Compléter la table de correspondance de `docs/project/README.md`.
5. Lancer `npm run docs:check`.

Les relevés datés (`validation/`, `audits/`, `research/`, `history/`) gardent leur prose ; seuls leurs liens se recalculent.

## Liens relatifs et validité

- Utiliser des **liens relatifs** entre pages de documentation.
- Vérifier les liens après tout déplacement ou renommage de fichier.
- Les ancres (`#titre`) doivent correspondre exactement au titre cible (en minuscules, espaces remplacés par `-`).

```markdown
<!-- ✅ Lien relatif valide -->

Voir [configuration de référence](../user/configuration.md#limites-de-contenu).

<!-- ❌ Lien absolu fragile -->

Voir [configuration](https://github.com/user/mcp-search-net/blob/main/docs/user/configuration.md).
```

## Roadmap et critères d'acceptation

- Un item roadmap n'est marqué **✓ terminé** que si :
  1. Sa condition de sortie est satisfaite
  2. Une preuve reproductible est documentée dans `docs/project/validation/validation-phase-X.md`
  3. La commande de validation est copiable et exécutable

```markdown
<!-- ✅ Item avec preuve -->

- [x] **Cache SQLite opérationnel**
  - Preuve : `npx vitest run tests/infrastructure/sqlite-cache-repository.test.ts` — 12 tests passed
  - Date : 2026-06-15

<!-- ❌ Item sans preuve -->

- [x] Cache SQLite opérationnel
```

## Mise à jour obligatoire

| Modification du code              | Documentation à mettre à jour                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Nouveau paramètre outil           | `docs/developer/reference/tools.md`                                                                      |
| Nouveau champ de configuration    | `docs/user/configuration.md`                                                                             |
| Nouveau code d'erreur public      | `docs/developer/reference/tools.md#codes-derreur`                                                        |
| Nouveau service ou container      | `docs/architecture/overview.md`                                                                          |
| Nouvelle variable d'environnement | `docs/user/configuration.md`                                                                             |
| Nouvelle limitation de sécurité   | `docs/developer/reference/security.md`                                                                   |
| Phase roadmap complétée           | `docs/project/governance/roadmap-v1-operationnelle.md` + `docs/project/validation/validation-phase-X.md` |
| Nouvel outil/resource MCP public  | `docs/developer/reference/tools.md`, `README.md`, `AGENTS.md`, `CLAUDE.md` (simultanément)               |

## Garde-fous non contournables

- **Inventaire d'outils publics** : tout outil MCP présent dans le code doit apparaître, au même
  moment, dans `docs/developer/reference/tools.md`, `README.md`, `docs/project/governance/current-state.md`,
  `docs/project/validation/client-certification-current.md`, `AGENTS.md` et `CLAUDE.md`. Vérifié par `node scripts/check-docs.mjs` →
  `validatePublicContractInventory` (échoue immédiatement si un fichier est oublié).
- **Liens et ancres valides** : tout lien relatif et toute ancre `#titre` sont vérifiés
  automatiquement par `validateMarkdownLinks` dans `scripts/check-docs.mjs` — jamais de
  vérification manuelle seule.
- **Cohérence de version** : le numéro de version dans `package.json`, `package-lock.json`,
  `config/application*.yml`, `compose.yaml`, `sonar-project.properties` et
  `docs/project/governance/current-state.md` doit être strictement identique — vérifié par
  `validateVersionConsistency`.
- **Roadmap** : ne jamais marquer un item `[x]` sans que `npm run docs:check` confirme la
  présence d'une preuve reproductible dans `docs/project/validation/validation-*.md`.

Ne jamais désactiver, ignorer ou contourner `npm run docs:check` pour faire passer une
modification de documentation — c'est le seul filet qui empêche la documentation de diverger
silencieusement du code.
