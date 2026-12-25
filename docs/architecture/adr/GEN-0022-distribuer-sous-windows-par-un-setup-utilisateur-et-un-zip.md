---
id: GEN-0022
title: 'Distribuer sous Windows par un setup utilisateur et un ZIP au même moteur'
domain: general
rules: false
---

# Distribuer sous Windows par un setup utilisateur et un ZIP au même moteur

## Context

Le serveur s'installe sur des postes Windows où l'utilisateur n'est pas toujours administrateur. Une installation porte des secrets locaux, trois bases SQLite et des configurations de clients MCP qu'une mise à jour ne doit pas perdre.

### Critères de décision

La conservation des données de l'utilisateur prime, puis l'installation sans droits administrateur.

### Alternatives

Non déterminé : aucune source du dépôt ne consigne les autres outils d'installation étudiés.

## Decision

**Statut : acceptée (2026-12-25).** Origine : décision du mainteneur, qui consigne un choix en place dans le code.

1. Une release Windows livre un setup Inno Setup et un ZIP, chacun avec son empreinte SHA-256. Node.js y est embarqué.
2. L'installation se fait dans le profil de l'utilisateur, sans élévation (`PrivilegesRequired=lowest`).
3. Le setup ne copie pas lui-même les fichiers du programme : il extrait le ZIP de la release et appelle le même moteur que lui, `packaging/windows/update-installation.ps1`.
4. Une mise à jour se fait sur place par une transaction journalisée : préparation, remplacement des fichiers du programme, puis restauration de la version précédente en cas d'échec ou d'interruption.
5. `.env`, `data`, les fichiers de configuration et le suivi des clients MCP sont conservés. Seule exception : un `history.enabled: true` hérité d'un ancien défaut passe à `false` ([DATA-0021](DATA-0021-tenir-un-journal-local-separe-et-optionnel.md)).
6. L'`AppId` ne change pas d'une version à l'autre.
7. La désinstallation ne retire que les entrées de clients MCP marquées `managed`. Le setup peut remplacer une entrée différente de la sienne, pour un client que l'utilisateur garde sélectionné, après sauvegarde du fichier ; l'entrée devient `managed`. Pour un client qui n'est plus pris en charge, chaque configuration retire l'entrée `managed` et préserve celles de l'utilisateur.

Périmètre : `packaging/windows`, `scripts/release`. Hors périmètre : l'image Docker et l'installation depuis les sources.

## Do's and Don'ts

### Do

- Livrer tout nouveau dossier d'exécution dans les surfaces gérées par `update-installation.ps1`.

### Don't

- Ne pas changer l'`AppId` : Windows verrait un autre produit et la mise à jour sur place serait perdue.
- Ne pas remplacer un fichier de configuration de l'utilisateur ; déposer la référence en `.default`.

## Consequences

### Positive

- Un seul moteur de mise à jour à qualifier pour les deux formats.
- Une interruption laisse une installation restaurable.

### Negative

- Des scripts PowerShell 5.1 à maintenir et à tester sous Windows.
- Les artefacts embarquent Node.js et grossissent d'autant.

### Risks

- Setup publié sans signature Authenticode : l'empreinte SHA-256 reste vérifiable, mais pas l'identité de l'éditeur.

### Réversibilité

Changer d'outil d'installation demande une migration des installations existantes : `AppId`, journal de transaction et suivi des clients.

## Compliance and Enforcement

### Automated Enforcement

- `tests/security/windows-installer-integrity.test.ts`, `tests/security/windows-upgrade-contract.test.ts` et `tests/security/windows-signing-integrity.test.ts`.
- Workflow `.github/workflows/windows-in-place-upgrade.yml` : installation réelle, puis mise à jour du même dossier.

### Manual Enforcement

- La revue vérifie la liste des surfaces gérées et conservées.

## References

- Vue arc42 : [section 7](../arc42/07-vue-deploiement.md)
- Guide : [installation Windows](../../user/installation-windows.md)
