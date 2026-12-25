# Archgate

[Archgate](https://cli.archgate.dev) lit les ADR du dépôt et exécute les règles TypeScript (`*.rules.ts`) qui leur sont rattachées. La convention est fixée par [GEN-0019](../architecture/adr/GEN-0019-tenir-le-registre-d-adr-au-format-archgate.md).

Archgate se lance à la demande. La CI joue `npm run check` ; quand une règle et un test divergent, le test a raison et la règle se corrige.

## Disposition

```text
.archgate/
  config.json          registre lu (paths.adrs), domaine security (SEC), branche de base
  adrs/.gitkeep        exigé par la CLI ; rien d'autre n'y vit
  lint/                réservé aux règles de linter
docs/architecture/adr/
  {ID}-slug.md         ADR
  {ID}-slug.rules.ts   règle compagnon, quand rules vaut true
  README.md            index
  gabarit/             trois gabarits d'ADR et les fonctions communes des règles
  tsconfig.json        vérification de type des règles
```

`archgate check` génère `.archgate/rules.d.ts` et `docs/architecture/rules.d.ts`, ignorés par Git.

## Commandes

```bash
archgate adr list
archgate adr show ARCH-0003
archgate review-context
archgate check --verbose
archgate check --adr SEC-0009
npm run check:adr
```

Code de sortie de `check` : 0 conforme, 1 violation, 2 erreur interne. `"total": 0` signifie « aucune règle exécutée », pas « conforme ».

Archgate signale `docs/architecture/adr/README.md` comme non lu : c'est l'index, sans en-tête d'ADR. Cet avertissement est attendu, et `--strict` en ferait un échec.

## Règles

| ADR                                                                                                        | Règles                                                                                                                                                                                                                                                      | Ce qu'elles refusent                                                                                                                                   | Rapport aux autres contrôles                              |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| [GEN-0001](../architecture/adr/GEN-0001-typescript-node.md)                                                | `node-major-is-consistent`, `typescript-stays-strict`                                                                                                                                                                                                       | version majeure de Node divergente ; `strict`, `noEmitOnError` ou NodeNext retirés                                                                     | complète `check:runtime`                                  |
| [ARCH-0002](../architecture/adr/ARCH-0002-mcp-stdio.md)                                                    | `server-stdout-reserved-for-json-rpc`, `mcp-transport-is-stdio-only`                                                                                                                                                                                        | écriture sur `stdout` hors de `src/cli` ; transport MCP réseau                                                                                         | complète les tests STDIO                                  |
| [ARCH-0003](../architecture/adr/ARCH-0003-architecture-hexagonale.md)                                      | `layer-imports-point-inward`                                                                                                                                                                                                                                | import vers une couche extérieure ; import externe dans le domaine                                                                                     | second exécutant de `hexagonal-import-boundaries.test.ts` |
| [ARCH-0007](../architecture/adr/ARCH-0007-sans-llm-interne.md)                                             | `no-llm-or-inference-dependency`                                                                                                                                                                                                                            | SDK LLM ou moteur vectoriel en dépendance ou en import                                                                                                 | propre à Archgate                                         |
| [SEC-0009](../architecture/adr/SEC-0009-securite-reseau.md)                                                | `network-egress-is-confined`                                                                                                                                                                                                                                | connexion réseau ou résolution DNS hors des fichiers nommés                                                                                            | propre à Archgate                                         |
| [GEN-0013](../architecture/adr/GEN-0013-sdk-mcp-v2-start-decision.md)                                      | `mcp-sdk-is-pinned-to-generation-1`                                                                                                                                                                                                                         | SDK MCP non épinglé, autre génération, lockfile divergent                                                                                              | propre à Archgate                                         |
| [DATA-0014](../architecture/adr/DATA-0014-catalog-db-isolation.md)                                         | `migration-streams-are-disjoint`, `database-paths-are-checked-at-startup`                                                                                                                                                                                   | table présente dans deux bases ; chemins de bases non comparés au démarrage                                                                            | complète les tests de migrations                          |
| [DATA-0015](../architecture/adr/DATA-0015-fts5-contentless-delete.md)                                      | `fts-index-is-contentless-delete`                                                                                                                                                                                                                           | index FTS5 redéfini sans `contentless_delete`                                                                                                          | complète les tests du catalogue                           |
| [ARCH-0020](../architecture/adr/ARCH-0020-exposer-le-catalogue-par-des-outils-annotes-selon-leur-effet.md) | `registered-tools-match-reference`, `tools-are-never-destructive`, `tool-annotations-match-effect`                                                                                                                                                          | outil non documenté ou documentation sans outil ; `destructiveHint` absent ou vrai ; `readOnlyHint` ou `idempotentHint` contraire à l'effet de l'outil | complète `docs:check`                                     |
| [GEN-0019](../architecture/adr/GEN-0019-tenir-le-registre-d-adr-au-format-archgate.md)                     | `adr-id-matches-file-name`, `adr-number-is-unique`, `adr-listed-in-index`, `adr-heading-matches-title`, `adr-follows-template`, `templates-follow-registry`, `rule-helpers-match-template`, `registry-holds-no-archive`, `archgate-adrs-holds-only-gitkeep` | nom, numéro, titre, forme ou emplacement d'un ADR hors convention                                                                                      | propre à Archgate, sauf l'index                           |

Un ADR sans règle dit, dans `Compliance and Enforcement`, comment sa décision est tenue.

## Ajouter une règle

1. Créer `docs/architecture/adr/{ID}-slug.rules.ts` à côté de l'ADR et passer son en-tête à `rules: true`.
2. Ne pas mettre `files` dans l'en-tête d'un ADR à règles : Archgate ne jouerait la règle que si un fichier de cette portée a changé.
3. Signaler une violation quand l'ensemble examiné est vide.
4. Recopier à l'identique les fonctions utiles de [`fonctions-communes.ts`](../architecture/adr/gabarit/fonctions-communes.ts) : une règle ne peut importer aucun fichier local.
5. Vérifier les types après un `archgate check` : `npx tsc -p docs/architecture/adr/tsconfig.json`.
6. Planter une violation, constater l'échec, rétablir.
7. Compléter l'ADR et la table ci-dessus.

Version éprouvée : Archgate 0.61.0.
