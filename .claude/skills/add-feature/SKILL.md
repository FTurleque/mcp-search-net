---
name: add-feature
description: Implémente une nouvelle fonctionnalité end-to-end dans mcp-search-net avec
  architecture, contrats de sécurité, couverture de tests et documentation alignés.
argument-hint: '[description de la fonctionnalité]'
---

# Ajout de fonctionnalité — mcp-search-net

## Description de la fonctionnalité

$ARGUMENTS

Si la description est vide ou incomplète, demander le comportement attendu, le périmètre autorisé par la roadmap et les contraintes connues.

## Ce que l'agent doit faire

1. **Dériver** des critères d'acceptation testables (nominal, limite, dégradé, hostile).
2. **Cartographier** le changement sur les couches : domain → application → infrastructure → presentation/mcp → bootstrap.
3. **Threat-modeler** les nouvelles entrées et interactions externes avant de coder.
4. **Implémenter** couche par couche, en commençant par les types domain et les ports application.
5. **Tester** avec des tests déterministes offline ; indiquer explicitement ce qui requiert un test live.
6. **Documenter** : `docs/developer/reference/tools.md`, `docs/user/configuration.md` si nécessaire.
7. **Valider** : `npm run check` sous Node 24 avant de conclure.

## Invariants V1 non négociables

- Les six outils documentés dans `docs/developer/reference/tools.md` forment le contrat public (`list_search_history` en opt-in) — aucun ajout sans autorisation roadmap
- `search_web` découvre des URLs, ne télécharge jamais les pages résultats
- `fetch_url` lit une URL publique connue — ne suit pas de liens ni ne remplit de formulaires
- SQLite reste un cache, pas un index permanent
- Toutes les limites (résultats, taille, timeout, redirects) restent côté serveur

## Périmètre autorisé

> Référence le numéro de phase ou d'item roadmap qui autorise ce développement :
> `docs/project/governance/roadmap-v1-operationnelle.md` — Phase X, item Y

## Critères d'acceptation

- [ ] Comportement nominal testé et documenté
- [ ] Cas limites et dégradés couverts
- [ ] Inputs hostiles rejetés proprement (aucun effet de bord)
- [ ] Aucune dépendance infra directe dans `src/domain/`
- [ ] Nouveaux providers derrière un port `application/ports/`
- [ ] `npm run check` propre sous Node 24
- [ ] Documentation de référence mise à jour
