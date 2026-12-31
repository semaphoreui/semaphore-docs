---
title: Variabili d'ambiente dei task
description: Ogni variabile d'ambiente che Semaphore imposta nel processo di un task (Ansible, Terraform, Bash, Python, PowerShell), con la condizione in cui è presente.
---

# Variabili d'ambiente dei task

Questa pagina elenca le variabili che Semaphore inserisce nell'ambiente del processo avviato
per un task: `ansible-playbook`, `terraform` / `tofu` / `terragrunt`, oppure l'interprete Bash, Python o
PowerShell. Vale allo stesso modo per i task eseguiti sul server e per quelli eseguiti su un runner
remoto: un runner remoto costruisce lo stesso ambiente a partire dal proprio processo e dal proprio
file di configurazione. Gli executor Docker e Kubernetes di un runner si comportano diversamente e sono
elencati [a parte](#container-executors).

## Come viene costruito l'ambiente {#how-the-environment-is-built}

Il processo del task **non** eredita l'ambiente del server o del runner Semaphore.
Semaphore compone l'ambiente in quest'ordine; quando un nome si ripete, vince l'ultimo valore:

1. Il `PATH` del processo del server o del runner, le variabili indicate in
   [`forwarded_env_vars`](/reference/configuration#tasks) copiate da quel processo e i
   valori di [`env_vars`](/reference/configuration#tasks). Vedi
   [Ambiente applicativo per le app](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` e, per Ansible, i [valori predefiniti di Ansible](#ansible).
3. Le variabili del task: l'**Environment** del [Variable Group](/user-guide/environment) del template,
   i suoi segreti di tipo *variabile d'ambiente*, `SEMAPHORE_JWT`, le
   [variabili survey](/user-guide/task-templates/survey-vars#pass-variable-as-target) la cui
   destinazione è *variabile d'ambiente*, poi le variabili specifiche dell'app e quelle delle credenziali descritte più sotto.
4. Le variabili `SEMAPHORE_*` che identificano il task, il workflow e il tipo di template.

Una voce di un Variable Group sovrascrive quindi `env_vars`, `HOME`, `PWD` e i valori predefiniti di Ansible
(è così che si riattiva il [controllo delle chiavi host SSH](/user-guide/apps/ansible#ssh-host-key-checking)),
ma non le variabili che Semaphore aggiunge dopo.

## Ogni task {#every-task}

| Variabile | Valore | Presente |
| --- | --- | --- |
| `PATH` | Il `PATH` del processo del server o del runner. | Sempre |
| `HOME` | Dipende da [`home_dir_mode`](/reference/configuration#paths-and-storage): con `template_dir` (predefinito) e `user_home` è la `HOME` del processo del server o del runner; con `project_home` è la directory del progetto `<tmp_path>/project_<project id>`. | Sempre |
| `PWD` | Directory di lavoro del processo: il checkout del repository. Per Terraform, OpenTofu e Terragrunt è la directory a cui punta il template all'interno del checkout; per Ansible è la directory di lavoro del template, quando è impostata. | Sempre |
| `SEMAPHORE_PROJECT_ID` | ID del progetto. | Sempre |
| `SEMAPHORE_TASK_ID` | ID del task. | Sempre |
| *Variable Group → Environment* | Ogni chiave della scheda **Environment**, con il relativo valore. | Il template ha un Variable Group |
| *Variable Group → Secrets* | Ogni segreto di tipo *variabile d'ambiente*, con il proprio nome. I segreti di tipo *variabile* vengono invece passati come variabili extra o come argomenti. | Il template ha un Variable Group |
| *Variabile survey* | Con il nome della variabile survey; un valore a selezione multipla è un array JSON. | Variabile survey con destinazione *variabile d'ambiente* |
| `SEMAPHORE_JWT` | Token firmato dal server; vedi [JWT](/user-guide/task-templates/jwt). | Emissione del JWT abilitata nel template |
| `SSH_AUTH_SOCK` | Socket dell'agente SSH che custodisce la chiave SSH dell'inventario. | L'inventario usa una chiave di accesso di tipo SSH |
| `GIT_TERMINAL_PROMPT` | `0`: git fallisce invece di chiedere le credenziali su un terminale. | Il progetto ha mappature di [configurazione host](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` con le opzioni per le chiavi host e `-F <generated config>`, così git raggiunge un host mappato con la credenziale associata. | Il progetto ha mappature di configurazione host ed è stato generato un file di configurazione |
| `GIT_CONFIG_PARAMETERS` | Riscritture `url.<with credential>.insteadOf=<url>` per gli host HTTP mappati. | Il progetto ha mappature di configurazione host che riscrivono gli URL |

## Workflow <FeatureState feature="workflows" /> {#workflows}

Un task avviato dall'esecuzione di un workflow riceve inoltre:

| Variabile | Valore | Presente |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID dell'esecuzione del workflow. | Il task appartiene all'esecuzione di un workflow |
| `SEMAPHORE_WORKFLOW_ID` | ID del workflow. | Il task appartiene all'esecuzione di un workflow |
| `SEMAPHORE_WORKFLOW_VERSION` | Versione dell'esecuzione del workflow. | L'esecuzione ha una versione |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` è impostato |
| `SEMAPHORE_OUTPUTS_FILE` | Percorso del file in cui il task scrive i propri [output](/user-guide/workflows#producing-outputs). | Il task appartiene all'esecuzione di un workflow; non impostata dagli executor Docker e Kubernetes |
| `ANSIBLE_CALLBACK_PLUGINS` | Il valore che il task avrebbe avuto (da un Variable Group o da `env_vars`, altrimenti il percorso predefinito di Ansible, con la `.ansible` specifica del template in modalità `template_dir`) più la directory del plugin di callback che trasforma `set_stats` in output. | Task Ansible che appartiene all'esecuzione di un workflow |

## Template di build e deploy {#build-and-deploy-templates}

Impostate quando il tipo di template è **Build** o **Deploy**, per ogni app:

| Variabile | Valore | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` o `deploy`. | Il tipo di template non è Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Versione prodotta dal task di build che ha attivato questo task. | Il task ha una versione in ingresso |
| `SEMAPHORE_TASK_TARGET_VERSION` | Versione prodotta da questa build. | Template di build |

## Dettagli del task per Bash, Python e PowerShell {#task-details}

Le app di shell ricevono i dettagli del task come variabili `SEMAPHORE_TASK_DETAILS_*`. Ansible riceve
invece gli stessi valori nella variabile extra `semaphore_vars.task_details` (vedi
[Task Template di build e deploy](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu e Terragrunt non ricevono né le une né l'altra.

| Variabile | Valore | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID del task. | Sempre |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Messaggio inserito all'avvio del task. | Il task ha un messaggio |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login dell'utente che ha avviato il task. | Il task è stato avviato da un utente (non da una pianificazione o da un'integrazione) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` è impostato |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Hash del commit di cui è stato eseguito il checkout per il task. | Il checkout del repository ha un commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Messaggio di quel commit. | Il checkout del repository ha un commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID dell'inventario, `0` quando il template non ne ha uno. | Sempre |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Nome dell'inventario. | Il template ha un inventario |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID del repository. | Sempre |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Nome del repository. | Sempre |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` o `deploy`. | Il tipo di template non è Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | Uguale a `SEMAPHORE_TASK_INCOMING_VERSION`. | Il task ha una versione in ingresso |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | Uguale a `SEMAPHORE_TASK_TARGET_VERSION`. | Template di build |

Prima di essere impostati, i valori vengono sottoposti al quoting della shell. Un valore composto solo da lettere, cifre e
`@ % + = : , . / -` arriva così com'è; ogni altro valore viene racchiuso tra apici singoli, quindi il messaggio
`hello world` arriva come `'hello world'` e anche un URL con un `?` arriva tra apici.
I caratteri non stampabili vengono rimossi. Rimuovi gli apici se il tuo script confronta il valore
anziché limitarsi a stamparlo.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` e `SEMAPHORE_TASK_TARGET_VERSION`
sono presenti per ogni app; le loro copie `SEMAPHORE_TASK_DETAILS_*` solo per le app di shell.

## Terraform, OpenTofu e Terragrunt {#terraform}

| Variabile | Valore | Presente |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: l'indirizzo dello stato del task nel [backend HTTP](/user-guide/apps/terraform/states) di Semaphore. L'alias viene generato per ogni task. | Sempre per queste app |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Lo stesso indirizzo, per bloccare e sbloccare lo stato. | **Sovrascrivi impostazioni del backend** è attivo |

I segreti dei Variable Group e le variabili survey che Terraform deve leggere come variabili di input richiedono
il prefisso `TF_VAR_` nel nome; vedi [Variable Group](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Variabile | Valore | Presente |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, così l'output raggiunge il log del task man mano che viene scritto. | Sempre |
| `ANSIBLE_FORCE_COLOR` | `True`, così il log mantiene i colori anche senza un terminale. | Sempre |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Per attivare il controllo, vedi [Controllo delle chiavi host SSH](/user-guide/apps/ansible#ssh-host-key-checking). | Sempre |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, così i task paralleli non condividono `.ansible/`. | `home_dir_mode` è `template_dir` (predefinito) |
| `ANSIBLE_CALLBACK_PLUGINS` | Vedi [Workflow](#workflows). | Task Ansible nell'esecuzione di un workflow |

Le variabili del Variable Group vengono esportate anche per `ansible-galaxy` quando installa
i requisiti del repository.

## Executor a container <FeatureState feature="docker-executor" /> {#container-executors}

Gli executor Docker e Kubernetes di un runner avviano l'app all'interno di un container, e
il container non vede `PATH`, `env_vars` né `forwarded_env_vars` del runner. Il
container riceve:

| Variabile | Valore |
| --- | --- |
| `HOME` | Il punto di mount del workspace nel container. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` e `1`: output a colori senza un terminale. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, per i task Ansible. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, per i task Ansible che installano una chiave SSH. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Come per [ogni task](#every-task) e per i [workflow](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Come per i [template di build e deploy](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Come per le [app di shell](#task-details). |
| `SEMAPHORE_JWT` | Come per ogni task. |
| `TF_HTTP_ADDRESS` | Come per [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Come per [Terraform](#terraform). |
| *Variable Group → Environment*, *Variable Group → Secrets* | Come per ogni task. |

`SEMAPHORE_OUTPUTS_FILE` non è impostata: questi executor non producono ancora gli output dei workflow.

## Pagine correlate {#related-pages}

- [Task](/user-guide/tasks#environment-variables): le variabili che servono alla maggior parte degli script, con un esempio.
- [Task Template di build e deploy](/user-guide/task-templates/build-deploy): le versioni e `semaphore_vars`.
- [Workflow](/user-guide/workflows#environment-variables): gli output e le variabili dei workflow.
- [JWT](/user-guide/task-templates/jwt): scambiare `SEMAPHORE_JWT` con i segreti.
- [Variable Group](/user-guide/environment) e [Variabili survey](/user-guide/task-templates/survey-vars): le variabili che definisci tu.
- [Variabili d'ambiente](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` e `forwarded_env_vars`.
