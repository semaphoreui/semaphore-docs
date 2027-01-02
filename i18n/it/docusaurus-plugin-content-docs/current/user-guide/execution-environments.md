---
title: Ambienti di esecuzione
description: Descrivere un'immagine container una sola volta, con pull policy e credenziale del registry, ed eseguirvi i Task Template su Runner Docker e Kubernetes.
---

# Ambienti di esecuzione <FeatureState feature="execution-environments" />

Un ambiente di esecuzione è un'immagine container con gli strumenti necessari ai Task: una versione di Ansible, collection, un binario Terraform, pacchetti di sistema. L'immagine si descrive una sola volta nel Project, insieme alla pull policy e alla credenziale del suo registry, e si sceglie in qualsiasi template.

Gli ambienti si applicano ai Runner con l'[executor Docker o Kubernetes](/admin-guide/executors). Un Task con un ambiente non viene mai eseguito sul server o su un Runner con l'executor local: se non esiste un Runner adatto, fallisce con un messaggio che indica che cosa manca.

## Creare un ambiente {#create-an-environment}

Aprire **Execution Environments** nel menu del Project e fare clic su **New Environment**. È richiesto lo stesso permesso del [Key Store](/user-guide/key-store).

| Campo | Descrizione |
|---|---|
| **Name** | Univoco nel Project. |
| **Image** | Il riferimento completo dell'immagine, ad esempio `quay.io/ansible/awx-ee:24.6.1`. Preferire un tag di versione o un digest a `latest`: le esecuzioni restano riproducibili. |
| **Pull policy** | **Always**, **If not present**, **Never** oppure **As set on the runner**. Con Docker, `always` o `never` nella configurazione del Runner prevale sull'ambiente. |
| **Registry credential** | Una chiave di tipo **Login with password** per un'immagine privata. Lasciare vuoto per una pubblica. |

## Scegliere l'ambiente di un template {#choose-the-environment-of-a-template}

Il campo **Execution environment** di un [Task Template](/user-guide/task-templates) offre:

- **Default**: l'ambiente impostato come **Default execution environment** nelle [impostazioni del Project](/user-guide/projects/settings), se presente. I template degli agenti AI non usano quello predefinito, perché un agente ha bisogno del proprio comando nell'immagine.
- **Do not use**: il Task viene eseguito come configurato sul Runner, anche se il Project ha un ambiente predefinito.
- Uno degli ambienti del Project.

Un Task registra nome, immagine e pull policy al momento della creazione, quindi la modifica dell'ambiente non cambia i Task esistenti. Un ambiente non può essere eliminato finché un template lo usa o finché è quello predefinito del Project.

## Registry privati {#private-registries}

La credenziale viene decifrata sul server e inviata al Runner solo con i Task di questo ambiente. Con Docker viene usata per il pull stesso. Con Kubernetes il Runner crea un Secret di pull temporaneo e lo elimina dopo il Task. La password non viene scritta nel log del Task.

:::warning
Ogni ambiente con **If not present**, anche in altri Project, usa un'immagine già presente sull'host Docker senza verificare la credenziale. Su un Runner condiviso tra più Project, impostare la pull policy `always` nella configurazione del Runner.
:::

## Aggiornare dal campo Executor image {#upgrade-from-the-executor-image-field}

Le versioni precedenti conservavano l'immagine nel campo **Executor image** di un template. L'aggiornamento crea un ambiente per ogni immagine univoca di un Project e vi collega i template; il campo scompare dall'interfaccia e dall'API. Un template con un'immagine eseguito sul server o su un Runner local ignorava il campo; ora i suoi Task falliscono. Il log del server durante l'aggiornamento elenca ogni template convertito: scegliere **Do not use** in quelli che devono continuare a girare sull'host.

L'edizione open source non può eseguire Task in container. Dopo il passaggio da Pro a questa edizione, i Task con un ambiente falliscono invece di girare sull'host: scegliere **Do not use** nei loro template e svuotare **Default execution environment** nelle impostazioni del Project.
