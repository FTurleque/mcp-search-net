---
id: <PRÉFIXE-NNNN>
title: <titre>
domain: <domaine enregistré>
rules: false
---

# <titre>

## Context

<Problème et contraintes. Faits établis avec leur source ; hypothèses étiquetées comme telles.>

### Critères de décision

<Quels critères départagent les options et lequel prime en cas de conflit ?>

### Alternatives

<Origine et date des options. Identifier les inconnues sans inventer de mesure.>

| Critère et seuil  | Situation actuelle | Option A | Option B | Preuve              |
| ----------------- | ------------------ | -------- | -------- | ------------------- |
| <critère décisif> | <valeur>           | <valeur> | <valeur> | <lien ou hypothèse> |

<Pourquoi écarter chaque autre option ? Quelle hypothèse inverserait le choix ?>

## Decision

**Statut : proposée (<AAAA-MM-JJ>).** <Origine : jalon, audit, changement ou décision du propriétaire.>

<Choix proposé et justification par le critère décisif. Préciser ce qui devient obligatoire ou interdit.>

Périmètre : <modules et dossiers concernés>. Hors périmètre : <…>.

### Architecture et migration

<Décrire les frontières avant et après. Ajouter un diagramme Mermaid si utile.>
<Ordre de déploiement, coexistence des versions, données à migrer et critère de passage entre étapes.>

## Do's and Don'ts

### Do

- <Exemple conforme.>

### Don't

- <Contre-exemple et éventuelle dérogation motivée.>

## Consequences

### Positive

- <…>

### Negative

- <…>

### Risks

- <Risque, mesure de réduction et événement déclenchant une réévaluation.>

### Réversibilité

<Seuil d’arrêt, responsable, procédure de restauration, contrôle d’intégrité, coût et point de non-retour.>

## Compliance and Enforcement

### Automated Enforcement

- <Règle ou test existant, chemin, commande et modules réellement couverts. « Aucun » si rien n'existe.>

### Manual Enforcement

- <Ce que la revue humaine vérifie.>

### Suivi après déploiement

| Indicateur | Seuil de réexamen | Échéance | Responsable | Action   |
| ---------- | ----------------- | -------- | ----------- | -------- |
| <mesure>   | <seuil>           | <date>   | <rôle>      | <action> |

### Écarts constatés

<Facultatif. Écart ouvert entre la décision et le code : date, preuve `chemin:ligne`, suite prévue. Retirer la rubrique sans écart.>

## References

- Changement OpenSpec : <lien>
- Vues arc42 : <sections>
- Étude ou PR : <lien>
- Mise en œuvre et mesures datées : <fiche de docs/project/history/adr/mise-en-oeuvre/>
- Remplace : <ID et lien> · Remplacé par : <ID et lien>
