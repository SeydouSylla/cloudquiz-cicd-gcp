# Rollback

Chaque déploiement crée une **révision** Cloud Run immuable. Revenir à une version précédente consiste à **renvoyer 100 % du trafic vers une ancienne révision** : c'est instantané, rien n'est reconstruit, et les données dans Cloud SQL ne bougent pas.

## 1. Voir les révisions

```bash
gcloud run revisions list --service=cloudquiz --region=europe-west1
```

Console : **Cloud Run → `cloudquiz` → Historique des révisions**.

Pour savoir quel commit correspond à une révision : Cloud Run enregistre l'image par son empreinte (`sha256:…`), et Artifact Registry associe cette empreinte au tag de l'image, qui est le commit (`$SHORT_SHA`).

```bash
# empreinte de l'image d'une révision
gcloud run revisions describe cloudquiz-00005-nzs --region=europe-west1 \
  --format='value(spec.containers[0].image)'

# tag (commit) associé à cette empreinte
gcloud artifacts docker images list \
  europe-west1-docker.pkg.dev/cloudquiz-cicd-2617/cloudquiz/cloudquiz \
  --include-tags --format="value(version,tags)" | grep d4747e76
# sha256:d4747e76…  dbe6419
```

## 2. Revenir à une ancienne révision

Avec la console : **Gérer le trafic** → « Envoyer l'ensemble du trafic vers une révision » → choisir la révision → **Enregistrer**.

En ligne de commande :

```bash
gcloud run services update-traffic cloudquiz --region=europe-west1 \
  --to-revisions=NOM_DE_LA_REVISION=100
```

En quelques secondes, l'application sert l'ancienne version : le bandeau affiche son numéro de version, son commit et sa révision.

## 3. Revenir à la dernière version

Avec la console : **Gérer le trafic** → « Envoyer l'ensemble du trafic vers la dernière révision » → **Enregistrer**.

En ligne de commande :

```bash
gcloud run services update-traffic cloudquiz --region=europe-west1 --to-latest
```

> **Important.** Tant que le trafic est fixé sur une ancienne révision, les nouveaux déploiements du pipeline créent des révisions qui **ne reçoivent pas de trafic**. Le test de fumée du pipeline le détecte (il vérifie que la version en ligne affiche le commit déployé) et marque le build en échec. Il faut donc toujours terminer un rollback par `--to-latest` avant la prochaine fusion dans `main`.

## 4. Démonstration réalisée

| Étape | Révision servie | Ce que montre l'application | Capture |
|---|---|---|---|
| Avant | `cloudquiz-00008-nqm` (version 2.0.0, commit `2caaeb3`) | Accent vert, v2.0.0, mode examen | `rb-01-avant.png` |
| Rollback | `cloudquiz-00005-nzs` (version 1.1.0, commit `dbe6419`) | Accent bleu, v1.1.0, sans mode examen, base connectée | `rb-02-revisions.png`, `rb-03-application-v1.1.0.png` |
| Retour | `cloudquiz-00008-nqm` (dernière révision) | Accent vert, v2.0.0 | `rb-04-retour.png` |

Les scores enregistrés avant le rollback sont toujours visibles après : ils sont dans Cloud SQL, en dehors des conteneurs.

Vérification avec `/version` pendant le rollback :

```json
{"name":"cloudquiz","version":"1.1.0","commit":"dbe6419","revision":"cloudquiz-00005-nzs","buildTime":"2026-11-28T16:57:19Z"}
```

![Avant le rollback](screenshots/rb-01-avant.png)

![Révisions pendant le rollback](screenshots/rb-02-revisions.png)

![Application revenue en version 1.1.0](screenshots/rb-03-application-v1.1.0.png)

![Retour à la dernière révision](screenshots/rb-04-retour.png)
