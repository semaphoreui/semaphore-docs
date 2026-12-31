---
title: Variables de entorno de la tarea
description: Cada variable de entorno que Semaphore establece en el proceso de una tarea (Ansible, Terraform, Bash, Python, PowerShell), con la condición bajo la cual está presente.
---

# Variables de entorno de la tarea

Esta página enumera las variables que Semaphore pone en el entorno del proceso que inicia
para una tarea: `ansible-playbook`, `terraform` / `tofu` / `terragrunt`, o el intérprete de Bash,
Python o PowerShell. Se aplica por igual a las tareas que se ejecutan en el servidor y a las que
se ejecutan en un runner remoto: un runner remoto construye el mismo entorno a partir de su propio
proceso y de su propio archivo de configuración. Los ejecutores de Docker y Kubernetes de un runner
son distintos y se describen [por separado](#container-executors).

## Cómo se construye el entorno {#how-the-environment-is-built}

El proceso de la tarea **no** hereda el entorno del servidor ni del runner de Semaphore.
Semaphore compone el entorno en este orden; cuando un nombre se repite, prevalece el último valor:

1. El `PATH` del proceso del servidor o del runner, las variables nombradas en
   [`forwarded_env_vars`](/reference/configuration#tasks) copiadas de ese proceso y los
   valores de [`env_vars`](/reference/configuration#tasks). Consulte
   [Entorno de ejecución para las aplicaciones](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` y, para Ansible, los [valores predeterminados de Ansible](#ansible).
3. Las variables de la tarea: el **Entorno** del [grupo de variables](/user-guide/environment) de la plantilla,
   sus secretos de tipo *variable de entorno*, `SEMAPHORE_JWT`, las
   [variables de encuesta](/user-guide/task-templates/survey-vars#pass-variable-as-target) cuyo
   destino es *variable de entorno* y, después, las variables específicas de la app y de las credenciales que se describen más abajo.
4. Las variables `SEMAPHORE_*` que identifican la tarea, el flujo de trabajo y el tipo de plantilla.

Por tanto, una entrada de un grupo de variables sobrescribe `env_vars`, `HOME`, `PWD` y los valores
predeterminados de Ansible (así se vuelve a activar la
[comprobación de claves de host SSH](/user-guide/apps/ansible#ssh-host-key-checking)), pero no las variables que Semaphore añade después.

## Todas las tareas {#every-task}

| Variable | Valor | Presente |
| --- | --- | --- |
| `PATH` | El `PATH` del proceso del servidor o del runner. | Siempre |
| `HOME` | Depende de [`home_dir_mode`](/reference/configuration#paths-and-storage): con `template_dir` (predeterminado) y `user_home`, el `HOME` del proceso del servidor o del runner; con `project_home`, el directorio del proyecto `<tmp_path>/project_<project id>`. | Siempre |
| `PWD` | Directorio de trabajo del proceso: la copia de trabajo del repositorio. Para Terraform, OpenTofu y Terragrunt, el directorio al que apunta la plantilla dentro de esa copia; para Ansible, el directorio de trabajo de la plantilla cuando se ha definido uno. | Siempre |
| `SEMAPHORE_PROJECT_ID` | ID del proyecto. | Siempre |
| `SEMAPHORE_TASK_ID` | ID de la tarea. | Siempre |
| *Grupo de variables → Entorno* | Cada clave de la pestaña **Entorno**, con su valor. | La plantilla tiene un grupo de variables |
| *Grupo de variables → Secretos* | Cada secreto de tipo *variable de entorno*, con su nombre. Los secretos de tipo *variable* se pasan, en cambio, como variables extra o como argumentos. | La plantilla tiene un grupo de variables |
| *Variable de encuesta* | Con el nombre de la variable de encuesta; un valor de selección múltiple es un array JSON. | Variable de encuesta con destino *variable de entorno* |
| `SEMAPHORE_JWT` | Token firmado por el servidor; consulte [JWT](/user-guide/task-templates/jwt). | La emisión de JWT está activada en la plantilla |
| `SSH_AUTH_SOCK` | Socket del agente SSH que contiene la clave SSH del inventario. | El inventario usa una clave de acceso de tipo SSH |
| `GIT_TERMINAL_PROMPT` | `0`: git falla en lugar de pedir credenciales en una terminal. | El proyecto tiene asignaciones de [Host config](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` con las opciones de clave de host y `-F <generated config>`, para que git llegue a un host asignado con la credencial asignada. | El proyecto tiene asignaciones de Host config y se ha generado una configuración |
| `GIT_CONFIG_PARAMETERS` | Reescrituras `url.<with credential>.insteadOf=<url>` para los hosts HTTP asignados. | El proyecto tiene asignaciones de Host config que reescriben URL |

## Flujos de trabajo <FeatureState feature="workflows" /> {#workflows}

Una tarea iniciada por una ejecución de flujo de trabajo recibe además:

| Variable | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID de la ejecución del flujo de trabajo. | La tarea pertenece a una ejecución de flujo de trabajo |
| `SEMAPHORE_WORKFLOW_ID` | ID del flujo de trabajo. | La tarea pertenece a una ejecución de flujo de trabajo |
| `SEMAPHORE_WORKFLOW_VERSION` | Versión de la ejecución del flujo de trabajo. | La ejecución tiene una versión |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` está definido |
| `SEMAPHORE_OUTPUTS_FILE` | Ruta del archivo en el que la tarea escribe sus [salidas](/user-guide/workflows#producing-outputs). | La tarea pertenece a una ejecución de flujo de trabajo; los ejecutores de Docker y Kubernetes no la establecen |
| `ANSIBLE_CALLBACK_PLUGINS` | El valor que habría tenido la tarea (de un grupo de variables o de `env_vars`; si no, la ruta predeterminada de Ansible, con el `.ansible` propio de la plantilla en el modo `template_dir`) más el directorio del plugin de callback que convierte `set_stats` en salidas. | Tarea de Ansible que pertenece a una ejecución de flujo de trabajo |

## Plantillas de compilación y despliegue {#build-and-deploy-templates}

Se establecen cuando el tipo de plantilla es **Build** o **Deploy**, para todas las apps:

| Variable | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` o `deploy`. | El tipo de plantilla no es Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Versión producida por la tarea de compilación que desencadenó esta tarea. | La tarea tiene una versión entrante |
| `SEMAPHORE_TASK_TARGET_VERSION` | Versión que produce esta compilación. | Plantilla de compilación |

## Detalles de la tarea para Bash, Python y PowerShell {#task-details}

Las apps de shell reciben los detalles de la tarea como variables `SEMAPHORE_TASK_DETAILS_*`. Ansible
recibe, en cambio, los mismos valores en la variable extra `semaphore_vars.task_details` (consulte
[Plantillas de compilación y despliegue](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu y Terragrunt no reciben ni lo uno ni lo otro.

| Variable | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID de la tarea. | Siempre |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Mensaje introducido al iniciar la tarea. | La tarea tiene un mensaje |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login del usuario que inició la tarea. | La tarea fue iniciada por un usuario (no por una programación ni por una integración) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` está definido |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Hash del commit extraído para la tarea. | La copia de trabajo del repositorio tiene un commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Mensaje de ese commit. | La copia de trabajo del repositorio tiene un commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID del inventario; `0` cuando la plantilla no tiene ninguno. | Siempre |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Nombre del inventario. | La plantilla tiene un inventario |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID del repositorio. | Siempre |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Nombre del repositorio. | Siempre |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` o `deploy`. | El tipo de plantilla no es Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | Igual que `SEMAPHORE_TASK_INCOMING_VERSION`. | La tarea tiene una versión entrante |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | Igual que `SEMAPHORE_TASK_TARGET_VERSION`. | Plantilla de compilación |

Los valores se entrecomillan para la shell antes de establecerse. Un valor formado solo por letras,
dígitos y `@ % + = : , . / -` llega tal cual; cualquier otro valor se encierra entre comillas simples, de
modo que el mensaje `hello world` llega como `'hello world'` y una URL con un `?` también llega entrecomillada.
Los caracteres no imprimibles se eliminan. Quite las comillas si su script compara el valor
en lugar de mostrarlo.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` y `SEMAPHORE_TASK_TARGET_VERSION`
están presentes para todas las apps; sus copias `SEMAPHORE_TASK_DETAILS_*`, solo para las apps de shell.

## Terraform, OpenTofu y Terragrunt {#terraform}

| Variable | Valor | Presente |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: la dirección del estado de la tarea en el [backend HTTP](/user-guide/apps/terraform/states) de Semaphore. El alias se genera para cada tarea. | Siempre para estas apps |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | La misma dirección, para bloquear y desbloquear el estado. | **Sobrescribir la configuración del backend** está activado |

Los secretos de un grupo de variables y las variables de encuesta que Terraform debe leer como variables de
entrada necesitan el prefijo `TF_VAR_` en su nombre; consulte [Grupos de variables](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Variable | Valor | Presente |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, para que la salida llegue al registro de la tarea a medida que se escribe. | Siempre |
| `ANSIBLE_FORCE_COLOR` | `True`, para que el registro conserve sus colores sin una terminal. | Siempre |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Para activar la comprobación, consulte [Comprobación de claves de host SSH](/user-guide/apps/ansible#ssh-host-key-checking). | Siempre |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, para que las tareas paralelas no compartan `.ansible/`. | `home_dir_mode` es `template_dir` (predeterminado) |
| `ANSIBLE_CALLBACK_PLUGINS` | Consulte [Flujos de trabajo](#workflows). | Tarea de Ansible en una ejecución de flujo de trabajo |

Las variables del grupo de variables también se exportan a `ansible-galaxy` cuando instala
los requisitos del repositorio.

## Ejecutores de contenedores <FeatureState feature="docker-executor" /> {#container-executors}

Los ejecutores de Docker y Kubernetes de un runner inician la app dentro de un contenedor, y
el contenedor no ve el `PATH`, `env_vars` ni `forwarded_env_vars` del runner. El
contenedor recibe:

| Variable | Valor |
| --- | --- |
| `HOME` | El punto de montaje del workspace del contenedor. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` y `1`: salida en color sin una terminal. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, para las tareas de Ansible. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, para las tareas de Ansible que instalan una clave SSH. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Como en [todas las tareas](#every-task) y en los [flujos de trabajo](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Como en las [plantillas de compilación y despliegue](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Como en las [apps de shell](#task-details). |
| `SEMAPHORE_JWT` | Como en todas las tareas. |
| `TF_HTTP_ADDRESS` | Como en [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Como en [Terraform](#terraform). |
| *Grupo de variables → Entorno*, *Grupo de variables → Secretos* | Como en todas las tareas. |

`SEMAPHORE_OUTPUTS_FILE` no se establece: estos ejecutores todavía no producen salidas de flujo de trabajo.

## Páginas relacionadas {#related-pages}

- [Tareas](/user-guide/tasks#environment-variables): las variables que necesitan la mayoría de los scripts, con un ejemplo.
- [Plantillas de compilación y despliegue](/user-guide/task-templates/build-deploy): versiones y `semaphore_vars`.
- [Flujos de trabajo](/user-guide/workflows#environment-variables): las salidas y las variables del flujo de trabajo.
- [JWT](/user-guide/task-templates/jwt): intercambiar `SEMAPHORE_JWT` por secretos.
- [Grupos de variables](/user-guide/environment) y [Variables de encuesta](/user-guide/task-templates/survey-vars): las variables que define usted mismo.
- [Variables de entorno](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` y `forwarded_env_vars`.
