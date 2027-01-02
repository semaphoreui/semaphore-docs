---
title: Umgebungsvariablen von Tasks
description: Jede Umgebungsvariable, die Semaphore im Prozess eines Tasks setzt (Ansible, Terraform, Bash, Python, PowerShell), mit der Bedingung, unter der sie vorhanden ist.
---

# Umgebungsvariablen von Tasks

Diese Seite listet die Variablen auf, die Semaphore in die Umgebung des Prozesses legt, den es
für einen Task startet: `ansible-playbook`, `terraform` / `tofu` / `terragrunt` oder den Bash-,
Python- oder PowerShell-Interpreter. Sie gilt gleichermaßen für Tasks, die auf dem Server
laufen, und für Tasks auf einem Remote-Runner: Ein Remote-Runner baut dieselbe Umgebung aus
seinem eigenen Prozess und seiner eigenen Konfigurationsdatei auf. Die Docker- und
Kubernetes-Executoren eines Runners weichen davon ab und sind
[gesondert](#container-executors) aufgeführt.

## Wie die Umgebung aufgebaut wird {#how-the-environment-is-built}

Der Task-Prozess erbt die Umgebung des Semaphore-Servers oder -Runners **nicht**.
Semaphore stellt die Umgebung in dieser Reihenfolge zusammen; wiederholt sich ein Name, gilt der letzte Wert:

1. `PATH` des Server- oder Runner-Prozesses, die in
   [`forwarded_env_vars`](/reference/configuration#tasks) genannten Variablen, die aus diesem
   Prozess kopiert werden, und die Werte von [`env_vars`](/reference/configuration#tasks). Siehe
   [Anwendungsumgebung für Apps](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` und, für Ansible, die [Ansible-Standardwerte](#ansible).
3. Die Variablen des Tasks: das **Environment** der [Variablengruppe](/user-guide/environment) des Templates,
   ihre Secrets vom Typ *Umgebungsvariable*, `SEMAPHORE_JWT`,
   [Survey-Variablen](/user-guide/task-templates/survey-vars#pass-variable-as-target), deren
   Ziel *Umgebungsvariable* ist, und danach die app-spezifischen Variablen und die Variablen für
   Zugangsdaten weiter unten.
4. Die `SEMAPHORE_*`-Variablen, die den Task, den Workflow und den Template-Typ kennzeichnen.

Ein Eintrag einer Variablengruppe überschreibt daher `env_vars`, `HOME`, `PWD` und die Ansible-Standardwerte
(so wird die [Prüfung der SSH-Hostschlüssel](/user-guide/apps/ansible#ssh-host-key-checking) wieder eingeschaltet),
nicht aber die Variablen, die Semaphore danach hinzufügt.

## Jeder Task {#every-task}

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `PATH` | `PATH` des Server- oder Runner-Prozesses. | Immer |
| `HOME` | Hängt von [`home_dir_mode`](/reference/configuration#paths-and-storage) ab: bei `template_dir` (Standard) und `user_home` das `HOME` des Server- oder Runner-Prozesses; bei `project_home` das Projektverzeichnis `<tmp_path>/project_<project id>`. | Immer |
| `PWD` | Arbeitsverzeichnis des Prozesses: der Checkout des Repositorys. Bei Terraform, OpenTofu und Terragrunt das Verzeichnis innerhalb des Checkouts, auf das das Template zeigt; bei Ansible das Arbeitsverzeichnis des Templates, sofern eines gesetzt ist. | Immer |
| `SEMAPHORE_PROJECT_ID` | ID des Projekts. | Immer |
| `SEMAPHORE_TASK_ID` | ID des Tasks. | Immer |
| *Variablengruppe → Environment* | Jeder Schlüssel des Tabs **Environment** mit seinem Wert. | Template hat eine Variablengruppe |
| *Variablengruppe → Secrets* | Jedes Secret vom Typ *Umgebungsvariable*, unter seinem Namen. Secrets vom Typ *Variable* werden stattdessen als Extra-Variablen oder Argumente übergeben. | Template hat eine Variablengruppe |
| *Survey-Variable* | Unter dem Namen der Survey-Variable; ein Wert mit Mehrfachauswahl ist ein JSON-Array. | Survey-Variable mit dem Ziel *Umgebungsvariable* |
| `SEMAPHORE_JWT` | Vom Server signiertes Token; siehe [JWT](/user-guide/task-templates/jwt). | JWT-Ausstellung im Template aktiviert |
| `SSH_AUTH_SOCK` | Socket des SSH-Agenten, der den SSH-Schlüssel des Inventory hält. | Inventory verwendet einen Zugangsschlüssel vom Typ SSH |
| `GIT_TERMINAL_PROMPT` | `0`: git schlägt fehl, statt in einem Terminal nach Zugangsdaten zu fragen. | Projekt hat Zuordnungen in der [Host-Konfiguration](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` mit den Hostschlüssel-Optionen und `-F <generated config>`, damit git einen zugeordneten Host mit den zugeordneten Zugangsdaten erreicht. | Projekt hat Zuordnungen in der Host-Konfiguration und eine Konfiguration wurde erzeugt |
| `GIT_CONFIG_PARAMETERS` | Umschreibungen der Form `url.<with credential>.insteadOf=<url>` für die zugeordneten HTTP-Hosts. | Projekt hat Zuordnungen in der Host-Konfiguration, die URLs umschreiben |

## Workflows <FeatureState feature="workflows" /> {#workflows}

Ein Task, der von einem Workflow-Lauf gestartet wurde, erhält außerdem:

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID des Workflow-Laufs. | Task gehört zu einem Workflow-Lauf |
| `SEMAPHORE_WORKFLOW_ID` | ID des Workflows. | Task gehört zu einem Workflow-Lauf |
| `SEMAPHORE_WORKFLOW_VERSION` | Version des Workflow-Laufs. | Der Lauf hat eine Version |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` ist gesetzt |
| `SEMAPHORE_OUTPUTS_FILE` | Pfad der Datei, in die der Task seine [Outputs](/user-guide/workflows#producing-outputs) schreibt. | Lokaler Executor mit Workflow oder im Template deklarierten Outputs |
| `ANSIBLE_CALLBACK_PLUGINS` | Der Wert, den der Task ohnehin gehabt hätte (aus einer Variablengruppe oder `env_vars`, sonst der Standardpfad von Ansible, im Modus `template_dir` mit dem `.ansible` des jeweiligen Templates), plus das Verzeichnis des Callback-Plugins, das `set_stats` in Outputs umwandelt. | Lokaler Executor mit Workflow oder im Template deklarierten Outputs |

## Build- und Deploy-Templates {#build-and-deploy-templates}

Gesetzt, wenn der Template-Typ **Build** oder **Deploy** ist, für jede App:

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` oder `deploy`. | Template-Typ ist nicht Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Version, die der Build-Task erzeugt hat, der diesen Task ausgelöst hat. | Der Task hat eine eingehende Version |
| `SEMAPHORE_TASK_TARGET_VERSION` | Version, die dieser Build erzeugt. | Build-Template |

## Task-Details für Bash, Python und PowerShell {#task-details}

Die Shell-Apps erhalten die Task-Details als Variablen `SEMAPHORE_TASK_DETAILS_*`. Ansible erhält
dieselben Werte stattdessen als Extra-Variable `semaphore_vars.task_details` (siehe
[Build- und Deploy-Templates](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu und Terragrunt erhalten keines von beiden.

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID des Tasks. | Immer |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Nachricht, die beim Start des Tasks eingegeben wurde. | Der Task hat eine Nachricht |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login des Benutzers, der den Task gestartet hat. | Der Task wurde von einem Benutzer gestartet (nicht von einem Zeitplan oder einer Integration) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` ist gesetzt |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Hash des Commits, der für den Task ausgecheckt wurde. | Der Checkout des Repositorys hat einen Commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Nachricht dieses Commits. | Der Checkout des Repositorys hat einen Commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID des Inventory, `0`, wenn das Template keines hat. | Immer |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Name des Inventory. | Template hat ein Inventory |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID des Repositorys. | Immer |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Name des Repositorys. | Immer |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` oder `deploy`. | Template-Typ ist nicht Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | Wie `SEMAPHORE_TASK_INCOMING_VERSION`. | Der Task hat eine eingehende Version |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | Wie `SEMAPHORE_TASK_TARGET_VERSION`. | Build-Template |

Die Werte werden vor dem Setzen für die Shell maskiert (Shell-Quoting). Ein Wert, der
nur aus Buchstaben, Ziffern und `@ % + = : , . / -` besteht, kommt unverändert an; jeder andere Wert
wird in einfache Anführungszeichen eingeschlossen, sodass die Nachricht `hello world` als
`'hello world'` ankommt und auch eine URL mit einem `?` in Anführungszeichen steht.
Nicht druckbare Zeichen werden entfernt. Entfernen Sie die Anführungszeichen, wenn Ihr Skript den
Wert vergleicht, statt ihn nur auszugeben.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` und `SEMAPHORE_TASK_TARGET_VERSION`
sind für jede App vorhanden; ihre Kopien `SEMAPHORE_TASK_DETAILS_*` nur für die Shell-Apps.

## Terraform, OpenTofu und Terragrunt {#terraform}

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: die Adresse des State des Tasks im [HTTP-Backend](/user-guide/apps/terraform/states) von Semaphore. Der Alias wird für jeden Task erzeugt. | Immer für diese Apps |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Dieselbe Adresse, zum Sperren und Entsperren des State. | **Backend-Einstellungen überschreiben** ist aktiviert |

Secrets einer Variablengruppe und Survey-Variablen, die Terraform als Eingabevariablen lesen soll,
brauchen das Präfix `TF_VAR_` im Namen; siehe [Variablengruppen](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Variable | Wert | Vorhanden |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, damit die Ausgabe das Task-Protokoll erreicht, sobald sie geschrieben wird. | Immer |
| `ANSIBLE_FORCE_COLOR` | `True`, damit das Protokoll auch ohne Terminal seine Farben behält. | Immer |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Wie Sie die Prüfung einschalten, steht unter [Prüfung der SSH-Hostschlüssel](/user-guide/apps/ansible#ssh-host-key-checking). | Immer |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, damit sich parallele Tasks `.ansible/` nicht teilen. | `home_dir_mode` ist `template_dir` (Standard) |
| `ANSIBLE_CALLBACK_PLUGINS` | Siehe [Workflows](#workflows). | Lokaler Executor mit Workflow oder im Template deklarierten Outputs |

Die Variablen der Variablengruppe werden auch an `ansible-galaxy` exportiert, wenn es die
Requirements des Repositorys installiert.

## Container-Executoren <FeatureState feature="docker-executor" /> {#container-executors}

Die Docker- und Kubernetes-Executoren eines Runners starten die App in einem Container, und
der Container sieht weder `PATH` noch `env_vars` oder `forwarded_env_vars` des Runners. Der
Container erhält:

| Variable | Wert |
| --- | --- |
| `HOME` | Der Workspace-Mount des Containers. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` und `1`: farbige Ausgabe ohne Terminal. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, für Ansible-Tasks. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, für Ansible-Tasks, die einen SSH-Schlüssel installieren. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Wie bei [jedem Task](#every-task) und bei [Workflows](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Wie bei [Build- und Deploy-Templates](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Wie bei den [Shell-Apps](#task-details). |
| `SEMAPHORE_JWT` | Wie bei jedem Task. |
| `TF_HTTP_ADDRESS` | Wie bei [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Wie bei [Terraform](#terraform). |
| *Variablengruppe → Environment*, *Variablengruppe → Secrets* | Wie bei jedem Task. |

`SEMAPHORE_OUTPUTS_FILE` wird nicht gesetzt: Diese Executoren erzeugen noch keine Workflow-Outputs.

## Verwandte Seiten {#related-pages}

- [Tasks](/user-guide/tasks#environment-variables): die Variablen, die die meisten Skripte brauchen, mit einem Beispiel.
- [Build- und Deploy-Templates](/user-guide/task-templates/build-deploy): Versionen und `semaphore_vars`.
- [Workflows](/user-guide/workflows#environment-variables): Outputs und die Workflow-Variablen.
- [JWT](/user-guide/task-templates/jwt): `SEMAPHORE_JWT` gegen Secrets eintauschen.
- [Variablengruppen](/user-guide/environment) und [Survey-Variablen](/user-guide/task-templates/survey-vars): die Variablen, die Sie selbst definieren.
- [Umgebungsvariablen](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` und `forwarded_env_vars`.
