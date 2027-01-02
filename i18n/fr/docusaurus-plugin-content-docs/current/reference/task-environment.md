---
title: Variables d'environnement des tâches
description: Toutes les variables d'environnement que Semaphore définit dans le processus d'une tâche (Ansible, Terraform, Bash, Python, PowerShell), avec la condition sous laquelle chacune est présente.
---

# Variables d'environnement des tâches

Cette page liste les variables que Semaphore place dans l'environnement du processus qu'il
démarre pour une tâche : `ansible-playbook`, `terraform` / `tofu` / `terragrunt`, ou
l'interpréteur Bash, Python ou PowerShell. Elle vaut aussi bien pour les tâches exécutées sur le
serveur que pour celles exécutées sur un runner distant : un runner distant construit le même
environnement à partir de son propre processus et de son propre fichier de configuration. Les
exécuteurs Docker et Kubernetes d'un runner se comportent différemment et sont décrits
[séparément](#container-executors).

## Comment l'environnement est construit {#how-the-environment-is-built}

Le processus de la tâche n'hérite **pas** de l'environnement du serveur ou du runner Semaphore.
Semaphore assemble l'environnement dans l'ordre suivant ; lorsqu'un nom se répète, la dernière
valeur l'emporte :

1. Le `PATH` du processus du serveur ou du runner, les variables nommées dans
   [`forwarded_env_vars`](/reference/configuration#tasks) et copiées depuis ce processus, ainsi
   que les valeurs de [`env_vars`](/reference/configuration#tasks). Voir
   [Environnement applicatif pour les apps](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` et, pour Ansible, les [valeurs par défaut d'Ansible](#ansible).
3. Les variables de la tâche : l'**Environnement** du [groupe de variables](/user-guide/environment) du modèle,
   ses secrets de type *variable d'environnement*, `SEMAPHORE_JWT`, les
   [variables de questionnaire](/user-guide/task-templates/survey-vars#pass-variable-as-target) dont
   la cible est *variable d'environnement*, puis les variables propres à l'app et les variables
   d'identifiants décrites ci-dessous.
4. Les variables `SEMAPHORE_*` qui identifient la tâche, le workflow et le type de modèle.

Une entrée d'un groupe de variables remplace donc `env_vars`, `HOME`, `PWD` et les valeurs par
défaut d'Ansible (c'est ainsi que l'on réactive la
[vérification des clés d'hôte SSH](/user-guide/apps/ansible#ssh-host-key-checking)), mais pas les variables que Semaphore ajoute après elle.

## Toutes les tâches {#every-task}

| Variable | Valeur | Présente |
| --- | --- | --- |
| `PATH` | Le `PATH` du processus du serveur ou du runner. | Toujours |
| `HOME` | Dépend de [`home_dir_mode`](/reference/configuration#paths-and-storage) : avec `template_dir` (par défaut) et `user_home`, le `HOME` du processus du serveur ou du runner ; avec `project_home`, le répertoire du projet `<tmp_path>/project_<project id>`. | Toujours |
| `PWD` | Répertoire de travail du processus : la copie de travail du dépôt. Pour Terraform, OpenTofu et Terragrunt, le répertoire que le modèle désigne à l'intérieur de cette copie ; pour Ansible, le répertoire de travail du modèle lorsqu'il en définit un. | Toujours |
| `SEMAPHORE_PROJECT_ID` | ID du projet. | Toujours |
| `SEMAPHORE_TASK_ID` | ID de la tâche. | Toujours |
| *Groupe de variables → Environnement* | Chaque clé de l'onglet **Environnement**, avec sa valeur. | Le modèle a un groupe de variables |
| *Groupe de variables → Secrets* | Chaque secret de type *variable d'environnement*, sous son nom. Les secrets de type *variable* sont transmis, eux, comme variables supplémentaires ou comme arguments. | Le modèle a un groupe de variables |
| *Variable de questionnaire* | Sous le nom de la variable de questionnaire ; une valeur à sélection multiple est un tableau JSON. | Variable de questionnaire dont la cible est *variable d'environnement* |
| `SEMAPHORE_JWT` | Jeton signé par le serveur ; voir [JWT](/user-guide/task-templates/jwt). | L'émission de JWT est activée dans le modèle |
| `SSH_AUTH_SOCK` | Socket de l'agent SSH qui détient la clé SSH de l'inventaire. | L'inventaire utilise une clé d'accès de type SSH |
| `GIT_TERMINAL_PROMPT` | `0` : git échoue au lieu de demander des identifiants dans un terminal. | Le projet a des mappages de [host config](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` avec les options de clé d'hôte et `-F <generated config>`, afin que git atteigne un hôte mappé avec l'identifiant mappé. | Le projet a des mappages de host config et une configuration a été générée |
| `GIT_CONFIG_PARAMETERS` | Réécritures `url.<with credential>.insteadOf=<url>` pour les hôtes HTTP mappés. | Le projet a des mappages de host config qui réécrivent des URL |

## Workflows <FeatureState feature="workflows" /> {#workflows}

Une tâche démarrée par une exécution de workflow reçoit en outre :

| Variable | Valeur | Présente |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID de l'exécution du workflow. | La tâche appartient à une exécution de workflow |
| `SEMAPHORE_WORKFLOW_ID` | ID du workflow. | La tâche appartient à une exécution de workflow |
| `SEMAPHORE_WORKFLOW_VERSION` | Version de l'exécution du workflow. | L'exécution a une version |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` est défini |
| `SEMAPHORE_OUTPUTS_FILE` | Chemin du fichier dans lequel la tâche écrit ses [sorties](/user-guide/workflows#producing-outputs). | Exécuteur local avec un workflow ou des sorties déclarées dans le modèle |
| `ANSIBLE_CALLBACK_PLUGINS` | La valeur que la tâche aurait eue (issue d'un groupe de variables ou de `env_vars`, sinon le chemin par défaut d'Ansible, avec le `.ansible` propre au modèle en mode `template_dir`), à laquelle s'ajoute le répertoire du plugin de callback qui transforme `set_stats` en sorties. | Exécuteur local avec un workflow ou des sorties déclarées dans le modèle |

## Modèles de build et de déploiement {#build-and-deploy-templates}

Définies lorsque le type du modèle est **Build** ou **Deploy**, pour toutes les apps :

| Variable | Valeur | Présente |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` ou `deploy`. | Le type du modèle n'est pas Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Version produite par la tâche de build qui a déclenché cette tâche. | La tâche a une version entrante |
| `SEMAPHORE_TASK_TARGET_VERSION` | Version que ce build produit. | Modèle de build |

## Détails de la tâche pour Bash, Python et PowerShell {#task-details}

Les apps shell reçoivent les détails de la tâche sous la forme de variables
`SEMAPHORE_TASK_DETAILS_*`. Ansible reçoit, lui, les mêmes valeurs dans la variable supplémentaire
`semaphore_vars.task_details` (voir
[Modèles de build et de déploiement](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable)) ;
Terraform, OpenTofu et Terragrunt ne reçoivent ni les unes ni l'autre.

| Variable | Valeur | Présente |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID de la tâche. | Toujours |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Message saisi au démarrage de la tâche. | La tâche a un message |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login de l'utilisateur qui a démarré la tâche. | La tâche a été démarrée par un utilisateur (et non par une planification ou une intégration) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` est défini |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Hash du commit extrait pour la tâche. | La copie de travail du dépôt a un commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Message de ce commit. | La copie de travail du dépôt a un commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID de l'inventaire, `0` lorsque le modèle n'en a pas. | Toujours |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Nom de l'inventaire. | Le modèle a un inventaire |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID du dépôt. | Toujours |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Nom du dépôt. | Toujours |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` ou `deploy`. | Le type du modèle n'est pas Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | Identique à `SEMAPHORE_TASK_INCOMING_VERSION`. | La tâche a une version entrante |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | Identique à `SEMAPHORE_TASK_TARGET_VERSION`. | Modèle de build |

Les valeurs sont protégées par des guillemets, à la manière du shell, avant d'être définies. Une
valeur composée uniquement de lettres, de chiffres et de `@ % + = : , . / -` arrive telle quelle ;
toute autre valeur est entourée de guillemets simples : le message `hello world` arrive donc sous
la forme `'hello world'`, et une URL contenant un `?` arrive elle aussi entre guillemets. Les
caractères non imprimables sont supprimés. Retirez les guillemets si votre script compare la
valeur au lieu de simplement l'afficher.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` et `SEMAPHORE_TASK_TARGET_VERSION`
sont présentes pour toutes les apps ; leurs copies `SEMAPHORE_TASK_DETAILS_*` ne le sont que pour
les apps shell.

## Terraform, OpenTofu et Terragrunt {#terraform}

| Variable | Valeur | Présente |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>` : l'adresse de l'état de la tâche dans le [backend HTTP](/user-guide/apps/terraform/states) de Semaphore. L'alias est généré pour chaque tâche. | Toujours pour ces apps |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | La même adresse, pour verrouiller et déverrouiller l'état. | **Remplacer les paramètres du backend** est activé |

Les secrets d'un groupe de variables et les variables de questionnaire que Terraform doit lire
comme variables d'entrée doivent porter le préfixe `TF_VAR_` dans leur nom ; voir
[Groupes de variables](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Variable | Valeur | Présente |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, afin que la sortie parvienne au journal de la tâche au fur et à mesure qu'elle est écrite. | Toujours |
| `ANSIBLE_FORCE_COLOR` | `True`, afin que le journal conserve ses couleurs sans terminal. | Toujours |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Pour activer la vérification, voir [Vérification des clés d'hôte SSH](/user-guide/apps/ansible#ssh-host-key-checking). | Toujours |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, afin que les tâches parallèles ne partagent pas `.ansible/`. | `home_dir_mode` vaut `template_dir` (par défaut) |
| `ANSIBLE_CALLBACK_PLUGINS` | Voir [Workflows](#workflows). | Exécuteur local avec un workflow ou des sorties déclarées dans le modèle |

Les variables du groupe de variables sont également exportées vers `ansible-galaxy` lorsqu'il
installe les dépendances du dépôt.

## Exécuteurs à conteneurs <FeatureState feature="docker-executor" /> {#container-executors}

Les exécuteurs Docker et Kubernetes d'un runner démarrent l'app dans un conteneur, et le
conteneur ne voit ni le `PATH`, ni les `env_vars`, ni les `forwarded_env_vars` du runner. Le
conteneur reçoit :

| Variable | Valeur |
| --- | --- |
| `HOME` | Le point de montage du workspace du conteneur. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` et `1` : sortie en couleurs sans terminal. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, pour les tâches Ansible. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, pour les tâches Ansible qui installent une clé SSH. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Comme pour [toutes les tâches](#every-task) et les [workflows](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Comme pour les [modèles de build et de déploiement](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Comme pour les [apps shell](#task-details). |
| `SEMAPHORE_JWT` | Comme pour toutes les tâches. |
| `TF_HTTP_ADDRESS` | Comme pour [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Comme pour [Terraform](#terraform). |
| *Groupe de variables → Environnement*, *Groupe de variables → Secrets* | Comme pour toutes les tâches. |

`SEMAPHORE_OUTPUTS_FILE` n'est pas définie : ces exécuteurs ne produisent pas encore de sorties
de workflow.

## Pages associées {#related-pages}

- [Tâches](/user-guide/tasks#environment-variables) : les variables dont la plupart des scripts ont besoin, avec un exemple.
- [Modèles de build et de déploiement](/user-guide/task-templates/build-deploy) : les versions et `semaphore_vars`.
- [Workflows](/user-guide/workflows#environment-variables) : les sorties et les variables de workflow.
- [JWT](/user-guide/task-templates/jwt) : échanger `SEMAPHORE_JWT` contre des secrets.
- [Groupes de variables](/user-guide/environment) et [Variables de questionnaire](/user-guide/task-templates/survey-vars) : les variables que vous définissez vous-même.
- [Variables d'environnement](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc) : `env_vars` et `forwarded_env_vars`.
