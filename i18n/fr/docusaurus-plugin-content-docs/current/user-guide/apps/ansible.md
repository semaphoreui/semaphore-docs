
# Ansible

Avec Semaphore UI, vous pouvez exécuter des playbooks Ansible. Pour cela, vous devez créer un modèle **Ansible Playbook**.

1. Rendez-vous dans la section **Modèles de tâches**, cliquez sur **Nouveau modèle**, puis sur **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Configurez le modèle.

Le modèle vous permet de spécifier les paramètres suivants :

* Dépôt
* Chemin du fichier de playbook
* Répertoire de travail (facultatif)
* Inventaire
* Groupes de variables
* Coffres (Vaults)
* Arguments CLI supplémentaires (tags, skip-tags, limit, verbosité)
* Variables d'environnement

![](/assets/ansible_2.png)

## Répertoire de travail {#working-directory}

Utilisez le **Répertoire de travail** pour exécuter les commandes Ansible depuis un sous-répertoire du dépôt du modèle. Saisissez un chemin relatif à la racine du dépôt. Par exemple, si `ansible.cfg` est stocké dans `<repository>/automation`, saisissez `automation`. Les chemins absolus et les chemins situés en dehors du dépôt sont rejetés. S'il est omis, Semaphore utilise la racine du dépôt.

Le répertoire de travail influe sur les comportements d'Ansible qui dépendent du répertoire courant du processus. L'[ordre de recherche du fichier de configuration][ansible-config-search] d'Ansible inclut le fichier `ansible.cfg` du répertoire courant. Le répertoire de travail influe également sur la résolution des chemins relatifs dans les arguments CLI supplémentaires ; par exemple [`--extra-vars @vars.yml`][ansible-extra-vars-file] et [`--private-key key.pem`][ansible-private-key]. Les chemins du playbook et des inventaires de type fichier restent relatifs à la racine de leurs dépôts.

Changer le répertoire de travail n'ajoute pas en soi les sous-répertoires `roles/` ou `collections/` de ce répertoire aux chemins de recherche d'Ansible. La [découverte des rôles relative au playbook][ansible-role-search] et les [collections adjacentes à un playbook][ansible-playbook-collections] continuent de se baser sur l'emplacement du playbook. Le répertoire de travail peut néanmoins influer indirectement sur leur découverte lorsque le fichier `ansible.cfg` sélectionné configure `roles_path` ou `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Types de modèle {#template-types}

Un modèle ansible-playbook peut être de l'un des types suivants :

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

Exécute simplement les playbooks indiqués avec les paramètres indiqués.

Si vous avez l'intention de lancer le modèle par un appel à l'API en utilisant la fonctionnalité *limit*, veillez à activer l'option *Ansible prompts: Limit*. Sinon, la limite définie dans l'appel à l'API sera ignorée. Pour une tâche déclenchée par l'API, cela ne provoquera aucune invite interactive : la tâche s'exécutera sans surveillance.

### Build {#build}

Ce type de modèle doit être utilisé pour créer des [artefacts](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). La version initiale de l'artefact peut être indiquée dans un paramètre du modèle. Chaque exécution incrémente la version de l'artefact.

![](/assets/template_new_build_ipad1.png)

Semaphore ne prend pas en charge les artefacts nativement ; il fournit uniquement le versionnement des tâches. C'est à vous d'implémenter la création des artefacts. Lisez l'article [CI/CD](../../admin-guide/cicd) pour savoir comment procéder.

### Deploy {#deploy}

Ce type de modèle doit être utilisé pour déployer des artefacts sur les serveurs de destination. Chaque modèle `deploy` est associé à un modèle `build`.


Cela vous permet de déployer une version précise de l'artefact sur les serveurs.

## Options du modèle {#template-options}

### Planification {#schedule}

Vous pouvez mettre en place la planification des tâches en spécifiant une planification cron dans les paramètres du modèle. Vous trouverez le format des expressions cron dans la [documentation](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Exécuter une tâche lorsqu'un nouveau commit est ajouté au dépôt {#run-a-task-when-a-new-commit-is-added-to-the-repository}

Vous pouvez utiliser cron pour vérifier périodiquement la présence de nouveaux commits dans le dépôt et déclencher une tâche à leur arrivée.

Par exemple, vous avez le code source de l'application dans le dépôt git. Vous pouvez l'ajouter dans **Dépôts** et déclencher la tâche Build pour les nouveaux commits.


### Tags, skip-tags et limit {#tags-skip-tags-and-limit}

Les modèles prennent en charge les options de la CLI Ansible :

- `--tags`
- `--skip-tags`
- `--limit`

Elles peuvent être définies dans le modèle et remplacées lors de la création d'une tâche. Assurez-vous que les invites correspondantes sont activées si vous prévoyez de transmettre ces valeurs via l'API.

### Prérequis Galaxy {#galaxy-requirements}

Avant d'exécuter un playbook, Semaphore installe les rôles et les collections déclarés dans les fichiers `requirements.yml` trouvés dans le répertoire du playbook, à la racine du dépôt et dans leurs sous-répertoires `roles/` et `collections/`, à l'aide de `ansible-galaxy install --force`.

Pour éviter une réinstallation à chaque exécution, Semaphore stocke une somme de contrôle de chaque fichier de prérequis et ne relance l'installation que lorsque le fichier change. Deux options du modèle, dans la section repliable **Galaxy install options** (sous **Ansible prompts**), contrôlent ce comportement :

- **Skip Galaxy install** — ne pas exécuter `ansible-galaxy` du tout. À utiliser lorsque les prérequis sont préinstallés dans l'image du runner.
- **Force Galaxy install** — toujours exécuter `ansible-galaxy install --force`, en ignorant la somme de contrôle stockée. À utiliser lorsqu'un fichier de prérequis pointe vers une cible mouvante (par exemple une branche plutôt qu'un tag) et que vous souhaitez obtenir la dernière version à chaque exécution.

**Skip Galaxy install** peut être exposée dans le formulaire d'exécution de la tâche en activant la case à cocher du même nom sous **Prompts**, en bas de la section. Lorsqu'une invite est activée, la valeur choisie à l'exécution prévaut sur la valeur par défaut du modèle.

Pour installer les collections depuis le serveur Galaxy intégré à Semaphore, cochez **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Pour plus d'informations, voir [Serveur Galaxy](/admin-guide/galaxy-server).

#### Arguments Galaxy supplémentaires {#galaxy-extra-args}

**Role install args** et **Collection install args** (dans la section repliable **Galaxy install options** sous **Ansible prompts** ; repliée par défaut ; le compteur affiché à côté indique le nombre de paramètres Galaxy personnalisés) ajoutent des options à `ansible-galaxy role install` et à `ansible-galaxy collection install` respectivement. Ils se configurent séparément car les deux sous-commandes acceptent des options différentes : `--pre`, par exemple, n'est valide que pour les collections.

Chaque entrée correspond à un jeton argv ; une valeur peut être fournie soit en ligne (`--timeout=60`), soit comme entrée suivante (`--timeout`, puis `60`). Seules les options suivantes sont acceptées :

| Portée | Options |
|-------|-------|
| Les deux | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Rôles uniquement | `-g`/`--keep-scm-meta` |
| Collections uniquement | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Tout le reste est rejeté à l'enregistrement du modèle. En particulier, `--token`/`--api-key` ne sont pas autorisées car les arguments de la ligne de commande sont visibles dans la liste des processus — configurez plutôt les identifiants Galaxy via des variables d'environnement (par exemple `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) dans un groupe de variables. Le fichier de prérequis (`-r`) est défini par Semaphore, et les chemins d'installation (`-p`, `--roles-path`, `--collections-path`) ne sont délibérément pas acceptés afin qu'un modèle ne puisse pas écrire en dehors du dépôt — définissez plutôt `roles_path`/`collections_path` dans `ansible.cfg` ou via `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Parallélisme (`--forks` / `-f`) {#parallelism---forks---f}

Contrôlez le nombre d'hôtes auxquels Ansible se connecte en parallèle en passant `--forks` ou
`-f` dans les **Arguments CLI supplémentaires** du modèle. Les arguments doivent être du JSON valide —
utilisez un tableau de jetons distincts :

```json
["--forks", "10"]
```

La forme courte est également prise en charge :

```json
["-f", "10"]
```

Lorsque l'option **Allow override arguments in task** est activée sur le modèle, une tâche peut
fournir sa propre valeur de forks à l'exécution. Ansible reçoit à la fois les arguments du modèle et
ceux de la tâche ; le dernier `--forks` / `-f` de la ligne de commande l'emporte.

Si les arguments ne sont pas du JSON valide, la tâche échoue avec une erreur de validation
explicite avant le début de l'exécution.

### Authentification {#authentication}

L'authentification auprès des hôtes du playbook s'appuie sur les références d'utilisateur du Magasin de clés définies sur l'inventaire. L'utilisateur SSH est déterminé par l'utilisateur facultatif renseigné sur l'élément du Magasin de clés.

### Plusieurs mots de passe de coffre {#multiple-vault-passwords}

Vous pouvez attacher plusieurs mots de passe Vault du Magasin de clés à un modèle. Lors de l'exécution, Ansible tentera de déchiffrer avec les mots de passe fournis.

### Niveau de verbosité {#verbosity-level}

Vous pouvez ajuster la verbosité d'Ansible pour une tâche (par exemple `-v`, `-vvv`) depuis le formulaire du modèle ou de la tâche afin de faciliter le diagnostic.

## Vérification des clés d'hôte SSH {#ssh-host-key-checking}

Par défaut, Semaphore exécute Ansible avec la vérification des clés d'hôte SSH désactivée : une tâche se connecte à n'importe quelle machine qui répond à l'adresse de l'inventaire, quelle que soit sa clé d'hôte. Les nouveaux hôtes fonctionnent sans préparation, mais la tâche n'est pas protégée contre une machine qui se fait passer pour l'un de vos hôtes. Pour qu'Ansible refuse un hôte dont la clé est inconnue ou a changé, activez la vérification et fournissez à Semaphore un fichier `known_hosts` contenant les clés de vos hôtes.

Cette section s'applique aux tâches exécutées sur le serveur ou sur un runner avec l'exécuteur local. Les [exécuteurs Docker et Kubernetes](/admin-guide/executors#limitations) ne vérifient pas les clés d'hôte. Les clés d'hôte des serveurs git sont un réglage distinct : voir `ssh.strict_host_key_checking` et `ssh.known_hosts_file` dans la [référence de configuration](/reference/configuration#git).

### Activer la vérification {#turn-host-key-checking-on}

Définissez deux variables d'environnement pour le processus Ansible :

| Variable | Valeur | Pourquoi |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore la définit à `False`, et Ansible demande alors à ssh d'accepter n'importe quelle clé. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | Les images Docker officielles désactivent aussi la vérification dans la configuration ssh du système. Cette option la remplace. |

Les deux sont nécessaires : avec une seule d'entre elles, la tâche se connecte toujours à un hôte dont la clé est inconnue.

Définissez-les à l'un de ces deux endroits :

- **Pour tous les projets** : dans `env_vars` du fichier de configuration du serveur et de chaque runner.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  La même chose avec une variable d'environnement du serveur ou du runner :

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Pour un modèle** : dans l'**Environment** du [groupe de variables](/user-guide/environment) du modèle.

:::warning
Un groupe de variables remplace `env_vars` (voir [comment l'environnement est construit](/reference/task-environment#how-the-environment-is-built)). Toute personne qui peut modifier un groupe de variables d'un projet peut désactiver de nouveau la vérification pour les modèles qui l'utilisent.
:::

### Configurer known_hosts {#set-up-known-hosts}

ssh cherche la clé d'un hôte dans le fichier système `/etc/ssh/ssh_known_hosts`. Le fichier doit être présent sur le serveur Semaphore et sur chaque runner qui exécute des tâches Ansible : dans une installation en haute disponibilité, sur chaque nœud.

1. Collectez les clés des hôtes :

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Utilisez l'adresse à laquelle Ansible se connecte : la valeur de `ansible_host` ou, si `ansible_host` n'est pas défini, le nom de l'hôte dans l'inventaire. Un hôte désigné par son adresse IP dans l'inventaire a besoin d'une entrée pour cette adresse IP. Pour un hôte dont le port SSH n'est pas standard, ajoutez `-p <port>` ; l'entrée est alors écrite sous la forme `[host]:port`.

2. Vérifiez les clés. `ssh-keyscan` prend la clé que le réseau lui renvoie ; comparez donc les empreintes des clés collectées :

   ```bash
   ssh-keygen -lf known_hosts
   ```

   avec l'empreinte affichée sur l'hôte lui-même, par un canal de confiance (par exemple sa console) :

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Installez le fichier.

   - **Installation par paquet ou par binaire** : copiez-le dans `/etc/ssh/ssh_known_hosts`, avec `root` pour propriétaire et le mode `644`. L'utilisateur sous lequel Semaphore s'exécute peut le lire mais pas le modifier ; une tâche ne peut donc pas y ajouter sa propre clé.
   - **Docker** : montez-le en lecture seule dans le conteneur.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Lancez une tâche et vérifiez le résultat :

   | Clé d'hôte | Résultat |
   | --- | --- |
   | Présente dans le fichier et identique | La tâche s'exécute comme avant. |
   | Absente du fichier | L'hôte est `UNREACHABLE` : `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | Différente de celle du fichier | L'hôte est `UNREACHABLE` : `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Tenir known_hosts à jour {#keep-known-hosts-up-to-date}

- **Nouvel hôte** : collectez et vérifiez sa clé comme ci-dessus, puis ajoutez la ligne au fichier.
- **Hôte réinstallé ou clé renouvelée** : supprimez l'ancienne entrée avec `ssh-keygen -R web1.example.com -f known_hosts`, puis ajoutez la nouvelle clé.
- **Hôtes nombreux ou éphémères** : signez les clés d'hôte avec une autorité de certification SSH et faites-lui confiance en une seule ligne au lieu de lister chaque hôte : `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Mettez le fichier à jour sur le serveur et sur chaque runner.

### Autre fichier ou confiance à la première connexion {#another-known-hosts-file}

Pour conserver les clés dans un autre fichier, ajoutez son chemin aux options ssh :

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Pour que ssh enregistre la clé d'un hôte à la première connexion et ne la refuse que si elle change par la suite, utilisez `accept-new` avec un fichier dans lequel l'utilisateur Semaphore peut écrire et qui survit à un redémarrage (dans Docker, un fichier sur un volume) :

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

Dans ce mode, la première connexion à un hôte n'est pas vérifiée, et le serveur et chaque runner tiennent leur propre fichier.

:::note
Dans un projet qui utilise [host config](/user-guide/host-config), Semaphore transmet ses propres `--ssh-common-args` à Ansible, et ceux-ci remplacent `ANSIBLE_SSH_COMMON_ARGS`. La configuration avec `/etc/ssh/ssh_known_hosts` continue de fonctionner : ssh revient alors à son comportement par défaut, qui refuse lui aussi un hôte dont la clé est inconnue. Pour un autre fichier ou `accept-new`, définissez aussi les mêmes options dans `ANSIBLE_SSH_EXTRA_ARGS`.
:::
