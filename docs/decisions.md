# Journal des décisions

Chaque choix technique du projet, sa justification et l'alternative écartée.

| # | Décision | Justification | Alternative écartée |
|---|---|---|---|
| D1 | **Sujet 5 (DevOps CI/CD)** avec une application de quiz sur le cours | Prolonge les TP Docker ; application simple mais testable, dont les versions se distinguent à l'œil | Application « Hello World » (trop pauvre pour montrer les versions) |
| D2 | **Node.js 22 + Express** | Simple, très documenté, version LTS maintenue | Next.js, Python Flask |
| D3 | **HTML, CSS, JavaScript + Bootstrap** (CDN), sans framework front-end | Aucune étape de compilation, donc aucune source d'échec en plus dans le pipeline ; le sujet note le pipeline, pas le framework | React, Next.js |
| D4 | **GitHub** et **GitHub Flow** (branche par fonctionnalité, pull request relue) | Autorisé par le sujet ; `main` ne reçoit que du code relu, donc chaque déploiement correspond à une fusion validée | Cloud Source Repositories, push direct sur `main` |
| D5 | **Tests `node:test` + `supertest`** | Intégrés à Node, sans configuration ; testent les routes sans ouvrir de port | Jest |
| D6 | **Base de données injectée** dans l'application (`createApp({ repo })`) | PostgreSQL en production, dépôt en mémoire dans les tests : les tests du pipeline ne touchent jamais le cloud et ne peuvent pas échouer à cause de la base | Tests sur la vraie base |
| D7 | **L'application démarre même si la base est injoignable** | Le quiz reste utilisable, seuls les scores renvoient 503 ; le pipeline et le test de fumée ne dépendent jamais de la base | Arrêt de l'application sans base |
| D8 | **PostgreSQL 16 sur Cloud SQL**, pilote `pg` et un fichier `schema.sql` | Relations pseudo → scores et classement en SQL ; service géré, visible dans le projet ; une seule table, donc pas besoin d'ORM | Firestore, Neon (hors GCP), Drizzle |
| D9 | **Pas d'authentification** : un simple pseudo | Non demandée par le sujet ; aurait ajouté plusieurs points de panne (configuration Firebase, domaines autorisés, jetons) | Firebase Authentication |
| D10 | **Pas de Kubernetes (GKE)** | Le sujet 5 impose Cloud Run ; Cloud Run repose sur Knative (Kubernetes) et reprend ses idées : révisions, état désiré | GKE (c'est le sujet 6) |
| D11 | **Image Docker `node:22-alpine`, utilisateur non root** | Image légère (build rapide), moindre privilège dans le conteneur | Image `node:22` complète, utilisateur root |
| D12 | **Image étiquetée par le commit** (`$SHORT_SHA`) | Chaque version en ligne est traçable jusqu'à son commit ; le même commit apparaît sur GitHub, Cloud Build, Artifact Registry, Cloud Run et dans l'application | Étiquette `latest` |
| D13 | **Deux comptes de service** : `cloudbuild-deployer` (pipeline, 4 rôles) et `cloudquiz-run` (application, 2 rôles), aucune clé JSON | Principe du moindre privilège ; pas de clé qui pourrait fuiter | Compte par défaut aux droits larges |
| D14 | **Mot de passe de la base dans Secret Manager** | Jamais écrit dans le code, Git ou le pipeline : Cloud Run lit le secret par son nom | Variable d'environnement en clair |
| D15 | **Test de fumée** après le déploiement : `/health` + vérification que `/version` renvoie le commit déployé | Vérifie la version réellement en ligne, pas seulement le code | Aucune vérification après déploiement |
| D16 | **Rollback par la répartition du trafic Cloud Run** | Instantané, sans reconstruction ; les données (Cloud SQL) ne bougent pas | `git revert` puis nouveau build |
| D17 | **Ressources au minimum** : Cloud Run de 0 à 2 instances, Cloud SQL Enterprise `db-f1-micro` arrêtée hors travail, nettoyage automatique des images (10 plus récentes), budget de 5 $ avec alertes | Coût proche de zéro, conforme au critère « gestion des ressources » | Instances toujours allumées |
| D18 | **Étiquettes et Releases GitHub** (`v1.0.0`, `v1.1.0`, `v2.0.0`) + couleur d'accent différente par version majeure | L'historique des versions se lit d'un coup d'œil, et une nouvelle version se voit immédiatement dans l'application | Aucune gestion de version visible |
