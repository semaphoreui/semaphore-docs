---
title: Environnements d'exécution
description: Décrivez une image de conteneur une seule fois, avec sa politique de pull et son identifiant de registre, et exécutez-y vos modèles sur Docker et Kubernetes.
---

# Environnements d'exécution <FeatureState feature="execution-environments" />

Un environnement d'exécution est une image de conteneur avec les outils nécessaires à vos tâches : une version d'Ansible, des collections, un binaire Terraform, des paquets système. L'image est décrite une seule fois dans le projet, avec sa politique de pull et l'identifiant de son registre, puis choisie dans n'importe quel modèle.

Les environnements s'appliquent aux runners dotés de l'[exécuteur Docker ou Kubernetes](/admin-guide/executors). Une tâche qui a un environnement ne s'exécute jamais sur le serveur ni sur un runner avec l'exécuteur local : sans runner adapté, elle échoue avec un message qui indique ce qui manque.

## Créer un environnement {#create-an-environment}

Ouvrez **Execution Environments** dans le menu du projet et cliquez sur **New Environment**. La même permission que pour le [Key Store](/user-guide/key-store) est requise.

| Champ | Description |
|---|---|
| **Name** | Unique dans le projet. |
| **Image** | La référence complète de l'image, par exemple `quay.io/ansible/awx-ee:24.6.1`. Préférez un tag de version ou un digest à `latest` : les exécutions restent reproductibles. |
| **Pull policy** | **Always**, **If not present**, **Never** ou **As set on the runner**. Sous Docker, `always` ou `never` dans la configuration du runner l'emporte sur l'environnement. |
| **Registry credential** | Une clé de type **Login with password** pour une image privée. Laissez vide pour une image publique. |

## Choisir l'environnement d'un modèle {#choose-the-environment-of-a-template}

Le champ **Execution environment** d'un [modèle de tâche](/user-guide/task-templates) propose :

- **Default** : l'environnement défini comme **Default execution environment** dans les [paramètres du projet](/user-guide/projects/settings), s'il existe. Les modèles d'agents IA ne prennent pas la valeur par défaut, car un agent a besoin de sa propre commande dans l'image.
- **Do not use** : la tâche s'exécute selon la configuration du runner, même si le projet a un environnement par défaut.
- Un des environnements du projet.

Une tâche enregistre le nom, l'image et la politique de pull à sa création : modifier l'environnement ne change pas les tâches existantes. Un environnement ne peut pas être supprimé tant qu'un modèle l'utilise ou qu'il est celui par défaut du projet.

## Registres privés {#private-registries}

L'identifiant est déchiffré sur le serveur et envoyé au runner uniquement avec les tâches de cet environnement. Sous Docker, il sert au pull lui-même. Sous Kubernetes, le runner crée un Secret de pull temporaire et le supprime après la tâche. Le mot de passe n'est pas écrit dans le journal de la tâche.

:::warning
Tout environnement avec **If not present**, y compris dans d'autres projets, utilise une image déjà présente sur l'hôte Docker sans vérifier l'identifiant. Sur un runner partagé entre projets, définissez la politique de téléchargement `always` dans la configuration du runner.
:::

## Migrer depuis le champ Executor image {#upgrade-from-the-executor-image-field}

Les versions précédentes conservaient l'image dans le champ **Executor image** d'un modèle. La mise à niveau crée un environnement pour chaque image unique d'un projet et y rattache les modèles ; le champ disparaît de l'interface et de l'API. Un modèle avec une image qui s'exécutait sur le serveur ou sur un runner local ignorait ce champ ; désormais ses tâches échouent. Le journal du serveur pendant la mise à niveau nomme chaque modèle converti : choisissez **Do not use** dans ceux qui doivent continuer à s'exécuter sur l'hôte.

L'édition open source ne peut pas exécuter de tâches dans des conteneurs. Après un passage de Pro à cette édition, les tâches avec un environnement échouent au lieu de s'exécuter sur l'hôte : choisissez **Do not use** dans leurs modèles et videz **Default execution environment** dans les paramètres du projet.
