import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# Repository

Un repository è un luogo in cui archiviare e gestire contenuti Ansible come playbook e ruoli.

![](/assets/repository.webp)

Semaphore riconosce i repository di questi tipi:
  * un file system locale (`/path/to/the/repo`)
  * un repository Git locale (`file://`)
  * un repository Git remoto accessibile tramite HTTPS (`https://`) o SSH (`ssh://`)
  * il protocollo `git://` è supportato, ma non è consigliato per motivi di sicurezza.

Tutti i modelli di task richiedono un repository per essere eseguiti.

## Autenticazione {#authentication}
Se si utilizza un repository remoto che richiede l'autenticazione, è necessario configurare una chiave nella sezione **Key Store** di Semaphore.

Per i repository remoti che utilizzano SSH, è necessario utilizzare la propria chiave SSH nel **Key Store**.

Per i repository remoti che utilizzano HTTPS, utilizzare una chiave di tipo **Accesso con password** oppure una chiave di tipo **Stringa** che contiene un token di accesso personale (PAT). Semaphore invia una chiave di tipo **Stringa** come password dell'utente `oauth2`, cosa che GitHub, GitLab, Azure DevOps e Gitea accettano. Se il server richiede un nome utente specifico, come `x-token-auth` per un [token di accesso Bitbucket](/user-guide/repositories/bitbucket_access_token), utilizzare **Accesso con password**.

Per i repository remoti che non richiedono autenticazione, è possibile creare una chiave di tipo `None`.

La chiave di un Repository viene usata solo per quel Repository. Per raggiungere submoduli, ruoli di `requirements.yml` o altri repository ospitati altrove con credenziali proprie, aggiungere una mappatura in [Host config](/user-guide/host-config).

### Configurazione delle Deploy Key {#deploy-keys}

Negli ambienti di automazione aziendale, l'uso di **Deploy Key** dedicate (o Access Key) limitate a un singolo repository è la best practice consigliata rispetto alle chiavi SSH personali o ai Personal Access Tokens (PAT). Le Deploy Key garantiscono:
* **Isolamento del ciclo di vita**: Le pipeline CI/CD e di automazione non dipendono da account individuali dei dipendenti o credenziali personali.
* **Privilegio minimo**: Le Deploy Key possono essere concesse rigorosamente in sola lettura, garantendo che Semaphore non possa inviare modifiche indesiderate al repository sorgente.
* **Raggio di impatto limitato**: Se una chiave deve essere ruotata, solo il repository specifico viene influenzato.

:::tip Genera chiavi SSH direttamente in Semaphore
Non è necessario generare chiavi SSH dalla riga di comando. In Semaphore, vai su **Key Store** &rarr; **Nuova chiave** &rarr; seleziona **SSH Key** &rarr; fai clic su **Generate**. Semaphore creerà una coppia di chiavi sicura e mostrerà una finestra di dialogo con la **Chiave pubblica** pronta per la copia. Consulta [Key Store](/user-guide/key-store#built-in-ssh-key-generator) per i dettagli.
:::

Copia la chiave pubblica generata in Semaphore e aggiungila al tuo provider Git:

<Tabs groupId="git-provider">
  <TabItem value="github" label="GitHub" default>

1. GitHub: **Settings** &rarr; **Deploy keys** &rarr; **Add deploy key**.
2. Title: `Semaphore UI Runner`.
3. Key: Public Key.
4. **Allow write access**: Unchecked.

```text
git@github.com:organization/repository.git
```

  </TabItem>
  <TabItem value="gitlab" label="GitLab">

1. GitLab: **Settings** &rarr; **Repository** &rarr; **Deploy keys**.
2. Title: `Semaphore UI Runner`.
3. Key: Public Key.
4. **Grant write permissions**: Unchecked.

```text
git@gitlab.com:organization/project.git
```

  </TabItem>
  <TabItem value="bitbucket" label="Bitbucket">

1. Bitbucket: **Repository settings** &rarr; **Access keys**.
2. Label: `Semaphore UI Runner`.
3. Key: Public Key.
4. Permissions: `Read`.

```text
git@bitbucket.org:workspace/repository.git
```

  </TabItem>
</Tabs>

## Creazione di un nuovo repository {#creating-a-new-repository}
1. Assicurarsi di aver configurato nella sezione Key Store la chiave per il repository che si sta per aggiungere.

2. Andare nella sezione Repository di Semaphore e fare clic sul pulsante **Nuovo repository** nell'angolo in alto a destra.

3. Configurare il repository:
    * Assegnare un nome al repository
    * Aggiungere l'URL. L'URL deve iniziare con uno dei seguenti:
        * `/path/to/the/repo` per una cartella locale sul file system
        * `https://` per un repository Git remoto accessibile tramite HTTPS
        * `ssh://` per un repository Git remoto accessibile tramite SSH
        * `file://` per un repository Git locale
        * `git://` per un repository Git remoto accessibile tramite protocollo Git
    * Selezionare la **Chiave di accesso** configurata prima di impostare questo repository.
    * Impostare il branch del repository; in caso di dubbio, probabilmente è master o main
    * Spuntare **Single checkout for all templates** se il repository è un monorepo che tutti i modelli di task devono condividere, vedere [Monorepo](#monorepo)

4. Facoltativamente, fare clic su **Prova la connessione** per verificare URL, ramo o tag e chiave prima di salvare. Vedere [Provare la connessione](#test-connection).

5. Fare clic su Salva una volta completata la configurazione.

## Provare la connessione {#test-connection}

**Prova la connessione**, nei moduli di creazione e modifica di un repository, si connette al remoto con i valori inseriti nel modulo e cerca il ramo o il tag. Nulla viene salvato o clonato, e una prova non riuscita non impedisce di salvare.

La prova viene eseguita sul server Semaphore e attende fino a 15 secondi. Un [runner](/admin-guide/runners) su un'altra macchina può avere un accesso alla rete diverso. Il pulsante non compare per un percorso locale o un URL `file://`. Quando una prova non riesce, l'errore di Git è nel log del server Semaphore. Una mappatura [Host config](/user-guide/host-config) del progetto che corrisponde all'indirizzo si applica alla prova come a un task, quindi la credenziale usata può essere diversa dalla chiave selezionata.

Il campo **Ramo** propone i rami e i tag del remoto. Semaphore li legge con l'URL e la chiave del modulo quando si apre il campo. È anche possibile digitare il nome, ad esempio quando solo un runner può raggiungere il remoto.

## Monorepo: un solo checkout per tutti i modelli {#monorepo}

:::info Dalla v2.20
L'opzione **Single checkout for all templates** è disponibile da **Semaphore 2.20**. Le versioni precedenti clonano sempre un repository una volta per ogni modello.
:::

Per impostazione predefinita Semaphore clona un repository una volta per ogni modello, quindi ogni modello lavora in una copia propria. Per un repository di grandi dimensioni condiviso da molti modelli, le copie occupano spazio su disco e ogni task inizia con un clone o un pull della propria copia.

Spuntare **Single checkout for all templates** per clonare il repository una sola volta e condividere quel checkout tra tutti i modelli del progetto. L'opzione non è disponibile per una cartella locale (`/path/to/the/repo`), che non viene mai clonata.

<div style={{maxWidth: 450}}>

![Modulo del repository con Single checkout for all templates abilitato](/assets/repository-monorepo.webp)

</div>

Come funziona il checkout condiviso:

* Prima dell'avvio di un task, Semaphore acquisisce un lock sul checkout, esegue fetch e pull del branch configurato nel repository, quindi rilascia il lock. I task degli altri modelli attendono il lock mentre il checkout viene aggiornato, ma i task stessi vengono eseguiti in parallelo.
* Ogni branch ha comunque un checkout proprio, quindi repository con branch diversi non condividono mai la stessa working tree.
* Il checkout è condiviso, ma la home directory di Ansible (ruoli e collection installati da `requirements.yml`) resta separata per ogni modello.

Poiché tutti i modelli lavorano nello stesso checkout sullo stesso branch, un modello di un monorepo non può avere un **Branch** proprio e non può abilitare il prompt **Branch** che consente a un task di scegliere un branch o un commit. Il modulo del modello disabilita entrambi e ne spiega il motivo, e l'API rifiuta un modello di questo tipo. Assicurarsi che i playbook non scrivano nel checkout: una working tree modificata interrompe il pull successivo e Semaphore rimuove quindi il checkout e lo clona di nuovo.

## Playbook in sottodirectory {#subdirectories}

I repository aziendali spesso organizzano l'automazione in directory dedicate, monorepository o layout multi-ambiente anziché posizionare tutti i playbook nella radice.

```text
my-automation-repo/
├── ansible.cfg
├── collections/
│   └── requirements.yml
├── roles/
│   └── common/
└── playbooks/
    ├── site.yml
    ├── provisioning/
    │   └── aws-vms.yml
    └── maintenance/
        └── patch-nodes.yml
```

Quando si crea un [Modello di attività](/user-guide/task-templates), il **Nome file playbook** viene sempre specificato **relativo alla radice del repository**:

* **Usa percorsi relativi**: Inserisci `playbooks/site.yml` o `playbooks/provisioning/aws-vms.yml`.
* **Nessuna barra iniziale**: Non usare `/playbooks/site.yml`. Una barra iniziale induce l'esecutore a cercare dalla directory principale del sistema anziché dal clone del repository.
* **Barre oblique Unix**: Usa sempre `/`, anche se in esecuzione su nodi runner Windows.
* **Distinzione tra maiuscole e minuscole**: I percorsi devono corrispondere esattamente alla grafia di cartelle e file (ad esempio, `playbooks/site.yml`).

:::info Directory di lavoro e requisiti
Quando un playbook viene eseguito da una sottodirectory (come `playbooks/site.yml`), Semaphore valuta sia la directory del playbook (`playbook_dir`) sia la radice del repository (`repo_path`) durante la risoluzione di ruoli e raccolte. Consulta [Requisiti](#requirements) di seguito per l'ordine di ricerca esatto.
:::

## Modifica di un repository esistente {#editing-an-existing-repository}
1. Andare nella sezione Repository di Semaphore.

2. Fare clic sull'icona a forma di matita accanto al repository da modificare; verrà mostrata la configurazione del repository.

## Eliminazione di un repository {#deleting-a-repository}
Assicurarsi che il repository che si sta per eliminare non sia utilizzato da alcun modello di task.
Un repository non può essere eliminato se è utilizzato in un modello di task:
1. Andare nella sezione Repository di Semaphore.

2. Fare clic sull'icona del cestino del repository da eliminare.

3. Fare clic su Sì nella finestra di conferma se si è sicuri di voler eliminare il repository.

### Protezione delle dipendenze e verifiche di utilizzo {#dependency-protection}

Un repository non può essere eliminato se è attualmente assegnato a uno o più modelli di attività.

Prima di tentare l'eliminazione, Semaphore verifica i riferimenti dei modelli attivi:
1. Nell'elenco dei repository, facendo clic sull'icona del cestino si controlla se il repository è referenziato da modelli di progetto.
2. Se esistono dipendenze, Semaphore mostra una finestra di avviso che elenca i modelli esatti che fanno riferimento a questo repository, con collegamenti diretti a ciascun modello.
3. Se viene eliminato direttamente tramite l'API mentre è ancora in uso, la richiesta viene respinta con HTTP `400 Bad Request`:

```json
{
  "error": "Repository is in use by one or more templates",
  "inUse": true
}
```

Per eliminare in sicurezza un repository:
1. Vai su **Modelli** e riassegna ciascun modello dipendente a un altro repository, oppure elimina i modelli inutilizzati.
2. Torna su **Repository** e fai clic sull'icona del cestino accanto al repository.
3. Conferma l'eliminazione nella finestra a comparsa.

:::tip Pulizia automatica della cache di checkout
Quando un repository viene eliminato con successo, Semaphore elimina automaticamente la directory di lavoro locale del checkout nel filesystem dell'host/runner, liberando spazio su disco.
:::

## Requisiti {#requirements}
All'inizializzazione del progetto, Semaphore cerca e installa i ruoli e le collection Ansible dai file requirements.yml nelle seguenti posizioni e nel seguente ordine.

### Ruoli {#roles}

* `playbook_dir`/roles/requirements.yml
* `playbook_dir`/requirements.yml
* `repo_path`/roles/requirements.yml
* `repo_path`/requirements.yml

### Collection {#collection}

* `playbook_dir`/collections/requirements.yml
* `playbook_dir`/requirements.yml
* `repo_path`/collections/requirements.yml
* `repo_path`/requirements.yml

### Logica di elaborazione {#processing-logic}

* Ogni file viene elaborato in modo indipendente
* Se un file esiste, viene elaborato in base al suo tipo (ruolo o collection)
* Se l'elaborazione di un file genera un errore, il processo di installazione si interrompe e restituisce l'errore
* Lo stesso file requirements.yml nelle directory radice (**`playbook_dir`/requirements.yml** e **`repo_path`/requirements.yml**) viene elaborato due volte: una per i ruoli e una per le collection

Semaphore tenterà di elaborare tutte queste posizioni indipendentemente dal fatto che le posizioni precedenti siano state trovate o elaborate con successo, tranne in caso di errori.

