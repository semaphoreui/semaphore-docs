---
title: Importare host da Active Directory
description: Riempi un inventario gestito con host e gruppi presi dagli account computer di un dominio Active Directory, a mano o con una pianificazione.
sidebar_custom_props:
  edition: enterprise
---

# Importare host da Active Directory <Enterprise />

Aggiungi Active Directory come origine di un [inventario gestito](/user-guide/inventory#managed-inventory). Semaphore legge gli account computer del dominio e mantiene host e gruppi dell'inventario allineati con essi. Sincronizzazione, pianificazione e host importati funzionano come descritto in [Importare host da Git](/user-guide/inventory/sources).

## Prima di iniziare {#before-you-begin}

- Un inventario gestito.
- Controller di dominio con un certificato TLS. Semaphore si connette tramite LDAPS o StartTLS.
- Un normale account di servizio che può leggere gli account computer. Gli account nel gruppo Protected Users e gli account gMSA non funzionano.
- La password dell'account nel Key Store, come chiave di tipo **Login with password**. Scrivi il nome utente come `svc@corp.example.com` o `CORP\svc`.

## Aggiungere un'origine {#add-a-source}

1. Apri l'inventario gestito e seleziona la scheda **Sources**.
2. Fai clic su **New source** e seleziona **Active Directory** nel menu.
3. Compila **Name**, poi:
   - **Controller di dominio**: uno o più nomi, per esempio `dc01.corp.example.com`. Se serve, aggiungi una porta: `dc01.corp.example.com:636`.
   - **Account**: la chiave con l'account di servizio.
   - **Cartelle**: le cartelle da leggere, per esempio `OU=Servers,DC=corp,DC=example,DC=com`. Vuoto significa tutto il dominio.
   - **Connessione ai server Windows**: WinRM (5985), SSH o **Non impostare**.
4. Fai clic su **Check connection** per vedere quanti host e gruppi porterà la sorgente. Non viene salvato nulla.
5. Fai clic su **Sync**.

In **Avanzate**:

- **Crittografia**: LDAPS (636) o StartTLS (389).
- **Certificato CA (PEM)**: il certificato che ha firmato il certificato del controller. Vuoto significa i certificati di sistema.
- **Includi i computer disabilitati**: disattivato per impostazione predefinita.
- **Filtro**: un filtro LDAP. Il valore predefinito è `(objectCategory=computer)`.
- **Attributo del nome host**: il valore predefinito è `dNSHostName`.
- **Attributi aggiuntivi**: altri campi da copiare nelle variabili dell'host.

## Cosa compare nell'inventario {#what-appears}

- Il nome dell'host è il nome DNS del computer, in minuscolo.
- Ogni percorso di cartelle dà un gruppo. Il suo nome è formato dalle cartelle unite da `_`, in minuscolo, per esempio `servers_web`. Un host è nel gruppo della propria cartella. I gruppi delle cartelle interne stanno dentro i gruppi delle cartelle esterne.
- Ogni host ha le variabili `ad_distinguished_name`, `ad_operating_system` e `ad_operating_system_version`. Ogni attributo aggiuntivo viene aggiunto come `ad_<nome>`.
- Gli host Windows ricevono variabili di connessione, secondo la tua scelta:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985` e `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` e `ansible_shell_type: cmd`.
  - **Non impostare**: nessuna variabile di connessione.
- L'origine non imposta l'account per accedere ai server. Ansible prende nome utente e password da **User Credentials** dell'inventario. Per WinRM, seleziona lì una chiave di tipo **Login with password**.

## Note {#notes}

- I controller di dominio vengono provati nell'ordine dell'elenco. Se uno non risponde, si usa il successivo.
- Se la sincronizzazione fallisce con «folder … had N computers and now has none», Semaphore non ha visto computer che vedeva prima. Controlla i diritti dell'account su quella cartella oppure rimuovi la cartella dall'origine. L'inventario resta com'era. Se i computer non ci sono davvero più, elimina la sorgente: i suoi host vengono rimossi con essa.
- Se il dominio rifiuta il nome utente o la password, le sincronizzazioni pianificate dell'origine si fermano, così l'account non viene bloccato. Correggi la chiave e fai clic su **Sync**. Dopo, la pianificazione riprende.

## Risoluzione dei problemi {#troubleshooting}

L'errore di una sincronizzazione indica il sintomo. La risposta completa del controller di dominio è nel log del server.

| Errore | Cosa fare |
| --- | --- |
| `the account is not allowed to sign in` | L'account ha una restrizione: gruppo Protected Users, orari di accesso o un elenco di computer consentiti. Usa un normale account di servizio. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Correggi l'account nel dominio. |
| `the certificate is not trusted` | Incolla il certificato radice dell'autorità di certificazione del dominio in **CA certificate (PEM)**. Su una macchina del dominio, `certutil -ca.cert root.cer` lo salva e `certutil -encode root.cer root.pem` lo converte in PEM. |
| `the certificate is issued for …`, `the certificate has no IP address` | Scrivi in **Domain controllers** il nome completo del controller di dominio, non il nome del dominio né un indirizzo IP. |
| `the certificate has expired or is not valid yet` | Controlla il certificato del controller di dominio e l'orologio del server Semaphore. |
| `the domain controller does not accept TLS` | Il controller di dominio non ha un certificato. Installane uno: la sorgente funziona solo su TLS. |
| `folder …: not found` | Controlla il percorso della cartella. |
| `no computers found` | Controlla le cartelle, il filtro e i diritti dell'account. Se i computer non ci sono davvero più, elimina la sorgente: i suoi host vengono rimossi con essa. |
| `folders … and … give one group …` | Due cartelle danno lo stesso nome di gruppo, per esempio `Web Servers` e `Web_Servers`. Rinomina una delle due nel dominio oppure indica nella sorgente solo le cartelle i cui nomi non coincidono. |
