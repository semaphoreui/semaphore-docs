---
title: Ansible
description: Creating an Ansible Playbook template, working directory, task build and deploy types, Galaxy options, and forks.
---

# Ansible

Using Semaphore UI you can run Ansible playbooks. To do this, you need to create an **Ansible Playbook** Template.

1. Go to **Task Templates** section, click on **New Template** and then **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Set up the template.

The template allows you to specify the following parameters:

* Repository
* Path to playbook file
* Working directory (optional)
* Inventory
* Variable Groups
* Vaults
* Extra CLI arguments (tags, skip-tags, limit, verbosity)
* Environment variables

![](/assets/ansible_2.png)

## Working directory {#working-directory}

Use **Working directory** to run Ansible commands from a subdirectory of the template repository. Enter a path relative to the repository root. For example, if `ansible.cfg` is stored in `<repository>/automation`, enter `automation`. Absolute paths and paths outside the repository are rejected. If omitted, Semaphore uses the repository root.

The working directory affects Ansible behavior that depends on the process's current directory. Ansible's [configuration file search order][ansible-config-search] includes `ansible.cfg` in the current directory. The working directory also affects resolution of relative paths in extra CLI arguments; examples include [`--extra-vars @vars.yml`][ansible-extra-vars-file] and [`--private-key key.pem`][ansible-private-key]. Playbook and file-inventory paths remain relative to their repository roots.

Changing the working directory does not by itself add that directory's `roles/` or `collections/` subdirectory to Ansible's search paths. [Playbook-relative role discovery][ansible-role-search] and [collections adjacent to a playbook][ansible-playbook-collections] remain based on the playbook location. The working directory can still affect their discovery indirectly when the selected `ansible.cfg` configures `roles_path` or `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Template types {#template-types}

An ansible-playbook template can be one of the following types:

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

Just runs specified playbooks with specified parameters.

If you intend to launch the template with an API call with the *limit* feature, make sure to activate the option *Ansible prompts: Limit*. Otherwise the limit set in the API call will be ignored. For the API triggered task, this will not cause any interactive prompt, the task will run unattended.

### Build {#build}

This type of template should be used to create [artifacts](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). The start version of the artifact can be specified in a template parameter. Each run increments the artifact version.

![](/assets/template_new_build_ipad1.png)

Semaphore doesn't support artifacts out-of-box, it only provides task versioning. You should implement the artifact creation yourself. Read the article [CI/CD](../../admin-guide/cicd) to know how to do this.

### Deploy {#deploy}

This type of template should be used to deploy artifacts to the destination servers. Each `deploy` template is associated with a `build` template.


This allows you to deploy a specific version of the artifact to the servers.

## Template options {#template-options}

### Schedule {#schedule}

You can set up task scheduling by specifying a cron schedule in the template settings. Cron expression format you can find in [documentation](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Run a task when a new commit is added to the repository {#run-a-task-when-a-new-commit-is-added-to-the-repository}

You can use cron to periodically check for new commits in the repository and trigger a task upon their arrival.

For example you have source code of the app in the git repository. You can add it to **Repositories** and trigger the Build task for new commits.


### Tags, skip-tags and limit {#tags-skip-tags-and-limit}

Templates support Ansible CLI options:

- `--tags`
- `--skip-tags`
- `--limit`

These can be set in the template and overridden when creating a task. Ensure corresponding prompts are enabled if you plan to pass these values via API.

### Galaxy requirements {#galaxy-requirements}

Before running a playbook, Semaphore installs roles and collections from `requirements.yml` files found in the playbook directory, the repository root, and their `roles/` and `collections/` subdirectories, using `ansible-galaxy install --force`.

To avoid reinstalling on every run, Semaphore stores a checksum of each requirements file and only runs the install again when the file changes. Two template options in the collapsible **Galaxy install options** section (below **Ansible prompts**) control this behavior:

- **Skip Galaxy install** — do not run `ansible-galaxy` at all. Use it when requirements are pre-installed in the runner image.
- **Force Galaxy install** — always run `ansible-galaxy install --force`, ignoring the stored checksum. Use it when a requirements file points to a moving target (for example a branch instead of a tag) and you want the latest version on every run.

**Skip Galaxy install** can be exposed in the task run form by enabling the checkbox of the same name under **Prompts** at the bottom of the section. When a prompt is enabled, the value chosen at run time overrides the template default.

To install collections from the Galaxy server built into Semaphore, select **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. For more information, see [Galaxy server](/admin-guide/galaxy-server).

#### Extra Galaxy arguments {#galaxy-extra-args}

**Role install args** and **Collection install args** (in the collapsible **Galaxy install options** section below **Ansible prompts**; collapsed by default; the counter next to it shows how many Galaxy settings are customized) append flags to `ansible-galaxy role install` and `ansible-galaxy collection install` respectively. They are configured separately because the two subcommands accept different flags: `--pre`, for example, is valid only for collections.

Each entry is one argv token; a value can be given either inline (`--timeout=60`) or as the next entry (`--timeout`, `60`). Only the following flags are accepted:

| Scope | Flags |
|-------|-------|
| Both | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Roles only | `-g`/`--keep-scm-meta` |
| Collections only | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Anything else is rejected when the template is saved. In particular `--token`/`--api-key` are not allowed because command-line arguments are visible in the process list — configure Galaxy credentials through environment variables (for example `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) in a variable group instead. The requirements file (`-r`) is set by Semaphore, and install paths (`-p`, `--roles-path`, `--collections-path`) are deliberately not accepted so a template cannot write outside the repository — set `roles_path`/`collections_path` in `ansible.cfg` or via `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH` instead.

### Parallelism (`--forks` / `-f`) {#parallelism---forks---f}

Control how many hosts Ansible connects to in parallel by passing `--forks` or
`-f` in the template's **Extra CLI arguments**. Arguments must be valid JSON —
use an array of separate tokens:

```json
["--forks", "10"]
```

Short form is also supported:

```json
["-f", "10"]
```

When **Allow override arguments in task** is enabled on the template, a task can
supply its own forks value at run time. Ansible receives both the template and
task arguments; the last `--forks` / `-f` on the command line wins.

If arguments are not valid JSON, the task fails with a descriptive validation
error before execution starts.

### Authentication {#authentication}

Authentication for hosts in the playbook is done using the user references from the Key Store on the inventory. The user for SSH is determined by the optional user on the Key Store element.

### Multiple vault passwords {#multiple-vault-passwords}

You can attach multiple Vault passwords from the Key Store to a template. During execution, Ansible will attempt to decrypt using the provided passwords.

### Verbosity level {#verbosity-level}

You can adjust Ansible verbosity for a task (for example `-v`, `-vvv`) from the template/task form to aid troubleshooting.

## SSH host key checking {#ssh-host-key-checking}

By default Semaphore runs Ansible with SSH host key checking turned off: a task connects to whatever machine answers at the address in the inventory, with any host key. New hosts work without preparation, but a task is not protected from a machine that impersonates one of your hosts. To make Ansible refuse a host whose key is unknown or has changed, turn the checking on and give Semaphore a `known_hosts` file with the keys of your hosts.

This section applies to tasks that run on the server or on a runner with the local executor. The [Docker and Kubernetes executors](/admin-guide/executors#limitations) do not check host keys. The host keys of git servers are a separate setting: see `ssh.strict_host_key_checking` and `ssh.known_hosts_file` in the [configuration reference](/reference/configuration#git).

### Turn the checking on {#turn-host-key-checking-on}

Set two environment variables for the Ansible process:

| Variable | Value | Why |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore sets it to `False`, and Ansible then tells ssh to accept any key. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | The official Docker images turn the checking off in the system ssh configuration as well. This option overrides it. |

Both are required: with only one of them the task still connects to a host with an unknown key.

Set them in one of two places:

- **For every project**: in `env_vars` of the configuration file of the server and of every runner.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  The same as an environment variable of the server or runner:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **For one template**: in the **Environment** of the template's [Variable Group](/user-guide/environment).

:::warning
A Variable Group overrides `env_vars` (see [how the environment is built](/reference/task-environment#how-the-environment-is-built)). Anyone who can edit a Variable Group of a project can turn the checking off again for the templates that use it.
:::

### Set up known_hosts {#set-up-known-hosts}

ssh looks for the key of a host in the system-wide file `/etc/ssh/ssh_known_hosts`. The file must be present on the Semaphore server and on every runner that runs Ansible tasks: in a high availability setup, on every node.

1. Collect the keys of the hosts:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Use the address Ansible connects to: the value of `ansible_host`, or the name of the host in the inventory when `ansible_host` is not set. A host listed by IP address in the inventory needs an entry for the IP address. For a host with a non-standard SSH port add `-p <port>`; the entry is then written as `[host]:port`.

2. Check the keys. `ssh-keyscan` takes whatever key the network returns, so compare the fingerprints of the collected keys:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   with the fingerprint printed on each host itself, over a channel you trust (for example its console):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Install the file.

   - **Package or binary installation**: copy it to `/etc/ssh/ssh_known_hosts`, owned by `root` with mode `644`. The user Semaphore runs as can read it but cannot change it, so a task cannot add a key of its own.
   - **Docker**: mount it read-only into the container.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Run a task and check the result:

   | Host key | Result |
   | --- | --- |
   | In the file and matches | The task runs as before. |
   | Not in the file | The host is `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | Differs from the file | The host is `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Keep known_hosts up to date {#keep-known-hosts-up-to-date}

- **New host**: collect and check its key as above and append the line to the file.
- **Reinstalled host or rotated key**: remove the old entry with `ssh-keygen -R web1.example.com -f known_hosts`, then add the new key.
- **Many or short-lived hosts**: sign the host keys with an SSH certificate authority and trust the authority in one line instead of listing every host: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Update the file on the server and on every runner.

### Another file or trust on first use {#another-known-hosts-file}

To keep the keys in another file, add its path to the ssh options:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

To let ssh record the key of a host at the first connection and reject it only when it changes later, use `accept-new` with a file that the Semaphore user can write to and that survives a restart (in Docker, a file on a volume):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

The first connection to a host is not verified in this mode, and the server and each runner keep their own file.

:::note
In a project that uses [host config](/user-guide/host-config), Semaphore passes its own `--ssh-common-args` to Ansible, and they replace `ANSIBLE_SSH_COMMON_ARGS`. The setup with `/etc/ssh/ssh_known_hosts` keeps working: ssh then falls back to its default, which also refuses a host with an unknown key. For another file or `accept-new`, set the same options in `ANSIBLE_SSH_EXTRA_ARGS` too.
:::
