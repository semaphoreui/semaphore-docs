---
title: Importare host da NetBox
description: Riempi un inventario gestito con dispositivi e macchine virtuali di NetBox, con gruppi creati da siti, ruoli e altri campi, a mano o in base a una pianificazione.
sidebar_custom_props:
  edition: enterprise
---

# Importare host da NetBox <Enterprise />

Aggiungi NetBox come origine di un [inventario gestito](/user-guide/inventory#managed-inventory). Semaphore legge i dispositivi e le macchine virtuali di NetBox e mantiene gli host e i gruppi dell'inventario allineati con essi. Sincronizzazione, pianificazione e host importati funzionano come descritto in [Importare host da Git](/user-guide/inventory/sources).

## Prima di iniziare {#before-you-begin}

- Un inventario gestito.
- L'indirizzo di NetBox, ad esempio `https://netbox.example.com`.
- Un token API che può leggere. Un token di sola lettura è sufficiente.
- Il token nel Key Store, come chiave di tipo **Stringa**.

## Aggiungere un'origine {#add-a-source}

1. Apri l'inventario gestito e seleziona la scheda **Sources**.
2. Fai clic su **New source** e seleziona **NetBox** nel menu.
3. Compila **Name**, poi:
   - **Indirizzo di NetBox**: l'indirizzo di NetBox.
   - **Token**: la chiave con il token.
   - **Cosa prendere**: **Dispositivi e macchine virtuali**, **Solo dispositivi**, oppure **Solo macchine virtuali**.
   - **Filtro**: condizioni che restringono gli host, ad esempio `status` = `active`. Usa i parametri dell'API di NetBox.
   - **Raggruppa per**: i campi che formano i gruppi, ad esempio `site` e `role`.
4. Fai clic su **Check connection** per vedere quanti host e gruppi porterà l'origine. Non viene salvato nulla.
5. Fai clic su **Sync**.

In **Avanzate** puoi disattivare **Verifica il certificato**, scegliere l'**Indirizzo di connessione** (principale o out-of-band), prendere il **Nome host** da un altro campo aggiungere **Variabili personalizzate** dai campi di un record e attivare **Nomi dei gruppi senza prefisso** per avere `router` invece di `role_router`. Per un NetBox con un certificato di un'autorità di certificazione interna, incolla il certificato di quell'autorità in **Certificato CA (PEM)**.

## Cosa appare nell'inventario {#what-appears}

- Il nome dell'host è il nome del record. Un record senza nome riceve `device_<id>`. Uno spazio, una virgola, una parentesi o i due punti nel nome diventano `_`.
- I record con lo stesso nome vengono tutti saltati. Sono elencati nella scheda dell'origine.
- Un host riceve `ansible_host` con il suo indirizzo di connessione e variabili come `status`, `tags` e `custom_fields`.
- Con `site` in **Raggruppa per**, la variabile `site: dc1` dà il gruppo `site_dc1`. Con **Nomi al plurale** la variabile è `sites: [dc1]` e il gruppo è `sites_dc1`.
- Se esistono posizioni con lo stesso nome in siti diversi, i loro host vanno in un unico gruppo, e questo gruppo non è inserito nei gruppi dei siti. Lo stesso vale per le regioni e i gruppi di siti.

## Risoluzione dei problemi {#troubleshooting}

Un errore della sincronizzazione o di **Check connection** indica il sintomo. L'inventario resta com'era.

| Errore | Cosa controllare |
| --- | --- |
| `NetBox refused the token` | Il token è sbagliato, scaduto o disattivato. |
| `the token cannot read <part>` | Dai al token il permesso di leggere quella parte di NetBox, ad esempio i cluster. |
| `NetBox has no filter "<name>" for devices` | Controlla come è scritto il parametro in **Filtro**. Lo stesso testo con `for virtual machines` significa che il parametro esiste solo per i dispositivi. |
| `no host has the field "<path>"` | Controlla il percorso del campo in **Raggruppa per**, **Nome host** o **Variabili personalizzate**. |
| `NetBox answered with <n> of <total> devices` | NetBox non ha restituito tutti i record. Controlla il carico e i log di NetBox, poi sincronizza di nuovo. |
| `no hosts found` | Controlla **Filtro** e i permessi del token. Gli host dell'origine restano nell'inventario. |
| `the token of the source must be a string key` | Seleziona in **Token** una chiave di tipo **Stringa**. |
