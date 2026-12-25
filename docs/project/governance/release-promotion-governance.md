# Gouvernance de livraison vers `master`

`master` est la seule branche permanente : elle porte l'intégration et les releases.

## Livrer un changement

1. Créer une branche courte depuis `origin/master`.
2. Ouvrir une PR vers `master`.
3. Attendre la réussite de tous les checks requis sur le HEAD exact de la PR, à jour avec `master`.
4. Fusionner par merge commit, puis supprimer la branche.

Un check requis `skipped`, `cancelled`, `pending`, `queued`, `timed_out`, `stale` ou absent bloque la
fusion, tout comme une branche `out-of-date`. Une exécution plus récente réussie sur un autre SHA ne
le remplace pas.

## Rulesets GitHub

| Ruleset                        | Cible              | Règles                                                                                                 |
| ------------------------------ | ------------------ | ------------------------------------------------------------------------------------------------------ |
| `Protect integration branches` | branche par défaut | PR obligatoire, merge commit seul, conversations résolues, checks requis, ni suppression ni force-push |
| `Protect release tags`         | tags `v*`          | Ni suppression ni déplacement                                                                          |

Checks requis :

- `Node.js 24 validation`
- `Docker integration and live E2E`
- `Windows installation and STDIO packaging`
- `SonarCloud Code Analysis`

Aucun rôle ne peut contourner ces rulesets. Renommer un job requis impose de modifier le ruleset
avant de fusionner la PR qui le renomme.

## Publier

Une fusion ne vaut pas autorisation de publication. La CI `push/master` du SHA final doit réussir
avant `Publish Windows Release` en `validate_only=true`. La publication réelle
(`validate_only=false`) exige en plus la certification native 3/3 de ce SHA et une autorisation
explicite. Le flux complet est décrit dans la
[certification des clients](../validation/client-certification-current.md).
