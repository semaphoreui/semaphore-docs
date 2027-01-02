---
title: Переменные окружения задачи
description: Все переменные окружения, которые Semaphore задаёт в процессе задачи (Ansible, Terraform, Bash, Python, PowerShell), и условие, при котором каждая из них присутствует.
---

# Переменные окружения задачи

На этой странице перечислены переменные, которые Semaphore помещает в окружение процесса,
запускаемого для задачи: `ansible-playbook`, `terraform` / `tofu` / `terragrunt` либо интерпретатора
Bash, Python или PowerShell. Она относится и к задачам, которые выполняются на сервере, и к задачам
на удалённом раннере: удалённый раннер собирает такое же окружение из собственного процесса и
собственного файла конфигурации. Исполнители Docker и Kubernetes раннера работают иначе и описаны
[отдельно](#container-executors).

## Как собирается окружение {#how-the-environment-is-built}

Процесс задачи **не** наследует окружение сервера или раннера Semaphore.
Semaphore собирает окружение в следующем порядке; если имя повторяется, действует последнее значение:

1. `PATH` процесса сервера или раннера, переменные, перечисленные в
   [`forwarded_env_vars`](/reference/configuration#tasks) и скопированные из этого процесса, и
   значения [`env_vars`](/reference/configuration#tasks). См.
   [Окружение приложений](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` и, для Ansible, [значения по умолчанию для Ansible](#ansible).
3. Переменные задачи: вкладка **Environment** [группы переменных](/user-guide/environment) шаблона,
   её секреты типа *Environment variable*, `SEMAPHORE_JWT`,
   [survey-переменные](/user-guide/task-templates/survey-vars#pass-variable-as-target) с целью
   *Environment variable*, затем перечисленные ниже переменные приложений и учётных данных.
4. Переменные `SEMAPHORE_*`, которые идентифицируют задачу, рабочий процесс и тип шаблона.

Поэтому запись группы переменных переопределяет `env_vars`, `HOME`, `PWD` и значения по умолчанию
для Ansible (так снова включают
[проверку SSH-ключей хостов](/user-guide/apps/ansible#ssh-host-key-checking)), но не переменные, которые Semaphore добавляет после неё.

## Каждая задача {#every-task}

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `PATH` | `PATH` процесса сервера или раннера. | Всегда |
| `HOME` | Зависит от [`home_dir_mode`](/reference/configuration#paths-and-storage): при `template_dir` (по умолчанию) и `user_home` — `HOME` процесса сервера или раннера; при `project_home` — каталог проекта `<tmp_path>/project_<project id>`. | Всегда |
| `PWD` | Рабочий каталог процесса: рабочая копия репозитория. Для Terraform, OpenTofu и Terragrunt — каталог внутри рабочей копии, на который указывает шаблон; для Ansible — рабочий каталог шаблона, если он задан. | Всегда |
| `SEMAPHORE_PROJECT_ID` | ID проекта. | Всегда |
| `SEMAPHORE_TASK_ID` | ID задачи. | Всегда |
| *Variable Group → Environment* | Каждый ключ вкладки **Environment** с его значением. | У шаблона есть группа переменных |
| *Variable Group → Secrets* | Каждый секрет типа *Environment variable* под своим именем. Секреты типа *Variable* передаются иначе — как дополнительные переменные или аргументы. | У шаблона есть группа переменных |
| *Survey-переменная* | Под именем survey-переменной; значение с множественным выбором — это JSON-массив. | Survey-переменная с целью *Environment variable* |
| `SEMAPHORE_JWT` | Токен, подписанный сервером; см. [JWT](/user-guide/task-templates/jwt). | В шаблоне включён выпуск JWT |
| `SSH_AUTH_SOCK` | Сокет SSH-агента, в котором хранится SSH-ключ инвентаря. | Инвентарь использует ключ доступа типа SSH |
| `GIT_TERMINAL_PROMPT` | `0`: git завершается с ошибкой, а не запрашивает учётные данные в терминале. | В проекте есть сопоставления [конфигурации хостов](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` с опциями проверки ключей хостов и `-F <generated config>`, чтобы git обращался к сопоставленному хосту с сопоставленными учётными данными. | В проекте есть сопоставления конфигурации хостов, и конфигурация была сгенерирована |
| `GIT_CONFIG_PARAMETERS` | Правила замены `url.<with credential>.insteadOf=<url>` для сопоставленных HTTP-хостов. | В проекте есть сопоставления конфигурации хостов, которые заменяют URL |

## Рабочие процессы <FeatureState feature="workflows" /> {#workflows}

Задача, запущенная запуском рабочего процесса, также получает:

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID запуска рабочего процесса. | Задача принадлежит запуску рабочего процесса |
| `SEMAPHORE_WORKFLOW_ID` | ID рабочего процесса. | Задача принадлежит запуску рабочего процесса |
| `SEMAPHORE_WORKFLOW_VERSION` | Версия запуска рабочего процесса. | У запуска есть версия |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | Задан `web_host` |
| `SEMAPHORE_OUTPUTS_FILE` | Путь к файлу, в который задача записывает свои [выходные данные](/user-guide/workflows#producing-outputs). | Локальный исполнитель, запуск в рабочем процессе или шаблон с объявленными выходными данными |
| `ANSIBLE_CALLBACK_PLUGINS` | Значение, которое было бы у задачи и так (из группы переменных или `env_vars`, иначе путь Ansible по умолчанию, в режиме `template_dir` — с `.ansible` отдельного шаблона), плюс каталог callback-плагина, который превращает `set_stats` в выходные данные. | Локальный исполнитель, запуск в рабочем процессе или шаблон с объявленными выходными данными |

## Шаблоны сборки и развёртывания {#build-and-deploy-templates}

Задаются для любого приложения, если тип шаблона — **Build** или **Deploy**:

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` или `deploy`. | Тип шаблона — не Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Версия, созданная задачей сборки, которая запустила эту задачу. | У задачи есть входящая версия |
| `SEMAPHORE_TASK_TARGET_VERSION` | Версия, которую создаёт эта сборка. | Шаблон сборки |

## Сведения о задаче для Bash, Python и PowerShell {#task-details}

Shell-приложения получают сведения о задаче в переменных `SEMAPHORE_TASK_DETAILS_*`. Ansible вместо
этого получает те же значения в дополнительной переменной `semaphore_vars.task_details` (см.
[Шаблоны сборки и развёртывания](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu и Terragrunt не получают ни того, ни другого.

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID задачи. | Всегда |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Сообщение, введённое при запуске задачи. | У задачи есть сообщение |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Логин пользователя, запустившего задачу. | Задачу запустил пользователь (а не расписание или интеграция) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | Задан `web_host` |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Хеш коммита, извлечённого для задачи. | У рабочей копии репозитория есть коммит |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Сообщение этого коммита. | У рабочей копии репозитория есть коммит |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID инвентаря; `0`, если у шаблона его нет. | Всегда |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Имя инвентаря. | У шаблона есть инвентарь |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID репозитория. | Всегда |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Имя репозитория. | Всегда |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` или `deploy`. | Тип шаблона — не Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | То же, что `SEMAPHORE_TASK_INCOMING_VERSION`. | У задачи есть входящая версия |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | То же, что `SEMAPHORE_TASK_TARGET_VERSION`. | Шаблон сборки |

Перед установкой значения экранируются по правилам командной оболочки. Значение, состоящее только
из букв, цифр и символов `@ % + = : , . / -`, передаётся как есть; любое другое заключается в одинарные
кавычки, поэтому сообщение `hello world` приходит как `'hello world'`, и URL с `?` тоже приходит в кавычках.
Непечатаемые символы удаляются. Если скрипт сравнивает значение, а не просто выводит его,
уберите кавычки.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` и `SEMAPHORE_TASK_TARGET_VERSION`
присутствуют для любого приложения; их копии `SEMAPHORE_TASK_DETAILS_*` — только для shell-приложений.

## Terraform, OpenTofu и Terragrunt {#terraform}

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: адрес состояния задачи в [HTTP-бэкенде](/user-guide/apps/terraform/states) Semaphore. Псевдоним генерируется для каждой задачи. | Всегда для этих приложений |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Тот же адрес, для блокировки и разблокировки состояния. | Включена опция **Переопределить настройки бэкенда** |

Секретам группы переменных и survey-переменным, которые Terraform должен читать как входные
переменные, нужен префикс `TF_VAR_` в имени; см. [Группы переменных](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Переменная | Значение | Присутствует |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, чтобы вывод попадал в лог задачи по мере записи. | Всегда |
| `ANSIBLE_FORCE_COLOR` | `True`, чтобы лог сохранял цвета без терминала. | Всегда |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Как включить проверку — в разделе [Проверка SSH-ключей хостов](/user-guide/apps/ansible#ssh-host-key-checking). | Всегда |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, чтобы параллельные задачи не делили один `.ansible/`. | `home_dir_mode` равен `template_dir` (по умолчанию) |
| `ANSIBLE_CALLBACK_PLUGINS` | См. [Рабочие процессы](#workflows). | Локальный исполнитель, запуск в рабочем процессе или шаблон с объявленными выходными данными |

Переменные группы переменных также передаются `ansible-galaxy`, когда он устанавливает
зависимости репозитория.

## Контейнерные исполнители <FeatureState feature="docker-executor" /> {#container-executors}

Исполнители Docker и Kubernetes раннера запускают приложение внутри контейнера, и
контейнер не видит `PATH`, `env_vars` и `forwarded_env_vars` раннера.
Контейнер получает:

| Переменная | Значение |
| --- | --- |
| `HOME` | Точка монтирования рабочего пространства контейнера. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` и `1`: цветной вывод без терминала. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, для задач Ansible. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, для задач Ansible, которые устанавливают SSH-ключ. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Как для [каждой задачи](#every-task) и [рабочих процессов](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Как для [шаблонов сборки и развёртывания](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Как для [shell-приложений](#task-details). |
| `SEMAPHORE_JWT` | Как для каждой задачи. |
| `TF_HTTP_ADDRESS` | Как для [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Как для [Terraform](#terraform). |
| *Variable Group → Environment*, *Variable Group → Secrets* | Как для каждой задачи. |

`SEMAPHORE_OUTPUTS_FILE` не задаётся: эти исполнители пока не формируют выходные данные рабочих процессов.

## Связанные страницы {#related-pages}

- [Задачи](/user-guide/tasks#environment-variables): переменные, которые нужны большинству скриптов, с примером.
- [Шаблоны сборки и развёртывания](/user-guide/task-templates/build-deploy): версии и `semaphore_vars`.
- [Рабочие процессы](/user-guide/workflows#environment-variables): выходные данные и переменные рабочего процесса.
- [JWT](/user-guide/task-templates/jwt): обмен `SEMAPHORE_JWT` на секреты.
- [Группы переменных](/user-guide/environment) и [Survey-переменные](/user-guide/task-templates/survey-vars): переменные, которые вы определяете сами.
- [Переменные окружения](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` и `forwarded_env_vars`.
