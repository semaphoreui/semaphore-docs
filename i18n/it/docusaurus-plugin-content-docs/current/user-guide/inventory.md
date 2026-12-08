# Inventory

![Elenco degli Inventory](/assets/inventory-list.webp)

Un Inventory è un file che contiene l'elenco degli host su cui Ansible eseguirà i play.
Un Inventory memorizza inoltre variabili che possono essere utilizzate dai playbook. Un Inventory può essere archiviato in formato YAML, JSON o TOML.
Ulteriori informazioni sugli Inventory sono disponibili nella [documentazione di Ansible.](https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html)

Semaphore UI può leggere un Inventory da un file sul server a cui l'utente Semaphore ha accesso in lettura, oppure un Inventory statico modificato tramite l'interfaccia web.
Un Inventory gestito conserva host e variabili come record che si modificano nell'interfaccia web.
A ogni Inventory è inoltre associata almeno una credenziale.
La credenziale utente è obbligatoria ed è quella che Ansible utilizza per accedere agli host di quell'Inventory. Le credenziali sudo vengono utilizzate per l'elevazione dei privilegi sull'host.
Per creare un Inventory è necessario disporre nel Key Store di una credenziale utente, costituita da un nome utente con password oppure da una configurazione SSH.
Le informazioni sulle credenziali sono disponibili nella sezione [Key Store](key-store) di questo sito.

## Tipi di Inventory {#inventory-types}

| Tipo | Descrizione |
|---|---|
| `static` | Inventory in formato INI modificato nell'interfaccia web. |
| `static-yaml` | Inventory in formato YAML modificato nell'interfaccia web. Da utilizzare per gli Inventory basati su plugin come [NetBox](./inventory/netbox-dynamic-inventory) o [Consul](./inventory/consul-dynamic-inventory). |
| `file` | Percorso di un file di Inventory. Un percorso relativo punta all'interno del Repository del Task Template, un percorso assoluto a un file sul server. Facoltativamente è possibile selezionare un **Inventory repository** separato se il file si trova in un altro repository Git. |
| `managed` | Host e variabili sono gestiti come record nell'interfaccia web. Vedere [Inventory gestito](#managed-inventory). |
| `terraform-workspace`, `tofu-workspace`, `terragrunt-workspace` | Non è un Inventory di Ansible: è un workspace per i Task Template [Terraform/OpenTofu](./apps/terraform/workspaces) e [Terragrunt](./apps/terragrunt). |

Fare clic sul nome di un Inventory statico o di tipo file per vedere gli host raggiunti dai suoi Task nella pagina [Hosts](/user-guide/hosts) <Pro />.

## Creazione di un Inventory {#creating-an-inventory}
1. Fare clic sulla scheda Key Store e verificare di disporre di una chiave di tipo login_password o ssh
2. Fare clic sulla scheda Inventory e poi su Nuovo Inventory
3. Assegnare un nome all'Inventory e selezionare la credenziale utente corretta dal menu a discesa. Se necessario, selezionare la credenziale sudo corretta
4. Selezionare il tipo di Inventory
  * Se si seleziona file, utilizzare il percorso assoluto del file. Se il file si trova nel repository git, utilizzare il percorso relativo. Es. `inventory/linux-hosts.yaml`
  * Se si seleziona static o static-yaml, incollare o digitare l'Inventory nel modulo
  * Se si seleziona managed, creare prima l'Inventory e poi aggiungere host e variabili nella sua pagina. Vedere [Inventory gestito](#managed-inventory)
5. Fare clic su Crea.

## Aggiornamento di un Inventory {#updating-an-inventory}
1. Fare clic sulla scheda Inventory
2. Fare clic sull'icona a forma di matita accanto all'Inventory da modificare
3. Apportare le modifiche
4. Fare clic su Salva

Per modificare gli host e le variabili di un Inventory gestito, vedere [Inventory gestito](#managed-inventory).

## Eliminazione di un Inventory {#deleting-an-inventory}
Prima di rimuovere un Inventory, è necessario rimuovere tutte le risorse ad esso collegate.
Se non si è sicuri di quali risorse utilizzino un ambiente, seguire i passaggi 1 e 2 riportati di seguito. Verranno mostrate le risorse in uso, con i collegamenti a tali risorse.

1. Fare clic sulla scheda Inventory
2. Fare clic sull'icona del cestino accanto all'Inventory
3. Fare clic su Sì se si è sicuri di voler rimuovere l'Inventory

## Inventory gestito {#managed-inventory}

Un Inventory gestito conserva gli host come record invece che come testo di Inventory. Utilizzarlo quando si aggiungono, modificano o disattivano host spesso e non si vuole modificare un testo lungo.

Fare clic sul nome dell'Inventory nell'elenco. La pagina ha tre schede:

* **Hosts**: cercare gli host per nome, filtrarli per gruppo, aggiungerli, modificarli ed eliminarli. La colonna **Groups** mostra i gruppi di un host. La colonna **Variables** mostra quante variabili ha un host.
* **Groups**: gruppi di host. Vedere [Gruppi](#managed-inventory-groups).
* **Variables**: variabili dell'intero Inventory.

Un host ha un nome, una descrizione facoltativa e variabili. Il nome è ciò che Ansible vede come host. Deve essere univoco nell'Inventory, distingue tra maiuscole e minuscole e non deve contenere spazi, virgole, parentesi quadre o due punti. Inserire l'indirizzo e la porta nelle variabili `ansible_host` e `ansible_port`.

Scrivere le variabili di un host e dell'Inventory in YAML o JSON, come mappatura:

```yaml
ansible_host: 10.0.0.5
ansible_user: deploy
```

Un valore impostato su un host ha la precedenza sulla stessa variabile impostata sull'Inventory. Ancore, alias e chiavi di merge YAML non sono accettati.

Per saltare un host, disattivare il suo interruttore nell'elenco degli host. I task creati dopo non usano quell'host. Riattivarlo per usarlo di nuovo.

Nella scheda **Hosts**, la colonna **Last run** <Pro /> mostra come è terminata su ogni host l'ultima attività con questo inventario e quando. Fare clic sulla data per aprire l'attività. Un host su cui non è ancora stato eseguito nulla mostra «never run». Fare clic sul nome di un host già eseguito per aprire la sua pagina con la cronologia delle attività. Un host rinominato mantiene la sua ultima esecuzione.

* Per riempire l’inventario da un file di inventario in Git, usa la scheda **Sources**. Vedi [Importare host da Git](/user-guide/inventory/sources).
* Dopo la creazione non è possibile cambiare il tipo di un Inventory in `managed` né da `managed`.
* Gli host e le variabili di un Inventory gestito fanno parte del backup del progetto.
* Gli utenti che possono solo visualizzare il progetto possono aprire la pagina, ma non possono modificarla.

### Gruppi {#managed-inventory-groups}

Un gruppo consente di eseguire un playbook su una parte degli host, ad esempio con `hosts: web`, e di impostare una variabile una sola volta per molti host.

Aggiungere un gruppo nella scheda **Groups**. Un gruppo ha un nome, una descrizione facoltativa, variabili e gruppi figli. Il nome deve essere univoco nell'Inventory, e i nomi `all` e `ungrouped` sono riservati. Gli host di un gruppo figlio appartengono anche al gruppo padre. Un gruppo non può essere un proprio antenato.

Per inserire un host in gruppi, sceglierli nel campo **Groups** quando si aggiunge o si modifica l'host. Per modificare più host insieme, selezionarli nella scheda **Hosts** e fare clic su **Add to groups** o **Remove from groups**. Un host può appartenere a più gruppi.

Per vedere gli host di un gruppo, scegliere il gruppo nel filtro della scheda **Hosts**. L'elenco include gli host dei suoi gruppi figli.

Un valore impostato su un host ha la precedenza sulla stessa variabile impostata su un gruppo, e un valore impostato su un gruppo ha la precedenza sull'Inventory. Un task destinato a un gruppo viene eseguito sui suoi host attivati.
