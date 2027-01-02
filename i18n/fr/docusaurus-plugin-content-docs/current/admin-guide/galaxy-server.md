---
title: Serveur Galaxy
description: Conservez les collections Ansible dans Semaphore pour que les tâches les installent même si le serveur Galaxy public est indisponible, et envoyez vos propres collections.
sidebar_custom_props:
  edition: pro
---

# Serveur Galaxy <FeatureState feature="galaxy-server" />

Semaphore intègre un serveur Galaxy pour les collections Ansible. Il transmet les requêtes au serveur Galaxy public, garde une copie de chaque collection téléchargée et fournit cette copie lorsque le serveur public est indisponible. Les administrateurs peuvent aussi envoyer leurs propres collections.

## Fonctionnement {#how-it-works}

Lorsqu'un modèle utilise le serveur Galaxy, Semaphore cherche une collection dans cet ordre :

1. **Versions envoyées.** Si un administrateur a envoyé la collection, seules les versions envoyées sont disponibles.
2. **Le serveur amont**, `https://galaxy.ansible.com` par défaut. Semaphore conserve chaque version téléchargée par une tâche.
3. **Versions en cache**, lorsque le serveur amont ne répond pas.

Une collection envoyée masque toutes les versions publiques du même nom. Personne ne peut remplacer votre collection interne en publiant une version supérieure sous son nom sur le serveur public.

Les archives sont stockées dans la base de données de Semaphore. Tous les nœuds d'une installation haute disponibilité fournissent les mêmes collections, et la base ainsi que ses sauvegardes grossissent de la taille des archives.

## Activer le serveur {#turn-on}

Le serveur Galaxy est désactivé par défaut. Activez-le dans le fichier de configuration et redémarrez Semaphore :

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

La variable d'environnement est `SEMAPHORE_GALAXY_ENABLED`. Dans une installation haute disponibilité, définissez-la sur chaque nœud.

Tant que le serveur est désactivé, la page **Galaxy server** indique seulement comment l'activer, et les tâches des modèles qui l'utilisent échouent. Les collections déjà envoyées sont conservées.

## Utiliser le serveur dans un modèle {#use-in-a-template}

1. Ouvrez un modèle Ansible et cliquez sur le bouton de modification.
2. Sous **Ansible options**, cochez **Use the Semaphore Galaxy server** et enregistrez le modèle.

![Formulaire d'un modèle Ansible avec l'option Use the Semaphore Galaxy server cochée](/assets/galaxy-server-template.webp)

Les tâches de ce modèle installent désormais les collections de `requirements.yml` depuis Semaphore. L'option remplace les serveurs Galaxy de votre `ansible.cfg`.

## Envoyer une collection {#upload}

1. Construisez l'archive :

   ```bash
   ansible-galaxy collection build
   ```

2. Ouvrez le menu Admin en bas à gauche et sélectionnez **Galaxy server**.
3. Cliquez sur **Upload collection** et choisissez le fichier `.tar.gz`. Une archive peut atteindre 100 Mo.

![Page Galaxy server avec des collections envoyées et en cache](/assets/galaxy-server-page.webp)

**Source** indique d'où vient une version : **Uploaded**, envoyée par un administrateur, ou **Cached**, copiée du serveur amont. Pour remplacer une version envoyée, supprimez-la d'abord.

Semaphore ne relance l'installation que si le fichier de prérequis ou le choix du serveur change. Après l'envoi d'une nouvelle version, modifiez la version dans `requirements.yml`.

## Supprimer une version {#delete}

Cliquez sur le bouton de suppression en fin de ligne et confirmez. Les tâches ne peuvent plus installer cette version depuis Semaphore, sauf s'il s'agit d'une version publique, que Semaphore télécharge à nouveau dès qu'une tâche en a besoin. Lorsqu'il ne reste aucune version envoyée d'une collection, Semaphore la cherche sur le serveur amont.

## Changer de serveur amont {#upstream}

Pour prendre les collections sur un autre serveur Galaxy, par exemple dans votre propre réseau, indiquez son adresse dans le fichier de configuration :

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

La variable d'environnement est `SEMAPHORE_GALAXY_UPSTREAM_URL`. Le serveur doit prendre en charge l'API Galaxy v3 et autoriser les téléchargements sans connexion.

## Limiter le cache {#cache}

Les versions en cache occupent au maximum 5 Go dans la base de données. Lorsqu'une nouvelle version ne tient pas, Semaphore supprime celles qui n'ont pas été utilisées depuis le plus longtemps. Pour changer la limite, indiquez-la en octets dans le fichier de configuration, par exemple 10 Go :

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

La variable d'environnement est `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. La page **Galaxy server** indique quelle part de la limite est utilisée.

Les collections envoyées ne comptent pas et ne sont jamais supprimées. Une version utilisée au cours des deux dernières heures n'est pas supprimée non plus. S'il n'y a pas de place, la tâche reçoit quand même la collection, mais Semaphore n'en garde pas de copie. Choisissez une limite qui contient toutes les versions dont vos tâches ont besoin pendant une panne du serveur public.

## Limites {#limits}

- Seules les collections sont fournies. Les rôles sont toujours installés depuis leur serveur habituel.
- Une dépendance avec sa propre `source` ou une adresse Git est toujours installée depuis cet emplacement.
- Une tâche échoue si **Collection install args** contient `--server`.
- Les [exécuteurs Docker et Kubernetes](/admin-guide/executors) n'installent pas `requirements.yml`.
- Mettez à jour les runners distants avant d'activer l'option : les anciens l'ignorent.
- Les runners se connectent à l'adresse de `web_host`. Utilisez HTTPS, car en HTTP le jeton de la tâche est envoyé sans chiffrement. Pour une autorité de certification privée, définissez `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` ne s'applique pas aux collections.
- Les signatures des collections ne sont pas fournies.

## Et ensuite {#whats-next}

- [Prérequis Galaxy](/user-guide/apps/ansible#galaxy-requirements) — comment Semaphore installe les rôles et les collections.
- [Options de configuration](/reference/configuration#tasks) — l'option du serveur amont.
- [Événements d'audit](/reference/audit-events#system-and-audit) — les événements d'envoi et de suppression de collections.
