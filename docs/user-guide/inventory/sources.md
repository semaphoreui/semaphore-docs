---
title: Import hosts from Git
description: Fill a managed inventory with hosts, groups, and variables from an Ansible inventory file in a Git repository, and keep it in step with the file.
---

# Import hosts from Git

If your hosts are already described in an Ansible inventory file, add that file as a source of a [managed inventory](/user-guide/inventory#managed-inventory). Semaphore reads the file and keeps the hosts, groups, and variables of the inventory in step with it, so you do not copy them by hand.

To read the hosts from Active Directory instead, see [Import hosts from Active Directory](/user-guide/inventory/active-directory-source). To read them from NetBox, see [Import hosts from NetBox](/user-guide/inventory/netbox-source).

## Before you begin {#before-you-begin}

- A managed inventory, and a repository of the project that holds the inventory file. The branch and the access key of the repository are used.
- Ansible installed on the Semaphore server. The official Docker image has it.
- Access from the server to the repository.

## Add a source {#add-a-source}

1. Open the managed inventory and select the **Sources** tab.
2. Click **New source**.
3. Fill in **Name**, **Repository**, and **Path**. The path is the inventory file in the repository, for example `inventory/prod.yml`, or a directory of inventory files.
4. Click **Sync**.

The card of the source shows **Syncing…**, then **Success** or **Failed**. After a successful sync it shows how many hosts and groups were added, changed, and removed. After a failed sync it shows the error, and the inventory stays as it was.

## What Sync does {#what-sync-does}

- It brings the hosts, groups, group members, and variables to the state of the file, and removes what is no longer in the file. Run it again after you change the file.
- It never touches manual hosts and groups, or those of other sources. If the file has a name that a manual host or group already has, the source takes it over and its variables come from the file. A name that another source owns is skipped.
- Variables of the `all` group are shown on the **Variables** tab, in a read-only block with the name of the source. If only these variables changed, the card shows **variables changed**.

## Sync on a schedule {#schedule}

To keep the inventory in step without pressing **Sync**, edit the source, turn on **Sync on a schedule**, and set **Interval** in minutes.

- The next sync starts within a minute after the interval has passed since the previous sync ended. A manual sync restarts the interval.
- A failed sync changes nothing and is tried again after the interval.
- A scheduled sync that changed the inventory is written to the audit log with the system as the actor.
- To pause the schedule, turn the checkbox off. The interval is kept.

## Sync before a task {#sync-before-a-task}

To make sure a task runs on fresh hosts, start it from a [workflow](/user-guide/workflows#sync-inventory-nodes) with a **Sync inventory** node before the task. The task starts only after every source of the inventory has synced, and does not start if a source fails.

## Imported hosts and groups {#imported}

Under the name of an imported host or group you see the name of its source. Manual ones have no caption, and you can filter the lists by **Source**.

You cannot rename or delete an imported host or group, or change its variables. Change the file and click **Sync**. You can still switch an imported host on or off, edit its description, and add it to manual groups.

If a sync takes over a manual host while you are editing it, saving is refused with "owner changed, reload and retry". Reload the page.

## Limits {#limits}

- Only static YAML and INI files are read. Inventory scripts and plugin configuration files are not run.
- If a directory has a file that cannot be read as an inventory, the sync fails and nothing changes.
- A file fully encrypted with Ansible Vault fails the sync. A value encrypted inline with `!vault` works.
- Names that Semaphore does not accept, such as a host name with a colon, are skipped. The card shows how many and which.
- A repository that contains a symbolic link pointing outside of it cannot be a source.
- When you delete a source, its hosts and groups are deleted with it. Manual hosts stay.
