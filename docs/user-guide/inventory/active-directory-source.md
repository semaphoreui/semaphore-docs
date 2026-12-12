---
title: Import hosts from Active Directory
description: Fill a managed inventory with hosts and groups from the computer accounts of an Active Directory domain, by hand or on a schedule.
sidebar_custom_props:
  edition: enterprise
---

# Import hosts from Active Directory <Enterprise />

Add Active Directory as a source of a [managed inventory](/user-guide/inventory#managed-inventory). Semaphore reads the computer accounts of the domain and keeps the hosts and groups of the inventory in step with them. Sync, schedule, and imported hosts work as described in [Import hosts from Git](/user-guide/inventory/sources).

## Before you begin {#before-you-begin}

- A managed inventory.
- Domain controllers with a TLS certificate. Semaphore connects over LDAPS or StartTLS.
- An ordinary service account that can read the computer accounts. Accounts in the Protected Users group and gMSA accounts do not work.
- The password of the account in the Key Store, as a key of type **Login with password**. Write the user name as `svc@corp.example.com` or `CORP\svc`.

## Add a source {#add-a-source}

1. Open the managed inventory and select the **Sources** tab.
2. Click **New source** and select **Active Directory** in the menu.
3. Fill in **Name**, then:
   - **Domain controllers**: one or more names, for example `dc01.corp.example.com`. Add a port as `dc01.corp.example.com:636` if needed.
   - **Account**: the key with the service account.
   - **Folders**: the folders to read, for example `OU=Servers,DC=corp,DC=example,DC=com`. Empty means the whole domain.
   - **Connection to Windows servers**: WinRM (5985), SSH, or **Do not set**.
4. Click **Sync**.

Under **Advanced**:

- **Encryption**: LDAPS (636) or StartTLS (389).
- **CA certificate (PEM)**: the certificate that signed the controller certificate. Empty means the system certificates.
- **Include disabled computers**: off by default.
- **Filter**: an LDAP filter. The default is `(objectCategory=computer)`.
- **Host name attribute**: the default is `dNSHostName`.
- **Extra attributes**: more fields to copy into host variables.

## What appears in the inventory {#what-appears}

- The host name is the DNS name of the computer, in lower case.
- Each folder path gives a group. Its name is the folders joined by `_`, in lower case, for example `servers_web`. A host is in the group of its own folder. Groups of inner folders are inside the groups of outer folders.
- Each host has the variables `ad_distinguished_name`, `ad_operating_system`, and `ad_operating_system_version`. Each extra attribute is added as `ad_<name>`.
- Windows hosts get connection variables, by your choice:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985`, and `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` and `ansible_shell_type: cmd`.
  - **Do not set**: no connection variables.
- The source does not set the account for signing in to the servers. Ansible takes the user name and password from **User Credentials** of the inventory. For WinRM, select a key of type **Login with password** there.

## Notes {#notes}

- Domain controllers are tried in the order of the list. The next one is used when the previous one does not answer.
- If the sync fails with "folder … had N computers and now has none", Semaphore did not see the computers that it saw before. Check the rights of the account on that folder, or remove the folder from the source. The inventory stays as it was.
- If the domain refuses the user name or password, scheduled syncs of the source stop, so that the account is not locked out. Fix the key, then click **Sync**. The schedule continues after that.
