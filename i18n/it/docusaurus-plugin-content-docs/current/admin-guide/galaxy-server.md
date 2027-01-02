---
title: Server Galaxy
description: Conservare le collection Ansible in Semaphore, così i Task le installano anche quando il server Galaxy pubblico non è disponibile, e caricare le proprie collection.
sidebar_custom_props:
  edition: pro
---

# Server Galaxy <FeatureState feature="galaxy-server" />

Semaphore include un server Galaxy per le collection Ansible. Inoltra le richieste al server Galaxy pubblico, conserva una copia di ogni collection scaricata e la fornisce quando il server pubblico non è disponibile. Gli amministratori possono anche caricare le proprie collection.

## Come funziona {#how-it-works}

Quando un Task Template usa il server Galaxy, Semaphore cerca una collection in questo ordine:

1. **Versioni caricate.** Se un amministratore ha caricato la collection, sono disponibili solo le versioni caricate.
2. **Il server upstream**, `https://galaxy.ansible.com` per impostazione predefinita. Semaphore conserva ogni versione scaricata da un Task.
3. **Versioni in cache**, quando il server upstream non risponde.

Una collection caricata nasconde tutte le versioni pubbliche con lo stesso nome. Nessuno può sostituire una collection interna pubblicando con il suo nome una versione superiore sul server pubblico.

Gli archivi sono salvati nel database di Semaphore. Tutti i nodi di un'installazione ad alta disponibilità forniscono le stesse collection, e il database e i suoi backup crescono della dimensione degli archivi.

## Attivare il server {#turn-on}

Il server Galaxy è disattivato per impostazione predefinita. Attivarlo nel file di configurazione e riavviare Semaphore:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

La variabile d'ambiente è `SEMAPHORE_GALAXY_ENABLED`. In un'installazione ad alta disponibilità, impostarla su ogni nodo.

Finché il server è disattivato, la pagina **Galaxy server** mostra solo come attivarlo, e i Task dei Task Template che lo usano falliscono. Le collection caricate in precedenza vengono conservate.

## Usarlo in un Task Template {#use-in-a-template}

1. Aprire un Task Template Ansible e fare clic sul pulsante di modifica.
2. In **Ansible options** selezionare **Use the Semaphore Galaxy server** e salvare il Task Template.

![Modulo di un Task Template Ansible con l'opzione Use the Semaphore Galaxy server selezionata](/assets/galaxy-server-template.webp)

I Task di questo Task Template ora installano da Semaphore le collection di `requirements.yml`. L'opzione sostituisce i server Galaxy del proprio `ansible.cfg`.

## Caricare una collection {#upload}

1. Creare l'archivio:

   ```bash
   ansible-galaxy collection build
   ```

2. Aprire il menu Admin in basso a sinistra e selezionare **Galaxy server**.
3. Fare clic su **Upload collection** e scegliere il file `.tar.gz`. Un archivio può arrivare a 100 MB.

![Pagina Galaxy server con collection caricate e in cache](/assets/galaxy-server-page.webp)

**Source** mostra la provenienza di una versione: **Uploaded**, caricata da un amministratore, o **Cached**, copiata dal server upstream. Per sostituire una versione caricata, eliminarla prima.

Semaphore ripete l'installazione solo quando cambia il file dei requisiti o la scelta del server. Dopo aver caricato una nuova versione, cambiare la versione in `requirements.yml`.

## Eliminare una versione {#delete}

Fare clic sul pulsante di eliminazione alla fine della riga e confermare. I Task non possono più installare questa versione da Semaphore, a meno che sia pubblica: in tal caso Semaphore la scarica di nuovo quando un Task ne ha bisogno. Quando non resta alcuna versione caricata di una collection, Semaphore la cerca sul server upstream.

## Cambiare il server upstream {#upstream}

Per prendere le collection da un altro server Galaxy, ad esempio nella propria rete, impostarne l'indirizzo nel file di configurazione:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

La variabile d'ambiente è `SEMAPHORE_GALAXY_UPSTREAM_URL`. Il server deve supportare l'API Galaxy v3 e consentire i download senza accesso.

## Limitare la cache {#cache}

Le versioni in cache occupano al massimo 5 GB nel database. Quando una nuova versione non ci sta, Semaphore rimuove quelle inutilizzate da più tempo. Per cambiare il limite, impostarlo in byte nel file di configurazione, ad esempio 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

La variabile d'ambiente è `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. La pagina **Galaxy server** mostra quanta parte del limite è in uso.

Le collection caricate non contano e non vengono mai rimosse. Non viene rimossa nemmeno una versione usata nelle ultime due ore. Se non c'è spazio, il task riceve comunque la collection, ma Semaphore non ne conserva una copia. Scegliere un limite che contenga tutte le versioni necessarie ai task mentre il server pubblico non è disponibile.

## Limiti {#limits}

- Vengono fornite solo le collection. I ruoli si installano ancora dal loro server abituale.
- Un requisito con un proprio `source` o un indirizzo Git viene ancora installato da lì.
- Un Task fallisce se **Collection install args** contiene `--server`.
- Gli [executor Docker e Kubernetes](/admin-guide/executors) non installano `requirements.yml`.
- Aggiornare i Runner remoti prima di attivare l'opzione: quelli più vecchi la ignorano.
- I Runner si connettono all'indirizzo in `web_host`. Usare HTTPS, perché con HTTP il token del Task viene inviato senza cifratura. Per un'autorità di certificazione privata, impostare `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` non si applica alle collection.
- Le firme delle collection non vengono fornite.

## Passi successivi {#whats-next}

- [Requisiti Galaxy](/user-guide/apps/ansible#galaxy-requirements) — come Semaphore installa ruoli e collection.
- [Opzioni di configurazione](/reference/configuration#tasks) — l'opzione del server upstream.
- [Eventi di audit](/reference/audit-events#system-and-audit) — gli eventi per le collection caricate ed eliminate.
