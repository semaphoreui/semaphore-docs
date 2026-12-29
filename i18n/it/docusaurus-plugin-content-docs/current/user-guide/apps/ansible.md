# Ansible

Con Semaphore UI è possibile eseguire playbook Ansible. Per farlo, è necessario creare un Task Template di tipo **Ansible Playbook**.

1. Andare nella sezione **Task Templates**, fare clic su **New Template** e poi su **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Configurare il Task Template.

Il Task Template consente di specificare i seguenti parametri:

* Repository
* Percorso del file del playbook
* Directory di lavoro (facoltativa)
* Inventory
* Variable Group
* Vault
* Argomenti CLI aggiuntivi (tags, skip-tags, limit, livello di verbosità)
* Variabili d'ambiente

![](/assets/ansible_2.png)

## Directory di lavoro {#working-directory}

Utilizzare **Working directory** per eseguire i comandi Ansible da una sottodirectory del Repository del Task Template. Inserire un percorso relativo alla radice del Repository. Ad esempio, se `ansible.cfg` è memorizzato in `<repository>/automation`, inserire `automation`. I percorsi assoluti e i percorsi esterni al Repository vengono rifiutati. Se omesso, Semaphore utilizza la radice del Repository.

La directory di lavoro influisce sui comportamenti di Ansible che dipendono dalla directory corrente del processo. L'[ordine di ricerca del file di configurazione][ansible-config-search] di Ansible include `ansible.cfg` nella directory corrente. La directory di lavoro influisce inoltre sulla risoluzione dei percorsi relativi negli argomenti CLI aggiuntivi; ad esempio [`--extra-vars @vars.yml`][ansible-extra-vars-file] e [`--private-key key.pem`][ansible-private-key]. I percorsi del playbook e dell'Inventory su file rimangono relativi alla radice dei rispettivi Repository.

La modifica della directory di lavoro non aggiunge di per sé le sottodirectory `roles/` o `collections/` di quella directory ai percorsi di ricerca di Ansible. L'[individuazione dei ruoli relativa al playbook][ansible-role-search] e le [collection adiacenti a un playbook][ansible-playbook-collections] continuano a basarsi sulla posizione del playbook. La directory di lavoro può comunque influire indirettamente sulla loro individuazione quando il file `ansible.cfg` selezionato configura `roles_path` o `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Tipi di Task Template {#template-types}

Un Task Template ansible-playbook può essere di uno dei seguenti tipi:

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

Esegue semplicemente i playbook specificati con i parametri indicati.

Se si intende avviare il Task Template tramite una chiamata API utilizzando la funzionalità *limit*, assicurarsi di attivare l'opzione *Ansible prompts: Limit*. In caso contrario il valore di limit impostato nella chiamata API verrà ignorato. Per un Task avviato tramite API questo non genera alcuna richiesta interattiva: il Task viene eseguito senza supervisione.

### Build {#build}

Questo tipo di Task Template deve essere utilizzato per creare [artefatti](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). La versione iniziale dell'artefatto può essere specificata in un parametro del Task Template. Ogni esecuzione incrementa la versione dell'artefatto.

![](/assets/template_new_build_ipad1.png)

Semaphore non supporta gli artefatti in modo nativo: fornisce soltanto il versionamento dei Task. La creazione degli artefatti deve essere implementata dall'utente. Leggere l'articolo [CI/CD](../../admin-guide/cicd) per sapere come procedere.

### Deploy {#deploy}

Questo tipo di Task Template deve essere utilizzato per distribuire gli artefatti sui server di destinazione. Ogni Task Template `deploy` è associato a un Task Template `build`.


Questo consente di distribuire sui server una versione specifica dell'artefatto.

## Opzioni del Task Template {#template-options}

### Schedule {#schedule}

È possibile impostare la pianificazione dei Task specificando una pianificazione cron nelle impostazioni del Task Template. Il formato delle espressioni cron è descritto nella [documentazione](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Eseguire un Task quando viene aggiunto un nuovo commit al Repository {#run-a-task-when-a-new-commit-is-added-to-the-repository}

È possibile utilizzare cron per verificare periodicamente la presenza di nuovi commit nel Repository e avviare un Task al loro arrivo.

Ad esempio, si dispone del codice sorgente dell'applicazione in un repository git. È possibile aggiungerlo a **Repositories** e avviare il Task di build per i nuovi commit.


### Tags, skip-tags e limit {#tags-skip-tags-and-limit}

I Task Template supportano le opzioni CLI di Ansible:

- `--tags`
- `--skip-tags`
- `--limit`

Queste possono essere impostate nel Task Template e sovrascritte durante la creazione di un Task. Assicurarsi che i prompt corrispondenti siano abilitati se si intende passare questi valori tramite API.

### Requisiti Galaxy {#galaxy-requirements}

Prima di eseguire un playbook, Semaphore installa ruoli e collection dai file `requirements.yml` presenti nella directory del playbook, nella radice del Repository e nelle rispettive sottodirectory `roles/` e `collections/`, utilizzando `ansible-galaxy install --force`.

Per evitare di reinstallarli a ogni esecuzione, Semaphore memorizza un checksum di ciascun file dei requisiti ed esegue di nuovo l'installazione solo quando il file cambia. Due opzioni del Task Template, nella sezione espandibile **Galaxy install options** (sotto **Ansible prompts**), controllano questo comportamento:

- **Skip Galaxy install** — non eseguire affatto `ansible-galaxy`. Da utilizzare quando i requisiti sono già preinstallati nell'immagine del Runner.
- **Force Galaxy install** — eseguire sempre `ansible-galaxy install --force`, ignorando il checksum memorizzato. Da utilizzare quando un file dei requisiti punta a un riferimento mobile (ad esempio un branch invece di un tag) e si desidera l'ultima versione a ogni esecuzione.

**Skip Galaxy install** può essere esposta nel modulo di avvio del Task abilitando la casella di controllo con lo stesso nome sotto **Prompts**, in fondo alla sezione. Quando un prompt è abilitato, il valore scelto in fase di esecuzione sovrascrive il valore predefinito del Task Template.

Per installare le collection dal server Galaxy integrato in Semaphore, selezionare **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Per ulteriori informazioni, vedere [Server Galaxy](/admin-guide/galaxy-server).

#### Argomenti Galaxy aggiuntivi {#galaxy-extra-args}

**Role install args** e **Collection install args** (nella sezione espandibile **Galaxy install options** sotto **Ansible prompts**; compressa per impostazione predefinita; il contatore accanto indica quante impostazioni Galaxy sono personalizzate) aggiungono flag rispettivamente a `ansible-galaxy role install` e `ansible-galaxy collection install`. Sono configurati separatamente perché i due sottocomandi accettano flag differenti: `--pre`, ad esempio, è valido solo per le collection.

Ogni voce corrisponde a un singolo token argv; un valore può essere indicato in linea (`--timeout=60`) oppure come voce successiva (`--timeout`, `60`). Sono accettati solo i flag seguenti:

| Ambito | Flag |
|-------|-------|
| Entrambi | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Solo ruoli | `-g`/`--keep-scm-meta` |
| Solo collection | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Qualsiasi altro flag viene rifiutato al salvataggio del Task Template. In particolare `--token`/`--api-key` non sono consentiti perché gli argomenti della riga di comando sono visibili nell'elenco dei processi: configurare invece le credenziali Galaxy tramite variabili d'ambiente (ad esempio `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) in un Variable Group. Il file dei requisiti (`-r`) è impostato da Semaphore e i percorsi di installazione (`-p`, `--roles-path`, `--collections-path`) non sono deliberatamente accettati, affinché un Task Template non possa scrivere al di fuori del Repository: impostare invece `roles_path`/`collections_path` in `ansible.cfg` oppure tramite `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Parallelismo (`--forks` / `-f`) {#parallelism---forks---f}

Controllare quanti host Ansible contatta in parallelo passando `--forks` oppure
`-f` negli **Extra CLI arguments** del Task Template. Gli argomenti devono essere JSON valido:
utilizzare un array di token separati:

```json
["--forks", "10"]
```

È supportata anche la forma breve:

```json
["-f", "10"]
```

Quando nel Task Template è abilitata l'opzione **Allow override arguments in task**, un Task può
fornire il proprio valore di forks in fase di esecuzione. Ansible riceve gli argomenti sia del Task Template
sia del Task; prevale l'ultimo `--forks` / `-f` presente nella riga di comando.

Se gli argomenti non sono JSON valido, il Task termina con un errore di convalida
descrittivo prima che l'esecuzione inizi.

### Autenticazione {#authentication}

L'autenticazione sugli host del playbook avviene utilizzando i riferimenti utente del Key Store presenti nell'Inventory. L'utente per SSH è determinato dall'utente facoltativo indicato nell'elemento del Key Store.

### Più password Vault {#multiple-vault-passwords}

È possibile associare a un Task Template più password Vault provenienti dal Key Store. Durante l'esecuzione, Ansible tenterà la decifratura con le password fornite.

### Livello di verbosità {#verbosity-level}

È possibile regolare il livello di verbosità di Ansible per un Task (ad esempio `-v`, `-vvv`) dal modulo del Task Template o del Task, per facilitare la diagnosi dei problemi.

## Controllo delle chiavi host SSH {#ssh-host-key-checking}

Per impostazione predefinita Semaphore esegue Ansible con il controllo delle chiavi host SSH disattivato: un task si connette a qualunque macchina risponda all'indirizzo indicato nell'inventario, con qualsiasi chiave host. I nuovi host funzionano senza preparazione, ma il task non è protetto da una macchina che si spaccia per uno dei tuoi host. Per fare in modo che Ansible rifiuti un host la cui chiave è sconosciuta o è cambiata, attiva il controllo e fornisci a Semaphore un file `known_hosts` con le chiavi dei tuoi host.

Questa sezione riguarda i task eseguiti sul server o su un runner con l'executor locale. Gli [executor Docker e Kubernetes](/admin-guide/executors#limitations) non controllano le chiavi host. Le chiavi host dei server git sono un'impostazione separata: vedi `ssh.strict_host_key_checking` e `ssh.known_hosts_file` nel [riferimento della configurazione](/reference/configuration#git).

### Attivare il controllo {#turn-host-key-checking-on}

Imposta due variabili d'ambiente per il processo di Ansible:

| Variabile | Valore | Perché |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore la imposta su `False`, e Ansible dice quindi a ssh di accettare qualsiasi chiave. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | Le immagini Docker ufficiali disattivano il controllo anche nella configurazione ssh di sistema. Questa opzione la sovrascrive. |

Servono entrambe: con una sola delle due il task si connette comunque a un host con una chiave sconosciuta.

Impostale in uno di questi due punti:

- **Per tutti i progetti**: in `env_vars` del file di configurazione del server e di ogni runner.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  Lo stesso come variabile d'ambiente del server o del runner:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Per un solo template**: nell'**Environment** del [Variable Group](/user-guide/environment) del template.

:::warning
Un Variable Group sovrascrive `env_vars` (vedi [come viene costruito l'ambiente](/reference/task-environment#how-the-environment-is-built)). Chiunque possa modificare un Variable Group di un progetto può disattivare di nuovo il controllo per i template che lo usano.
:::

### Configurare known_hosts {#set-up-known-hosts}

ssh cerca la chiave di un host nel file di sistema `/etc/ssh/ssh_known_hosts`. Il file deve essere presente sul server Semaphore e su ogni runner che esegue task Ansible: in un'installazione ad alta disponibilità, su ogni nodo.

1. Raccogli le chiavi degli host:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Usa l'indirizzo a cui si connette Ansible: il valore di `ansible_host` oppure, se `ansible_host` non è impostato, il nome dell'host nell'inventario. Un host indicato nell'inventario con il suo indirizzo IP ha bisogno di una voce per l'indirizzo IP. Per un host con una porta SSH non standard aggiungi `-p <porta>`; la voce viene allora scritta come `[host]:port`.

2. Verifica le chiavi. `ssh-keyscan` prende la chiave restituita dalla rete, quindi confronta le impronte delle chiavi raccolte:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   con l'impronta stampata sull'host stesso, attraverso un canale di cui ti fidi (per esempio la sua console):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Installa il file.

   - **Installazione da pacchetto o da binario**: copialo in `/etc/ssh/ssh_known_hosts`, con proprietario `root` e permessi `644`. L'utente con cui gira Semaphore può leggerlo ma non modificarlo, quindi un task non può aggiungervi una propria chiave.
   - **Docker**: montalo nel container in sola lettura.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Esegui un task e controlla il risultato:

   | Chiave host | Risultato |
   | --- | --- |
   | È nel file e corrisponde | Il task viene eseguito come prima. |
   | Non è nel file | L'host è `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | È diversa da quella nel file | L'host è `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Mantenere known_hosts aggiornato {#keep-known-hosts-up-to-date}

- **Nuovo host**: raccogli e verifica la sua chiave come sopra e aggiungi la riga al file.
- **Host reinstallato o chiave ruotata**: rimuovi la vecchia voce con `ssh-keygen -R web1.example.com -f known_hosts`, poi aggiungi la nuova chiave.
- **Molti host o host di breve durata**: firma le chiavi host con un'autorità di certificazione SSH e considerala attendibile con una sola riga invece di elencare ogni host: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Aggiorna il file sul server e su ogni runner.

### Un altro file o fiducia alla prima connessione {#another-known-hosts-file}

Per tenere le chiavi in un altro file, aggiungi il suo percorso alle opzioni di ssh:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Per fare in modo che ssh registri la chiave di un host alla prima connessione e la rifiuti solo se cambia in seguito, usa `accept-new` con un file in cui l'utente di Semaphore può scrivere e che sopravvive a un riavvio (in Docker, un file su un volume):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

In questa modalità la prima connessione a un host non viene verificata, e il server e ogni runner mantengono il proprio file.

:::note
In un progetto che usa la [configurazione host](/user-guide/host-config), Semaphore passa ad Ansible i propri `--ssh-common-args`, che sostituiscono `ANSIBLE_SSH_COMMON_ARGS`. La configurazione con `/etc/ssh/ssh_known_hosts` continua a funzionare: ssh torna allora al suo comportamento predefinito, che rifiuta anch'esso un host con una chiave sconosciuta. Per un altro file o per `accept-new`, imposta le stesse opzioni anche in `ANSIBLE_SSH_EXTRA_ARGS`.
:::
