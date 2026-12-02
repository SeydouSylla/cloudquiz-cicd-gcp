# CloudQuiz : DevOps CI/CD sur Google Cloud

| Projet | **CloudQuiz** · Sujet 5 : DevOps CI/CD on GCP |
|---|---|
| **Cours** | Cloud Infrastructures · ING3 ICC · CY Tech · 2026-2027 |
| **Enseignant** | Juan Ángel Lorenzo del Castillo |
| **Auteurs** | Seydou Sylla · Aida Fall · Michael Darricau · Anas Bencherki |

CloudQuiz est un quiz de révision du cours Cloud Infrastructures. Il est **testé, construit, publié et déployé automatiquement** sur Google Cloud Run par un pipeline Cloud Build à chaque fusion dans la branche `main`.

| | |
|---|---|
| **Application en ligne** | https://cloudquiz-484900293891.europe-west1.run.app |
| **Projet GCP** | `cloudquiz-cicd-2617` (région `europe-west1`) |
| **Pipeline** | [`cloudbuild.yaml`](cloudbuild.yaml) · déclencheur `deploy-main` sur `^main$` |
| **Versions** | [Releases](https://github.com/SeydouSylla/cloudquiz-cicd-gcp/releases) : `v1.0.0`, `v1.1.0`, `v2.0.0` |

## Architecture

![Architecture CI/CD de CloudQuiz](docs/architecture.png)

```
Développeur ─► pull request ─► fusion dans main (GitHub)
                                     │
                                     ▼
              Cloud Build (déclencheur deploy-main, compte cloudbuild-deployer)
     install ─► test ─► build ─► push ─► deploy ─► smoke-test
                          │        │        │
                          │        ▼        ▼
                          │  Artifact     Cloud Run « cloudquiz »
                          │  Registry     (une révision par déploiement, compte cloudquiz-run)
                          ▼                    │
                image :<commit>                ├─► Cloud SQL PostgreSQL 16 (cloudquiz-db)
                                               └─► Secret Manager (database-url)
```

## Ce que montre le projet

| Exigence du sujet | Où le voir |
|---|---|
| Code hébergé sur GitHub | Ce dépôt : branches, pull requests relues, étiquettes de version |
| Pipeline Cloud Build qui construit l'image | [`cloudbuild.yaml`](cloudbuild.yaml), [docs/pipeline.md](docs/pipeline.md) |
| Déploiement automatique sur Cloud Run | Chaque fusion dans `main` crée une nouvelle révision ; statut du build sur chaque commit |
| Gestion des versions | 3 versions visibles dans l'application (bandeau) et dans les Releases |
| Rollback | [docs/rollback.md](docs/rollback.md) |
| Test en échec qui bloque le déploiement | [docs/demo.md](docs/demo.md) |

Le **bandeau de déploiement** en bas de l'application affiche la version, le **commit** et la **révision Cloud Run** en cours : on voit directement quel commit est en ligne, et le rollback se voit dans l'application.

## Les versions

| Version | Contenu | Signe visible |
|---|---|---|
| `v1.0.0` | Quiz sur 3 thèmes, interface, bandeau de déploiement | Accent bleu |
| `v1.1.0` | Pseudo, scores dans PostgreSQL, classement | Onglet Classement |
| `v2.0.0` | Mode examen chronométré, thèmes Kickstart et Google Cloud | Accent vert |

## Technologies

- **Application** : Node.js 22, Express, HTML / CSS / JavaScript, Bootstrap 5
- **Base de données** : PostgreSQL 16 (Cloud SQL en production, Docker Compose en local)
- **Tests** : `node:test` + `supertest` (27 tests, sans accès au cloud)
- **Conteneur** : Docker (`node:22-alpine`, utilisateur non root, port 8080)
- **Google Cloud** : Cloud Build, Artifact Registry, Cloud Run, Cloud SQL, Secret Manager, IAM

## Documentation

| Document | Contenu |
|---|---|
| [docs/installation.md](docs/installation.md) | Lancer, tester et construire en local ; routes de l'API |
| [docs/gcp-setup.md](docs/gcp-setup.md) | Projet, budget, comptes de service, Cloud SQL, secret |
| [docs/pipeline.md](docs/pipeline.md) | Étapes du pipeline, déclencheur, logs |
| [docs/rollback.md](docs/rollback.md) | Procédure et démonstration du rollback |
| [docs/demo.md](docs/demo.md) | Scénarios de démonstration et vidéo |
| [docs/rapport-cloudquiz.pdf](docs/rapport-cloudquiz.pdf) | Rapport complet du projet (PDF) |
| [docs/decisions.md](docs/decisions.md) | Journal des décisions techniques |
| [docs/screenshots/](docs/screenshots/) | Captures : infrastructure, builds, versions, rollback |

## Lancer en local

```bash
npm ci && npm test        # 27 tests
npm start                 # http://localhost:8080 (scores en mémoire)
docker compose up --build # avec PostgreSQL
```

## Méthode de travail

Une branche par fonctionnalité, pull request relue avant fusion, `main` toujours stable (GitHub Flow) : chaque fusion dans `main` déclenche un déploiement.
