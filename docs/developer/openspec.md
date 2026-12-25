# OpenSpec

[OpenSpec](https://github.com/Fission-AI/OpenSpec) décrit un changement avant de le coder : pourquoi, quelles exigences, quelle conception, quelles tâches. Le dépôt utilise un schéma de projet, `detailed-uml`, commun à MORPHEUS, NEXUS et MINOS et adapté à ce serveur.

## Ce que chaque fichier fixe

| Élément                                                   | Emplacement                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Contexte, carte des parties, invariants, règles de preuve | [`openspec/config.yaml`](../../openspec/config.yaml)                      |
| Artefacts, dépendances et consignes de rédaction          | [`schema.yaml`](../../openspec/schemas/detailed-uml/schema.yaml)          |
| Structure des documents                                   | [`templates/`](../../openspec/schemas/detailed-uml/templates/proposal.md) |
| Exigences en vigueur                                      | `openspec/specs/<capacité>/spec.md`                                       |
| Changements en cours et archivés                          | `openspec/changes/`, `openspec/changes/archive/`                          |

`openspec/specs/` se remplit à l'archivage des changements. Un comportement sans spec reste décrit par [le contrat des outils](reference/tools.md) et par les tests.

## Quand ouvrir un changement

Ouvrir un changement pour un nouveau comportement, une évolution du contrat MCP, une migration, une modification de la sécurité réseau ou de la distribution. Une correction locale sans nouveau comportement n'en demande pas.

## Déroulé

```mermaid
flowchart LR
    proposal --> specs
    proposal --> design
    specs --> design
    specs --> tasks
    design --> tasks
    tasks --> apply
    apply --> archive
```

```bash
openspec new change <nom-en-kebab-case>
openspec status --change <nom>
openspec instructions proposal --change <nom>
openspec validate <nom> --strict
openspec archive <nom>
```

Un changement qui ne modifie aucun comportement spécifié pose `skip_specs: true` dans son `.openspec.yaml`.

## Où vit chaque contenu

| Contenu                                 | Emplacement                          |
| --------------------------------------- | ------------------------------------ |
| exigence et scénarios                   | spec delta, puis `openspec/specs/`   |
| conception propre au changement         | `design.md`                          |
| vue d'ensemble en vigueur               | [arc42](../architecture/README.md)   |
| contrat d'un outil MCP                  | [tools.md](reference/tools.md)       |
| décision durable et coûteuse à inverser | [ADR](../architecture/adr/README.md) |

L'archivage ne recopie que les exigences : arc42, `tools.md` et les pages utilisateur se mettent à jour par des tâches du changement.

## Modifier la configuration

Écrire chaque règle dans un bloc `>-`. Une erreur YAML fait ignorer des règles avec un simple avertissement. Après une modification :

```bash
openspec schema validate detailed-uml
openspec validate --all --strict
```
