---
title: Galaxy server
description: Keep Ansible collections in Semaphore, so that tasks install them when the public Galaxy server is down, and upload your own collections.
sidebar_custom_props:
  edition: pro
---

# Galaxy server <FeatureState feature="galaxy-server" />

Semaphore has a built-in Galaxy server for Ansible collections. It passes requests to the public
Galaxy server, keeps a copy of every collection it downloads, and serves the copy when the public
server is down. Administrators can also upload their own collections.

## How it works {#how-it-works}

When a template uses the Galaxy server, Semaphore looks for a collection in this order:

1. **Uploaded versions.** If an administrator uploaded the collection, only the uploaded versions are available.
2. **The upstream server**, `https://galaxy.ansible.com` by default. Semaphore keeps every version a task downloads.
3. **Cached versions**, when the upstream server does not answer.

An uploaded collection hides all public versions of the same name. Nobody can replace your internal collection by publishing a higher version under its name on the public server.

The archives are stored in the Semaphore database. All nodes of a high availability setup serve the same collections, and the database and its backups grow by the size of the archives.

## Turn the server on {#turn-on}

The Galaxy server is off by default. Turn it on in the configuration file and restart Semaphore:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

The environment variable is `SEMAPHORE_GALAXY_ENABLED`. In a high availability setup, set it on every node.

While the server is off, the **Galaxy server** page only shows how to turn it on, and tasks of templates that use it fail. Collections you uploaded earlier are kept.

## Use it in a template {#use-in-a-template}

1. Open an Ansible template and click the edit button.
2. Under **Ansible options**, select **Use the Semaphore Galaxy server** and save the template.

![Ansible template form with the Use the Semaphore Galaxy server option selected](/assets/galaxy-server-template.webp)

Tasks of this template now install the collections of `requirements.yml` from Semaphore. The option replaces the Galaxy servers of your `ansible.cfg`.

## Upload a collection {#upload}

1. Build the archive:

   ```bash
   ansible-galaxy collection build
   ```

2. Open the Admin menu in the lower-left corner and select **Galaxy server**.
3. Click **Upload collection** and choose the `.tar.gz` file. An archive can be up to 100 MB.

![Galaxy server page with uploaded and cached collections](/assets/galaxy-server-page.webp)

**Source** shows where a version came from: **Uploaded** by an administrator or **Cached** from the upstream server. To replace an uploaded version, delete it first.

Semaphore repeats the installation only when the requirements file or the choice of the server changes. After you upload a new version, change the version in `requirements.yml`.

## Delete a version {#delete}

Click the delete button at the end of the row and confirm. Tasks can no longer install this version from Semaphore, except a public one, which Semaphore downloads again when a task needs it. When no uploaded version of a collection is left, Semaphore looks for it on the upstream server.

## Change the upstream server {#upstream}

To take collections from another Galaxy server, for example one in your own network, set its address in the configuration file:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

The environment variable is `SEMAPHORE_GALAXY_UPSTREAM_URL`. The server must support the Galaxy v3 API and allow downloads without signing in.

## Limit the cache {#cache}

Cached versions take at most 5 GB in the database. When a new version does not fit, Semaphore removes the ones that were not used for the longest time. To change the limit, set it in bytes in the configuration file, for example 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

The environment variable is `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. The **Galaxy server** page shows how much of the limit is used.

Uploaded collections do not count and are never removed. A version used in the last two hours is not removed either. If there is no room, the task still gets the collection, but Semaphore does not keep a copy. Choose a limit that holds all the versions your tasks need while the public server is down.

## Limits {#limits}

- Only collections are served. Roles are still installed from their usual server.
- A requirement with its own `source` or a Git address is still installed from there.
- A task fails if **Collection install args** contain `--server`.
- The [Docker and Kubernetes executors](/admin-guide/executors) do not install `requirements.yml`.
- Update remote runners before you turn the option on: older ones ignore it.
- Runners connect to the address in `web_host`. Use HTTPS, because over HTTP the token of the task is sent without encryption. For a private certificate authority, set `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` does not apply to collections.
- Collection signatures are not served.

## What's next {#whats-next}

- [Galaxy requirements](/user-guide/apps/ansible#galaxy-requirements) — how Semaphore installs roles and collections.
- [Configuration options](/reference/configuration#tasks) — the upstream server option.
- [Audit events](/reference/audit-events#system-and-audit) — the events for uploaded and deleted collections.
