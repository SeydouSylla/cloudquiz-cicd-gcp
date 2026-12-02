# Démonstrations

**Vidéo de la démonstration :** [demo-cloudquiz.mp4 (Google Drive)](https://drive.google.com/file/d/1qzbbvYrl5aDkphVNpe5uMUpYyaonhNmN/view?usp=sharing)

La vidéo montre le build rouge du test en échec, le build vert du revert, puis un rollback en direct vers la version 1.1.0 et le retour à la dernière version.

## 1. Passage de la version 1.1.0 à 2.0.0

La fusion de la pull request « CloudQuiz 2.0.0 » (#9) a déclenché le pipeline, qui a déployé la version 2.0.0 sans aucune commande manuelle.

| Avant (1.1.0, accent bleu) | Après (2.0.0, accent vert) |
|---|---|
| ![v1.1.0](screenshots/v2-01-avant-v1.1.0.png) | ![v2.0.0](screenshots/v2-03-apres-v2.0.0.png) |

- Build de la version 2.0.0 : [`v2-02-build-v2.png`](screenshots/v2-02-build-v2.png)
- Mode examen en cours : [`v2-04-examen.png`](screenshots/v2-04-examen.png)
- Nouvelle révision à 100 % du trafic : [`v2-05-revisions.png`](screenshots/v2-05-revisions.png)
- Les scores de la version 1.1.0 sont toujours dans le classement après le passage à 2.0.0.

## 2. Un test en échec bloque le déploiement

1. Un test volontairement faux (`tests/demo-echec.test.js`, commit `946fd58`) est fusionné dans `main` par la pull request #11 (commit de fusion `3cc28e5`).
2. Le pipeline démarre et **s'arrête à l'étape `test`** (`pass 27`, `fail 1`) : les étapes `build`, `push`, `deploy` et `smoke-test` ne sont pas exécutées.
3. L'application en ligne **ne change pas** : `/version` renvoie toujours le commit `e2742d9` et la révision `cloudquiz-00007-sn5`, et aucune révision `00008` n'est créée.
4. Un `git revert` du test (pull request #12, commit de fusion `2caaeb3`) relance le pipeline, qui repasse au vert et déploie la révision `cloudquiz-00008-nqm`.

| Build rouge à l'étape test | Log de l'étape test |
|---|---|
| ![build rouge](screenshots/demo-01-build-rouge.png) | ![log](screenshots/demo-02-log-test.png) |

- Révisions inchangées après l'échec : [`demo-03-revisions-inchangees.png`](screenshots/demo-03-revisions-inchangees.png)
- Build vert après le revert : [`demo-04-build-vert-revert.png`](screenshots/demo-04-build-vert-revert.png)
- Historique Cloud Build (vert → rouge → vert) : [`demo-05-historique.png`](screenshots/demo-05-historique.png)

## 3. Rollback

Voir [rollback.md](rollback.md).

## 4. Démonstration en direct (scénario)

| # | Action | Ce que l'on montre |
|---|---|---|
| 1 | Présenter l'application en ligne | Un quiz, le classement, le bandeau (version, commit, révision) |
| 2 | Modifier un élément visible du code | Par exemple le texte d'accueil |
| 3 | Pull request puis fusion dans `main` | Aucune autre commande |
| 4 | Ouvrir Cloud Build | Le pipeline démarre seul ; les 6 étapes passent au vert ; coche verte sur GitHub |
| 5 | Recharger l'application (1 à 2 minutes plus tard) | Le changement est en ligne, le commit du bandeau a changé, les scores sont toujours là |
| 6 | Rollback | L'ancienne version revient en quelques secondes, puis retour à la dernière |

Préparation : Cloud SQL allumée **10 minutes avant**, onglets ouverts (application, historique Cloud Build, révisions Cloud Run, dépôt GitHub).
