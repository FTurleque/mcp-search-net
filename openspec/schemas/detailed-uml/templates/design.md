# Conception : <!-- titre court du changement -->

<!-- Profil complet : tout changement d'un comportement exécutable ou d'une frontière, gates,
     scripts, hooks et workflows compris. Profil court (Contexte, Exigences couvertes, Décisions,
     Stratégie de vérification) : aucun comportement exécutable ni aucune frontière ne change.
     Toute autre rubrique sans objet devient une ligne « Sans objet : <raison> ».
     Les diagrammes de toutes les rubriques se dessinent dans « Diagrammes » ; y renvoyer.
     Ne pas répéter proposal.md ni les specs : y renvoyer.
     Étiquettes de nature : [EXISTANT VÉRIFIÉ], [DÉCISION], [PROPOSITION], [QUESTION]. -->

**Profil :** <!-- complet | court, et le fait qui le justifie -->

## Contexte

<!-- État actuel et contraintes qui façonnent l'approche, chacun avec sa preuve (chemin,
     test, commande). Motivation : voir proposal.md, section Why. -->

## Exigences couvertes

| Capacité            | Exigence (titre exact) | Rubriques de conception qui y répondent |
| ------------------- | ---------------------- | --------------------------------------- |
| `<capability-path>` | <!-- titre -->         | <!-- §Décisions D1, §Traitements -->    |

## Composants et frontières

<!-- Couches, modules et classes réels touchés ; responsabilité de chacun ; règle ou test qui
     borne la frontière (règles Archgate, tests/architecture/).
     Parties : noms de la carte de openspec/config.yaml. -->

## Modèle de domaine et invariants

<!-- Types du domaine, relations, cardinalités ; invariants et où ils sont tenus
     (objet de valeur, port, contrainte SQLite). -->

## Traitements et interactions

<!-- Déroulé nominal et alternatives d'erreur. -->

## États et transitions

<!-- Cycle de vie : états, événements, gardes, transitions interdites. -->

## Contrats d'interface

<!-- Renvoyer au contrat exécutable (schémas Zod de src/presentation/mcp/schemas/,
     docs/developer/reference/tools.md, aide CLI) sans le recopier. Outil MCP : champs, types
     et bornes, annotations, avertissements, codes d'erreur, repli texte, compatibilité avec
     schemaVersion. CLI : commande, arguments, sortie JSON, codes de refus. -->

## Persistance et intégrité

<!-- Tables, colonnes, index, migrations, contraintes ; base concernée (cache.sqlite, catalog.db ou
     history.sqlite). -->

## Transactions, concurrence et idempotence

<!-- Portée transactionnelle, verrou de fichier, bail de synchronisation, rejeu,
     écrivains concurrents. -->

## Sécurité et isolation

<!-- Frontière de confiance, URL et DNS hostiles, redirections, contenu externe, secrets,
     divulgation dans les réponses et les journaux. -->

## Gestion des erreurs et reprise

<!-- Erreurs nommées, état laissé après échec, rollback, reprise, aucun repli silencieux. -->

## Observabilité

<!-- Journaux, compteurs, diagnostics exposés ; ce qui ne doit jamais y figurer. -->

## Performance et stratégie de mesure

<!-- Budget cité depuis sa source (ADR, arc42 §10) ou stratégie de mesure ; sinon [QUESTION]. -->

## Compatibilité, migration et retour arrière

<!-- Données existantes, versions de schéma publiées, clients existants ; étapes de
     déploiement ; comment revenir en arrière et ce qui est perdu. -->

## Diagrammes

<!-- Profil court : « Sans objet : <raison> », et supprimer tout ce qui suit dans cette rubrique.
     Profil complet : une ligne par vue, dessinée ou « Non applicable : <fait> ». Les vues exigées
     sont fixées par les règles `design` de openspec/config.yaml. -->

### Vues du changement

| Vue                        | Type réel                     | Question traitée | Parties montrées | Exigences (`capacité` › titre) | Destination durable |
| -------------------------- | ----------------------------- | ---------------- | ---------------- | ------------------------------ | ------------------- |
| Composants                 | flowchart (composants)        |                  |                  |                                |                     |
| Séquence nominale et refus | sequenceDiagram (UML)         |                  |                  |                                |                     |
| Activité ou décision       | flowchart (activité)          |                  |                  |                                |                     |
| Domaine et ports           | classDiagram (UML)            |                  |                  |                                |                     |
| États                      | stateDiagram-v2 (UML)         |                  |                  |                                |                     |
| Persistance                | erDiagram (entité-relation)   |                  |                  |                                |                     |
| Paquets et modules         | flowchart (paquets)           |                  |                  |                                |                     |
| Cas d'utilisation          | flowchart (cas d'utilisation) |                  |                  |                                |                     |
| Déploiement                | flowchart (déploiement)       |                  |                  |                                |                     |
| Contexte externe           | C4Context (C4)                |                  |                  |                                |                     |

<!-- Une sous-section par vue dessinée : la question en titre, la ligne « Type », un bloc, puis
     l'explication (deux à cinq lignes). Remplacer chaque nom « Exemple… » par un nom réel et
     supprimer les squelettes des vues non applicables. Trait plein : existant ; pointillé : cible.
     Une quinzaine de nœuds au plus. -->

### <Quelles parties le changement touche-t-il, et qui dépend de qui ?>

Type : flowchart (vue de composants, adaptation UML) · Portée : <existant et cible> · Exigences : <`capacité` › titre>

```mermaid
flowchart TB
    subgraph surfaces["Surfaces : serveur MCP, CLI du catalogue"]
        exempleSurface["src/presentation/mcp : exempleTool"]
    end
    subgraph application["Application : cas d'usage et ports"]
        exempleService["ExempleService"]
        exemplePort{{"port ExempleRepository"}}
        exempleCible["ExempleNouveau (cible)"]
    end
    subgraph domaine["Domaine"]
        exempleType["ExempleRecord"]
    end
    subgraph persistance["Persistance"]
        exempleAdaptateur["src/infrastructure : SqliteExempleRepository"]
    end
    exempleSurface --> exempleService
    exempleService --> exemplePort
    exempleService --> exempleType
    exempleAdaptateur -->|"implémente"| exemplePort
    exempleService -.->|"cible"| exempleCible
```

<!-- explication -->

### <Que se passe-t-il de la requête au résultat, et quand est-elle refusée ?>

Type : sequenceDiagram (UML, séquence) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
sequenceDiagram
    autonumber
    actor Appelant as Exemple : appelant
    participant Surface as MCP ou CLI
    participant Service as ExempleService
    participant Store as port ExempleRepository
    Appelant->>Surface: demande
    Surface->>Service: entrée validée
    alt cas nominal
        Service->>Store: lire ou écrire
        Store-->>Service: état observé
        Service-->>Surface: résultat
        Surface-->>Appelant: réponse
    else révision périmée ou état refusé
        Store-->>Service: refus nommé
        Service-->>Surface: code et raison
        Surface-->>Appelant: erreur, aucun effet persisté
    end
```

<!-- explication -->

### <Comment la décision est-elle prise ?>

Type : flowchart (activité, adaptation UML) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
flowchart TD
    debut(["Exemple : entrée"]) --> observee{"Fait observé ?"}
    observee -->|"non"| inconnu["UNKNOWN, avec la raison"]
    observee -->|"oui"| conforme{"Règle respectée ?"}
    conforme -->|"non"| refus["Refus nommé"]
    conforme -->|"oui"| accepte["Exemple : traitement"]
    inconnu --> fin(["Résultat"])
    refus --> fin
    accepte --> fin
```

<!-- explication -->

### <Quels types et ports portent la règle, et avec quels invariants ?>

Type : classDiagram (UML, classes) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
classDiagram
    class ExempleRecord {
        <<record>>
        +DomainIdentity id
        +ExempleStatut statut
    }
    class ExempleStatut {
        <<enumeration>>
        ACTIF
        REFUSE
        UNKNOWN
    }
    class ExempleRepository {
        <<interface>>
        +trouver(id) Optional~ExempleRecord~
    }
    class SqliteExempleRepository
    ExempleRecord --> "1" ExempleStatut
    ExempleRepository ..> ExempleRecord
    ExempleRepository <|.. SqliteExempleRepository
```

<!-- explication -->

### <Par quels états passe l'objet, échecs compris ?>

Type : stateDiagram-v2 (UML, états) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
stateDiagram-v2
    [*] --> ExempleEnCours
    ExempleEnCours --> ExemplePublie: validation réussie
    ExempleEnCours --> ExempleEchec: erreur ou interruption
    ExemplePublie --> ExempleRetire: successeur activé
    ExempleEchec --> [*]
    ExempleRetire --> [*]
```

<!-- explication, avec les transitions interdites -->

### <Quelles données sont écrites, et comment sont-elles liées ?>

Type : erDiagram (entité-relation) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
erDiagram
    EXEMPLE_DOCUMENT ||--o{ EXEMPLE_VERSION : possede
    EXEMPLE_VERSION {
        text id PK
        text project_id FK
        text state "NOT NULL"
    }
```

<!-- explication -->

### <Quels couches ou modules dépendent l'un de l'autre, et quel test le borne ?>

Type : flowchart (paquets, adaptation UML) · Portée : <existant et cible> · Exigences : <`capacité` › titre>

```mermaid
flowchart LR
    subgraph moduleA["src/exemple-a"]
        paquetA["exemple.amont"]
    end
    subgraph moduleB["src/exemple-b"]
        paquetB["exemple.aval"]
        paquetC["exemple.nouveau (cible)"]
    end
    paquetA --> paquetB
    paquetA -.->|"cible"| paquetC
    paquetB -. "interdit" .-x paquetA
```

<!-- explication, avec le test d'architecture qui tient l'interdit -->

### <Qui peut faire quoi, par quelle surface ?>

Type : flowchart (cas d'utilisation, adaptation UML) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
flowchart LR
    exempleActeur["Exemple : agent IA"]
    subgraph serveur["mcp-search-net"]
        exempleCas1(["Exemple : chercher dans le catalogue"])
        exempleCas2(["Exemple : lire une section"])
    end
    exempleActeur -->|"MCP STDIO"| exempleCas1
    exempleCas1 -.->|"include"| exempleCas2
```

<!-- explication -->

### <Où s'exécute chaque processus, et derrière quelle frontière ?>

Type : flowchart (déploiement, adaptation UML) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
flowchart TB
    subgraph poste["Poste Windows ou Linux"]
        exempleProcessus["Exemple : processus mcp-search-net"]
        exempleBase[("Base SQLite locale")]
        exemplePair["Exemple : conteneur local"]
    end
    exempleProcessus -->|"lit et écrit"| exempleBase
    exempleProcessus -->|"HTTP local, délai borné"| exemplePair
```

<!-- explication -->

### <Quel système externe intervient, par quel protocole et avec quelle borne ?>

Type : C4Context (C4, pas de l'UML) · Portée : <existant | cible> · Exigences : <`capacité` › titre>

```mermaid
C4Context
    title Exemple : système externe
    System(serveur, "mcp-search-net", "Serveur MCP local")
    System_Ext(exempleExterne, "ExempleExterne", "Optionnel")
    Rel(serveur, exempleExterne, "Interroge", "HTTP, délai borné")
```

<!-- explication -->

## Décisions

### D1 : <!-- intitulé -->

- **Nature** : [DÉCISION] ou [PROPOSITION]
- **Exigences servies** : <!-- capability-path › titre -->
- **Choix** : <!-- ce qui est retenu -->
- **Alternatives écartées** : <!-- option et raison du rejet -->
- **Compromis** : <!-- ce que le choix coûte -->
- **ADR** : <!-- ADR existant qui la couvre, « ADR à proposer », ou « non concerné » (filtre de docs/architecture/adr/README.md) -->

## Écarts constatés

<!-- Divergences entre code, tests, specs et documentation, sans les résoudre en silence.
     Écrire « Aucun écart constaté » après vérification. -->

| Constat | Source A | Source B | Traitement proposé |
| ------- | -------- | -------- | ------------------ |

## Stratégie de vérification

| Exigence       | Scénario                   | Preuve                                            | État                         |
| -------------- | -------------------------- | ------------------------------------------------- | ---------------------------- |
| <!-- titre --> | <!-- titre du scénario --> | <!-- test (fichier et titre), règle, commande --> | existant · à écrire · manuel |

## Documentation durable et diagrammes à mettre à jour

<!-- Pages de docs/developer/reference/ et de docs/user/, de docs/architecture/arc42/, ADR ou guides
     touchés par ce changement ; la synchronisation des specs ne les met pas à jour. -->

## Questions ouvertes

<!-- Seulement ce qui peut attendre sans changer les specs, l'approche ni les tâches.
     Écrire « Aucune » sinon. -->
