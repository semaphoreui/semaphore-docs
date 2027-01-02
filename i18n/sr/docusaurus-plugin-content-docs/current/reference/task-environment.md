---
title: Promenljive okruženja zadatka
description: Sve promenljive okruženja koje Semaphore postavlja u procesu zadatka (Ansible, Terraform, Bash, Python, PowerShell), sa uslovom pod kojim je svaka prisutna.
---

# Promenljive okruženja zadatka

Ova stranica navodi promenljive koje Semaphore stavlja u okruženje procesa koji pokreće
za zadatak: `ansible-playbook`, `terraform` / `tofu` / `terragrunt` ili interpreter za Bash, Python ili
PowerShell. Važi podjednako za zadatke koji se izvršavaju na serveru i na udaljenom runneru:
udaljeni runner gradi isto okruženje iz sopstvenog procesa i sopstvenog
konfiguracionog fajla. Docker i Kubernetes executori runnera se razlikuju i navedeni su
[zasebno](#container-executors).

## Kako se gradi okruženje {#how-the-environment-is-built}

Proces zadatka **ne** nasleđuje okruženje Semaphore servera ili runnera.
Semaphore sastavlja okruženje ovim redosledom; kada se naziv ponovi, važi poslednja vrednost:

1. `PATH` procesa servera ili runnera, promenljive navedene u
   [`forwarded_env_vars`](/reference/configuration#tasks) kopirane iz tog procesa i
   vrednosti iz [`env_vars`](/reference/configuration#tasks). Pogledajte
   [Okruženje aplikacija](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` i, za Ansible, [podrazumevane vrednosti za Ansible](#ansible).
3. Promenljive zadatka: **Environment** [grupe promenljivih](/user-guide/environment) šablona,
   njene tajne tipa *promenljiva okruženja*, `SEMAPHORE_JWT`,
   [anketne promenljive](/user-guide/task-templates/survey-vars#pass-variable-as-target) čije je
   odredište *promenljiva okruženja*, a zatim promenljive specifične za aplikaciju i promenljive kredencijala navedene u nastavku.
4. Promenljive `SEMAPHORE_*` koje identifikuju zadatak, tok rada i tip šablona.

Stavka grupe promenljivih zato ima prednost nad `env_vars`, `HOME`, `PWD` i podrazumevanim vrednostima za Ansible
(tako se ponovo uključuje [provera SSH ključa hosta](/user-guide/apps/ansible#ssh-host-key-checking)),
ali ne i nad promenljivama koje Semaphore dodaje posle nje.

## Svaki zadatak {#every-task}

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `PATH` | `PATH` procesa servera ili runnera. | Uvek |
| `HOME` | Zavisi od [`home_dir_mode`](/reference/configuration#paths-and-storage): uz `template_dir` (podrazumevano) i `user_home` to je `HOME` procesa servera ili runnera; uz `project_home` direktorijum projekta `<tmp_path>/project_<project id>`. | Uvek |
| `PWD` | Radni direktorijum procesa: preuzeta radna kopija (checkout) repozitorijuma. Za Terraform, OpenTofu i Terragrunt direktorijum unutar radne kopije na koji šablon pokazuje; za Ansible radni direktorijum šablona, kada je zadat. | Uvek |
| `SEMAPHORE_PROJECT_ID` | ID projekta. | Uvek |
| `SEMAPHORE_TASK_ID` | ID zadatka. | Uvek |
| *Grupa promenljivih → Environment* | Svaki ključ kartice **Environment**, sa svojom vrednošću. | Šablon ima grupu promenljivih |
| *Grupa promenljivih → Secrets* | Svaka tajna tipa *promenljiva okruženja*, pod svojim nazivom. Tajne tipa *promenljiva* se umesto toga prosleđuju kao dodatne promenljive ili argumenti. | Šablon ima grupu promenljivih |
| *Anketna promenljiva* | Pod nazivom anketne promenljive; vrednost višestrukog izbora je JSON niz. | Anketna promenljiva sa odredištem *promenljiva okruženja* |
| `SEMAPHORE_JWT` | Token koji je potpisao server; pogledajte [JWT](/user-guide/task-templates/jwt). | U šablonu je uključeno izdavanje JWT-a |
| `SSH_AUTH_SOCK` | Soket SSH agenta koji drži SSH ključ inventara. | Inventar koristi pristupni ključ tipa SSH |
| `GIT_TERMINAL_PROMPT` | `0`: git ne uspeva umesto da traži kredencijale u terminalu. | Projekat ima mapiranja [konfiguracije hostova](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` sa opcijama ključa hosta i `-F <generated config>`, tako da git do mapiranog hosta dolazi sa mapiranim kredencijalom. | Projekat ima mapiranja konfiguracije hostova i konfiguracija je generisana |
| `GIT_CONFIG_PARAMETERS` | Zamene `url.<with credential>.insteadOf=<url>` za mapirane HTTP hostove. | Projekat ima mapiranja konfiguracije hostova koja prepisuju URL-ove |

## Tokovi rada <FeatureState feature="workflows" /> {#workflows}

Zadatak koji pokrene izvršavanje toka rada dobija i:

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID izvršavanja toka rada. | Zadatak pripada izvršavanju toka rada |
| `SEMAPHORE_WORKFLOW_ID` | ID toka rada. | Zadatak pripada izvršavanju toka rada |
| `SEMAPHORE_WORKFLOW_VERSION` | Verzija izvršavanja toka rada. | Izvršavanje ima verziju |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` je zadat |
| `SEMAPHORE_OUTPUTS_FILE` | Putanja fajla u koji zadatak upisuje svoje [izlaze](/user-guide/workflows#producing-outputs). | Lokalni executor uz workflow ili izlaze deklarisane u šablonu |
| `ANSIBLE_CALLBACK_PLUGINS` | Vrednost koju bi zadatak inače imao (iz grupe promenljivih ili `env_vars`, a u suprotnom podrazumevana putanja Ansible-a, sa direktorijumom `.ansible` zasebnim za svaki šablon u režimu `template_dir`) plus direktorijum callback dodatka koji `set_stats` pretvara u izlaze. | Lokalni executor uz workflow ili izlaze deklarisane u šablonu |

## Build i deploy šabloni {#build-and-deploy-templates}

Postavljaju se kada je tip šablona **Build** ili **Deploy**, za svaku aplikaciju:

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` ili `deploy`. | Tip šablona nije Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Verzija koju je proizveo build zadatak koji je pokrenuo ovaj zadatak. | Zadatak ima dolaznu verziju |
| `SEMAPHORE_TASK_TARGET_VERSION` | Verzija koju ovaj build proizvodi. | Build šablon |

## Detalji zadatka za Bash, Python i PowerShell {#task-details}

Shell aplikacije dobijaju detalje zadatka kao promenljive `SEMAPHORE_TASK_DETAILS_*`. Ansible umesto toga
dobija iste vrednosti kao dodatnu promenljivu `semaphore_vars.task_details` (pogledajte
[Build i deploy šabloni](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu i Terragrunt ne dobijaju ni jedno ni drugo.

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID zadatka. | Uvek |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Poruka uneta pri pokretanju zadatka. | Zadatak ima poruku |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login korisnika koji je pokrenuo zadatak. | Zadatak je pokrenuo korisnik (a ne raspored ili integracija) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` je zadat |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Heš commit-a preuzetog za zadatak. | Radna kopija repozitorijuma ima commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Poruka tog commit-a. | Radna kopija repozitorijuma ima commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID inventara, `0` kada ga šablon nema. | Uvek |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Naziv inventara. | Šablon ima inventar |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID repozitorijuma. | Uvek |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Naziv repozitorijuma. | Uvek |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` ili `deploy`. | Tip šablona nije Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | Isto kao `SEMAPHORE_TASK_INCOMING_VERSION`. | Zadatak ima dolaznu verziju |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | Isto kao `SEMAPHORE_TASK_TARGET_VERSION`. | Build šablon |

Vrednosti se pre postavljanja stavljaju pod navodnike po pravilima šela. Vrednost sastavljena samo od slova, cifara i
znakova `@ % + = : , . / -` stiže neizmenjena; svaka druga vrednost se stavlja pod jednostruke navodnike, pa poruka
`hello world` stiže kao `'hello world'`, a i URL sa znakom `?` stiže pod navodnicima.
Znakovi koji se ne mogu ispisati se uklanjaju. Uklonite navodnike ako vaša skripta poredi vrednost,
a ne samo je ispisuje.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` i `SEMAPHORE_TASK_TARGET_VERSION`
prisutne su za svaku aplikaciju; njihove kopije `SEMAPHORE_TASK_DETAILS_*` samo za shell aplikacije.

## Terraform, OpenTofu i Terragrunt {#terraform}

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: adresa stanja zadatka u [HTTP backend-u](/user-guide/apps/terraform/states) Semaphore-a. Alijas se generiše za svaki zadatak. | Uvek za ove aplikacije |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Ista adresa, za zaključavanje i otključavanje stanja. | Uključena je opcija **Zameni podešavanja backend-a** |

Tajne grupe promenljivih i anketne promenljive koje Terraform treba da pročita kao ulazne promenljive moraju
imati prefiks `TF_VAR_` u nazivu; pogledajte [Grupe promenljivih](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Promenljiva | Vrednost | Prisutna |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, da bi izlaz stizao u log zadatka čim se ispiše. | Uvek |
| `ANSIBLE_FORCE_COLOR` | `True`, da bi log zadržao boje i bez terminala. | Uvek |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Kako se provera uključuje, pogledajte u odeljku [Provera SSH ključa hosta](/user-guide/apps/ansible#ssh-host-key-checking). | Uvek |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, da paralelni zadaci ne bi delili `.ansible/`. | `home_dir_mode` je `template_dir` (podrazumevano) |
| `ANSIBLE_CALLBACK_PLUGINS` | Pogledajte [Tokovi rada](#workflows). | Lokalni executor uz workflow ili izlaze deklarisane u šablonu |

Promenljive grupe promenljivih izvoze se i za `ansible-galaxy` kada instalira
zahteve repozitorijuma.

## Kontejnerski executori <FeatureState feature="docker-executor" /> {#container-executors}

Docker i Kubernetes executori runnera pokreću aplikaciju unutar kontejnera, a
kontejner ne vidi `PATH`, `env_vars` ni `forwarded_env_vars` runnera.
Kontejner dobija:

| Promenljiva | Vrednost |
| --- | --- |
| `HOME` | Tačka montiranja radnog prostora (workspace) kontejnera. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` i `1`: izlaz u boji bez terminala. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, za Ansible zadatke. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, za Ansible zadatke koji instaliraju SSH ključ. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Kao za [svaki zadatak](#every-task) i [tokove rada](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Kao za [build i deploy šablone](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Kao za [shell aplikacije](#task-details). |
| `SEMAPHORE_JWT` | Kao za svaki zadatak. |
| `TF_HTTP_ADDRESS` | Kao za [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Kao za [Terraform](#terraform). |
| *Grupa promenljivih → Environment*, *Grupa promenljivih → Secrets* | Kao za svaki zadatak. |

`SEMAPHORE_OUTPUTS_FILE` se ne postavlja: ovi executori još ne proizvode izlaze tokova rada.

## Povezane stranice {#related-pages}

- [Zadaci](/user-guide/tasks#environment-variables): promenljive koje su potrebne većini skripti, sa primerom.
- [Build i deploy šabloni](/user-guide/task-templates/build-deploy): verzije i `semaphore_vars`.
- [Tokovi rada](/user-guide/workflows#environment-variables): izlazi i promenljive toka rada.
- [JWT](/user-guide/task-templates/jwt): zamena `SEMAPHORE_JWT` za tajne.
- [Grupe promenljivih](/user-guide/environment) i [Anketne promenljive](/user-guide/task-templates/survey-vars): promenljive koje sami definišete.
- [Promenljive okruženja](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` i `forwarded_env_vars`.
