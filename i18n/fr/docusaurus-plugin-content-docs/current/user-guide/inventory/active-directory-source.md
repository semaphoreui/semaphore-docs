---
title: Importer des hôtes depuis Active Directory
description: Remplissez un inventaire géré avec des hôtes et des groupes issus des comptes d'ordinateur d'un domaine Active Directory, à la main ou selon un planning.
sidebar_custom_props:
  edition: enterprise
---

# Importer des hôtes depuis Active Directory <Enterprise />

Ajoutez Active Directory comme source d'un [inventaire géré](/user-guide/inventory#managed-inventory). Semaphore lit les comptes d'ordinateur du domaine et garde les hôtes et les groupes de l'inventaire à jour avec eux. La synchronisation, le planning et les hôtes importés fonctionnent comme décrit dans [Importer des hôtes depuis Git](/user-guide/inventory/sources).

## Avant de commencer {#before-you-begin}

- Un inventaire géré.
- Des contrôleurs de domaine avec un certificat TLS. Semaphore se connecte en LDAPS ou en StartTLS.
- Un compte de service ordinaire qui peut lire les comptes d'ordinateur. Les comptes du groupe Protected Users et les comptes gMSA ne fonctionnent pas.
- Le mot de passe du compte dans le Key Store, comme clé de type **Login with password**. Écrivez le nom d'utilisateur sous la forme `svc@corp.example.com` ou `CORP\svc`.

## Ajouter une source {#add-a-source}

1. Ouvrez l'inventaire géré et sélectionnez l'onglet **Sources**.
2. Cliquez sur **New source** et sélectionnez **Active Directory** dans le menu.
3. Renseignez **Name**, puis :
   - **Contrôleurs de domaine** : un ou plusieurs noms, par exemple `dc01.corp.example.com`. Ajoutez un port si besoin : `dc01.corp.example.com:636`.
   - **Compte** : la clé qui contient le compte de service.
   - **Dossiers** : les dossiers à lire, par exemple `OU=Servers,DC=corp,DC=example,DC=com`. Vide signifie tout le domaine.
   - **Connexion aux serveurs Windows** : WinRM (5985), SSH ou **Ne pas définir**.
4. Cliquez sur **Sync**.

Sous **Avancé** :

- **Chiffrement** : LDAPS (636) ou StartTLS (389).
- **Certificat d'AC (PEM)** : le certificat qui a signé le certificat du contrôleur. Vide signifie les certificats du système.
- **Inclure les ordinateurs désactivés** : désactivé par défaut.
- **Filtre** : un filtre LDAP. La valeur par défaut est `(objectCategory=computer)`.
- **Attribut du nom d'hôte** : la valeur par défaut est `dNSHostName`.
- **Attributs supplémentaires** : d'autres champs à copier dans les variables de l'hôte.

## Ce qui apparaît dans l'inventaire {#what-appears}

- Le nom de l'hôte est le nom DNS de l'ordinateur, en minuscules.
- Chaque chemin de dossiers donne un groupe. Son nom est formé des dossiers joints par `_`, en minuscules, par exemple `servers_web`. Un hôte est dans le groupe de son propre dossier. Les groupes des dossiers internes sont dans les groupes des dossiers externes.
- Chaque hôte a les variables `ad_distinguished_name`, `ad_operating_system` et `ad_operating_system_version`. Chaque attribut supplémentaire est ajouté sous la forme `ad_<nom>`.
- Les hôtes Windows reçoivent des variables de connexion, selon votre choix :
  - WinRM : `ansible_connection: winrm`, `ansible_port: 5985` et `ansible_winrm_transport: ntlm`.
  - SSH : `ansible_connection: ssh` et `ansible_shell_type: cmd`.
  - **Ne pas définir** : aucune variable de connexion.
- La source ne définit pas le compte de connexion aux serveurs. Ansible prend le nom d'utilisateur et le mot de passe dans **User Credentials** de l'inventaire. Pour WinRM, sélectionnez-y une clé de type **Login with password**.

## Remarques {#notes}

- Les contrôleurs de domaine sont essayés dans l'ordre de la liste. Si l'un ne répond pas, le suivant est utilisé.
- Si la synchronisation échoue avec « folder … had N computers and now has none », Semaphore n'a pas vu des ordinateurs qu'il voyait avant. Vérifiez les droits du compte sur ce dossier, ou retirez le dossier de la source. L'inventaire reste comme il était.
- Si le domaine refuse le nom d'utilisateur ou le mot de passe, les synchronisations planifiées de la source s'arrêtent, pour que le compte ne soit pas verrouillé. Corrigez la clé, puis cliquez sur **Sync**. La planification reprend ensuite.
