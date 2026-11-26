---
title: Importer des hôtes depuis Git
description: Remplissez un inventaire géré avec les hôtes, groupes et variables d’un fichier d’inventaire Ansible d’un dépôt Git et gardez-le synchronisé avec ce fichier.
---

# Importer des hôtes depuis Git

Si vos hôtes sont déjà décrits dans un fichier d’inventaire Ansible, ajoutez ce fichier comme source d’un [inventaire géré](/user-guide/inventory#managed-inventory). Semaphore lit le fichier et maintient les hôtes, groupes et variables de l’inventaire synchronisés avec lui, sans copie manuelle.

## Avant de commencer {#before-you-begin}

- Un inventaire géré et un dépôt du projet qui contient le fichier d’inventaire. La branche et la clé d’accès du dépôt sont utilisées.
- Ansible installé sur le serveur Semaphore. L’image Docker officielle l’inclut.
- Accès du serveur au dépôt.

## Ajouter une source {#add-a-source}

1. Ouvrez l’inventaire géré et sélectionnez l’onglet **Sources**.
2. Cliquez sur **New source**.
3. Renseignez **Name**, **Repository** et **Path**. Le chemin est le fichier d’inventaire dans le dépôt, par exemple `inventory/prod.yml`, ou un répertoire de fichiers d’inventaire.
4. Cliquez sur **Sync**.

La carte de la source affiche **Syncing…**, puis **Success** ou **Failed**. Après une synchronisation réussie, elle indique combien d’hôtes et de groupes ont été ajoutés, modifiés et supprimés. Après un échec, elle affiche l’erreur et l’inventaire reste tel qu’il était.

## Ce que fait Sync {#what-sync-does}

- Il met les hôtes, groupes, membres de groupes et variables dans l’état du fichier et supprime ce qui n’y figure plus. Relancez-le après avoir modifié le fichier.
- Il ne touche jamais aux hôtes et groupes manuels ni à ceux des autres sources. Si le fichier contient un nom qu’un hôte ou un groupe manuel porte déjà, la source le reprend et ses variables viennent du fichier. Un nom qui appartient à une autre source est ignoré.
- Les variables du groupe `all` apparaissent dans l’onglet **Variables**, dans un bloc en lecture seule portant le nom de la source. Si seules ces variables ont changé, la carte affiche **variables changed**.

## Hôtes et groupes importés {#imported}

Sous le nom d’un hôte ou d’un groupe importé, vous voyez le nom de sa source. Les éléments manuels n’ont pas de légende, et vous pouvez filtrer les listes par **Source**.

Vous ne pouvez pas renommer ni supprimer un hôte ou un groupe importé, ni modifier ses variables. Modifiez le fichier et cliquez sur **Sync**. Vous pouvez en revanche activer ou désactiver un hôte importé, modifier sa description et l’ajouter à des groupes manuels.

Si une synchronisation reprend un hôte manuel pendant que vous le modifiez, l’enregistrement est refusé avec « owner changed, reload and retry ». Rechargez la page.

## Limites {#limits}

- Seuls les fichiers YAML et INI statiques sont lus. Les scripts d’inventaire et les fichiers de configuration de plugins ne sont pas exécutés.
- Si un répertoire contient un fichier qui ne peut pas être lu comme inventaire, la synchronisation échoue et rien n’est modifié.
- Lorsque le chemin est un répertoire, Ansible ignore les fichiers ayant certaines extensions, dont `.ini`. Faites pointer le chemin vers le fichier `.ini` lui-même ou utilisez des fichiers `.yml` dans le répertoire.
- Un fichier entièrement chiffré avec Ansible Vault fait échouer la synchronisation. Une valeur chiffrée en ligne avec `!vault` fonctionne.
- Les noms que Semaphore n’accepte pas, comme un nom d’hôte avec deux-points, sont ignorés. La carte indique combien et lesquels.
- Un dépôt qui contient un lien symbolique pointant hors de lui ne peut pas être une source.
- La suppression d’une source supprime ses hôtes et ses groupes. Les hôtes manuels restent.
