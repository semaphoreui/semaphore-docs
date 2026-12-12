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
4. Click **Check connection** to see how many hosts and groups the source will bring. Nothing is saved.
5. Click **Sync**.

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
- If the sync fails with "folder … had N computers and now has none", Semaphore did not see the computers that it saw before. Check the rights of the account on that folder, or remove the folder from the source. The inventory stays as it was. If the computers are really gone, delete the source: its hosts are removed with it.
- If the domain refuses the user name or password, scheduled syncs of the source stop, so that the account is not locked out. Fix the key, then click **Sync**. The schedule continues after that.

## Troubleshooting {#troubleshooting}

The error of a sync names the symptom. The full answer of the domain controller is in the server log.

| Error | What to do |
| --- | --- |
| `the account is not allowed to sign in` | The account is restricted: the Protected Users group, logon hours, or a list of allowed computers. Use an ordinary service account. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Fix the account in the domain. |
| `the certificate is not trusted` | Paste the root certificate of the domain certificate authority into **CA certificate (PEM)**. On a domain machine, `certutil -ca.cert root.cer` saves it and `certutil -encode root.cer root.pem` turns it into PEM. |
| `the certificate is issued for …`, `the certificate has no IP address` | Put the full name of the domain controller in **Domain controllers**, not the domain name or an IP address. |
| `the certificate has expired or is not valid yet` | Check the certificate of the domain controller and the clock of the Semaphore server. |
| `the domain controller does not accept TLS` | The domain controller has no certificate. Install one: the source works only over TLS. |
| `folder …: not found` | Check the path of the folder. |
| `no computers found` | Check the folders, the filter, and the rights of the account. If the computers are really gone, delete the source: its hosts are removed with it. |
| `folders … and … give one group …` | Two folders give the same group name, for example `Web Servers` and `Web_Servers`. Rename one of them in the domain, or list in the source only the folders that do not clash. |
