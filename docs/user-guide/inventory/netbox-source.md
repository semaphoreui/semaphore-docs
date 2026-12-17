---
title: Import hosts from NetBox
description: Fill a managed inventory with devices and virtual machines from NetBox, with groups made from sites, roles, and other fields, by hand or on a schedule.
sidebar_custom_props:
  edition: enterprise
---

# Import hosts from NetBox <Enterprise />

Add NetBox as a source of a [managed inventory](/user-guide/inventory#managed-inventory). Semaphore reads the devices and virtual machines of NetBox and keeps the hosts and groups of the inventory in step with them. Sync, schedule, and imported hosts work as described in [Import hosts from Git](/user-guide/inventory/sources).

## Before you begin {#before-you-begin}

- A managed inventory.
- The address of NetBox, for example `https://netbox.example.com`.
- An API token that can read. A read-only token is enough.
- The token in the Key Store, as a key of type **String**.

## Add a source {#add-a-source}

1. Open the managed inventory and select the **Sources** tab.
2. Click **New source** and select **NetBox** in the menu.
3. Fill in **Name**, then:
   - **NetBox URL**: the address of NetBox.
   - **Token**: the key with the token.
   - **What to take**: **Devices and virtual machines**, **Devices only**, or **Virtual machines only**.
   - **Filter**: conditions that narrow the hosts, for example `status` = `active`. Use the parameters of the NetBox API.
   - **Group by**: the fields that make groups, for example `site` and `role`.
4. Click **Check connection** to see how many hosts and groups the source will bring. Nothing is saved.
5. Click **Sync**.

Under **Advanced** you can turn off **Verify the certificate**, choose the **Connection address** (primary or out-of-band), take the **Host name** from another field, add **Custom variables** from the fields of a record, and turn on **Group names without prefix** to get `router` instead of `role_router`. For a NetBox with a certificate of an internal certificate authority, paste the certificate of that authority into **CA certificate (PEM)**.

## What appears in the inventory {#what-appears}

- The host name is the name of the record. A record without a name gets `device_<id>`. A space, comma, bracket, or colon in the name becomes `_`.
- Records with the same name are all skipped. They are listed on the source card.
- A host gets `ansible_host` with its connection address, and variables such as `status`, `tags`, and `custom_fields`.
- With `site` in **Group by**, the variable `site: dc1` gives the group `site_dc1`. With **Plural names** the variable is `sites: [dc1]` and the group is `sites_dc1`.
- If locations with the same name exist in different sites, their hosts go into one group, and this group is not placed inside the site groups. The same applies to regions and site groups.

## Troubleshooting {#troubleshooting}

An error of a sync or of **Check connection** names the symptom. The inventory stays as it was.

| Error | What to check |
| --- | --- |
| `NetBox refused the token` | The token is wrong, expired, or disabled. |
| `the token cannot read <part>` | Give the token the right to read that part of NetBox, for example clusters. |
| `NetBox has no filter "<name>" for devices` | Check the spelling of the parameter in **Filter**. The same text with `for virtual machines` means the parameter exists only for devices. |
| `no host has the field "<path>"` | Check the field path in **Group by**, **Host name**, or **Custom variables**. |
| `NetBox answered with <n> of <total> devices` | NetBox did not give all records. Check the load and the logs of NetBox, then sync again. |
| `no hosts found` | Check **Filter** and the rights of the token. The hosts of the source stay in the inventory. |
| `the token of the source must be a string key` | Select a key of type **String** in **Token**. |
