---
title: Importer des hôtes depuis NetBox
description: Remplissez un inventaire géré avec les équipements et les machines virtuelles de NetBox, avec des groupes issus des sites, des rôles et d'autres champs, à la main ou selon un calendrier.
sidebar_custom_props:
  edition: enterprise
---

# Importer des hôtes depuis NetBox <Enterprise />

Ajoutez NetBox comme source d'un [inventaire géré](/user-guide/inventory#managed-inventory). Semaphore lit les équipements et les machines virtuelles de NetBox et maintient les hôtes et les groupes de l'inventaire en phase avec eux. La synchronisation, le calendrier et les hôtes importés fonctionnent comme décrit dans [Importer des hôtes depuis Git](/user-guide/inventory/sources).

## Avant de commencer {#before-you-begin}

- Un inventaire géré.
- L'adresse de NetBox, par exemple `https://netbox.example.com`.
- Un jeton d'API qui peut lire. Un jeton en lecture seule suffit.
- Le jeton dans le Key Store, sous forme de clé de type **Chaîne**.

## Ajouter une source {#add-a-source}

1. Ouvrez l'inventaire géré et sélectionnez l'onglet **Sources**.
2. Cliquez sur **New source** et sélectionnez **NetBox** dans le menu.
3. Remplissez **Name**, puis :
   - **Adresse de NetBox**: l'adresse de NetBox.
   - **Jeton**: la clé qui contient le jeton.
   - **Ce qu'il faut prendre**: **Équipements et machines virtuelles**, **Équipements uniquement**, ou **Machines virtuelles uniquement**.
   - **Filtre**: conditions qui restreignent les hôtes, par exemple `status` = `active`. Utilisez les paramètres de l'API de NetBox.
   - **Grouper par**: les champs qui forment les groupes, par exemple `site` et `role`.
4. Cliquez sur **Check connection** pour voir combien d'hôtes et de groupes la source apportera. Rien n'est enregistré.
5. Cliquez sur **Sync**.

Sous **Avancé**, vous pouvez désactiver **Vérifier le certificat**, choisir l'**Adresse de connexion** (principale ou hors bande), prendre le **Nom d'hôte** dans un autre champ ajouter des **Variables personnalisées** à partir des champs d'un enregistrement et activer **Noms de groupes sans préfixe** pour obtenir `router` au lieu de `role_router`. Pour un NetBox dont le certificat vient d'une autorité de certification interne, collez le certificat de cette autorité dans **Certificat d'AC (PEM)**.

## Ce qui apparaît dans l'inventaire {#what-appears}

- Le nom de l'hôte est le nom de l'enregistrement. Un enregistrement sans nom reçoit `device_<id>`. Un espace, une virgule, une parenthèse ou un deux-points dans le nom devient `_`.
- Les enregistrements qui ont le même nom sont tous ignorés. Ils sont listés sur la fiche de la source.
- Un hôte reçoit `ansible_host` avec son adresse de connexion, et des variables comme `status`, `tags` et `custom_fields`.
- Avec `site` dans **Grouper par**, la variable `site: dc1` donne le groupe `site_dc1`. Avec **Noms au pluriel**, la variable est `sites: [dc1]` et le groupe est `sites_dc1`.
- Si des emplacements du même nom existent dans des sites différents, leurs hôtes vont dans un seul groupe, et ce groupe n'est pas placé dans les groupes de sites. Il en va de même pour les régions et les groupes de sites.

## Dépannage {#troubleshooting}

Une erreur de synchronisation ou de **Check connection** nomme le symptôme. L'inventaire reste tel qu'il était.

| Erreur | À vérifier |
| --- | --- |
| `NetBox refused the token` | Le jeton est incorrect, expiré ou désactivé. |
| `the token cannot read <part>` | Donnez au jeton le droit de lire cette partie de NetBox, par exemple les clusters. |
| `NetBox has no filter "<name>" for devices` | Vérifiez l'orthographe du paramètre dans **Filtre**. Le même texte avec `for virtual machines` signifie que le paramètre n'existe que pour les équipements. |
| `no host has the field "<path>"` | Vérifiez le chemin du champ dans **Grouper par**, **Nom d'hôte** ou **Variables personnalisées**. |
| `NetBox answered with <n> of <total> devices` | NetBox n'a pas rendu tous les enregistrements. Vérifiez la charge et les journaux de NetBox, puis relancez la synchronisation. |
| `no hosts found` | Vérifiez **Filtre** et les droits du jeton. Les hôtes de la source restent dans l'inventaire. |
| `the token of the source must be a string key` | Sélectionnez dans **Jeton** une clé de type **Chaîne**. |
