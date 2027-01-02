---
title: Importare host da Git
description: Riempi un inventario gestito con host, gruppi e variabili da un file di inventario Ansible in un repository Git e mantienilo allineato al file.
---

# Importare host da Git

Se i tuoi host sono già descritti in un file di inventario Ansible, aggiungi quel file come sorgente di un [inventario gestito](/user-guide/inventory#managed-inventory). Semaphore legge il file e mantiene host, gruppi e variabili dell’inventario allineati ad esso, senza copiarli a mano.

Per leggere gli host da Active Directory, vedi [Importare host da Active Directory](/user-guide/inventory/active-directory-source). Per NetBox, vedi [Importare host da NetBox](/user-guide/inventory/netbox-source).

## Prima di iniziare {#before-you-begin}

- Un inventario gestito e un repository del progetto che contiene il file di inventario. Vengono usati il branch e la chiave di accesso del repository.
- Ansible installato sul server Semaphore. L’immagine Docker ufficiale lo include.
- Accesso del server al repository.

## Aggiungere una sorgente {#add-a-source}

1. Apri l’inventario gestito e seleziona la scheda **Sources**.
2. Fai clic su **New source**.
3. Compila **Name**, **Repository** e **Path**. Il percorso è il file di inventario nel repository, ad esempio `inventory/prod.yml`, oppure una directory di file di inventario.
4. Fai clic su **Sync**.

La scheda della sorgente mostra **Syncing…**, poi **Success** o **Failed**. Dopo una sincronizzazione riuscita mostra quanti host e gruppi sono stati aggiunti, modificati e rimossi. Dopo una fallita mostra l’errore e l’inventario resta com’era.

## Cosa fa Sync {#what-sync-does}

- Porta host, gruppi, membri dei gruppi e variabili allo stato del file e rimuove ciò che non è più nel file. Eseguilo di nuovo dopo aver modificato il file.
- Non tocca mai gli host e i gruppi manuali né quelli di altre sorgenti. Se il file contiene un nome che un host o un gruppo manuale ha già, la sorgente lo prende in carico e le sue variabili arrivano dal file. Un nome posseduto da un’altra sorgente viene saltato.
- Le variabili del gruppo `all` compaiono nella scheda **Variables**, in un blocco di sola lettura con il nome della sorgente. Se sono cambiate solo queste variabili, la scheda mostra **variables changed**.

## Sincronizzare secondo una pianificazione {#schedule}

Per tenere l'inventario aggiornato senza premere **Sync**, modifica la sorgente, attiva **Sync on a schedule** e imposta **Interval** in minuti.

- La sincronizzazione successiva parte entro un minuto da quando è trascorso l'intervallo dalla fine della precedente. Una sincronizzazione manuale fa ripartire l'intervallo.
- Una sincronizzazione fallita non cambia nulla e viene ripetuta dopo l'intervallo.
- Una sincronizzazione pianificata che ha modificato l'inventario viene scritta nel registro di audit con il sistema come attore.
- Per sospendere la pianificazione, disattiva la casella. L'intervallo viene conservato.

## Sincronizzare prima di un task {#sync-before-a-task}

Per essere certo che un task venga eseguito su host aggiornati, avvialo da un [workflow](/user-guide/workflows#sync-inventory-nodes) con un nodo **Sync inventory** prima del task. Il task parte solo dopo che tutte le sorgenti dell'inventario sono state sincronizzate, e non parte se una sorgente fallisce.

## Host e gruppi importati {#imported}

Sotto il nome di un host o di un gruppo importato vedi il nome della sua sorgente. Quelli manuali non hanno didascalia e puoi filtrare gli elenchi per **Source**.

Non puoi rinominare o eliminare un host o un gruppo importato, né cambiarne le variabili. Modifica il file e fai clic su **Sync**. Puoi comunque attivare o disattivare un host importato, modificarne la descrizione e aggiungerlo a gruppi manuali.

Se una sincronizzazione prende in carico un host manuale mentre lo modifichi, il salvataggio viene rifiutato con «owner changed, reload and retry». Ricarica la pagina.

## Limiti {#limits}

- Vengono letti solo file YAML e INI statici. Gli script di inventario e i file di configurazione dei plugin non vengono eseguiti.
- Se una directory contiene un file che non può essere letto come inventario, la sincronizzazione fallisce e non viene modificato nulla.
- Un file interamente cifrato con Ansible Vault fa fallire la sincronizzazione. Un valore cifrato inline con `!vault` funziona.
- I nomi che Semaphore non accetta, come un nome host con i due punti, vengono saltati. La scheda mostra quanti e quali.
- Un repository che contiene un collegamento simbolico che punta all’esterno non può essere una sorgente.
- Eliminando una sorgente vengono eliminati anche i suoi host e gruppi. Gli host manuali restano.
