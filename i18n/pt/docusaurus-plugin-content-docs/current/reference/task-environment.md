---
title: Variáveis de ambiente da tarefa
description: Todas as variáveis de ambiente que o Semaphore define no processo de uma tarefa (Ansible, Terraform, Bash, Python, PowerShell), com a condição em que cada uma está presente.
---

# Variáveis de ambiente da tarefa

Esta página lista as variáveis que o Semaphore coloca no ambiente do processo que ele inicia
para uma tarefa: `ansible-playbook`, `terraform` / `tofu` / `terragrunt`, ou o interpretador Bash, Python ou
PowerShell. Ela vale tanto para tarefas executadas no servidor quanto em um runner remoto:
um runner remoto monta o mesmo ambiente a partir do seu próprio processo e do seu próprio
arquivo de configuração. Os executores Docker e Kubernetes de um runner são diferentes e estão listados
[separadamente](#container-executors).

## Como o ambiente é montado {#how-the-environment-is-built}

O processo da tarefa **não** herda o ambiente do servidor nem do runner do Semaphore.
O Semaphore monta o ambiente nesta ordem; quando um nome se repete, o último valor prevalece:

1. O `PATH` do processo do servidor ou do runner, as variáveis nomeadas em
   [`forwarded_env_vars`](/reference/configuration#tasks) copiadas desse processo e os
   valores de [`env_vars`](/reference/configuration#tasks). Consulte
   [Ambiente de aplicação para apps](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc).
2. `HOME`, `PWD` e, para o Ansible, os [padrões do Ansible](#ansible).
3. As variáveis da tarefa: o **Environment** do [Grupo de Variáveis](/user-guide/environment) do modelo,
   seus segredos do tipo *variável de ambiente*, `SEMAPHORE_JWT`,
   as [variáveis de survey](/user-guide/task-templates/survey-vars#pass-variable-as-target) cujo
   destino é *variável de ambiente* e, em seguida, as variáveis específicas do app e as de credenciais abaixo.
4. As variáveis `SEMAPHORE_*` que identificam a tarefa, o workflow e o tipo de modelo.

Uma entrada de um Grupo de Variáveis, portanto, sobrescreve `env_vars`, `HOME`, `PWD` e os padrões do Ansible
(é assim que se reativa a [verificação da chave de host SSH](/user-guide/apps/ansible#ssh-host-key-checking)),
mas não as variáveis que o Semaphore adiciona depois dela.

## Todas as tarefas {#every-task}

| Variável | Valor | Presente |
| --- | --- | --- |
| `PATH` | `PATH` do processo do servidor ou do runner. | Sempre |
| `HOME` | Depende de [`home_dir_mode`](/reference/configuration#paths-and-storage): com `template_dir` (padrão) e `user_home`, o `HOME` do processo do servidor ou do runner; com `project_home`, o diretório do projeto `<tmp_path>/project_<project id>`. | Sempre |
| `PWD` | Diretório de trabalho do processo: o checkout do repositório. Para Terraform, OpenTofu e Terragrunt, o diretório para o qual o modelo aponta dentro do checkout; para o Ansible, o diretório de trabalho do modelo, quando definido. | Sempre |
| `SEMAPHORE_PROJECT_ID` | ID do projeto. | Sempre |
| `SEMAPHORE_TASK_ID` | ID da tarefa. | Sempre |
| *Grupo de Variáveis → Environment* | Cada chave da aba **Environment**, com seu valor. | O modelo tem um Grupo de Variáveis |
| *Grupo de Variáveis → Secrets* | Cada segredo do tipo *variável de ambiente*, com o seu nome. Já os segredos do tipo *variável* são passados como variáveis extras ou argumentos. | O modelo tem um Grupo de Variáveis |
| *Variável de survey* | Com o nome da variável de survey; um valor de seleção múltipla é um array JSON. | Variável de survey com destino *variável de ambiente* |
| `SEMAPHORE_JWT` | Token assinado pelo servidor; consulte [JWT](/user-guide/task-templates/jwt). | Emissão de JWT ativada no modelo |
| `SSH_AUTH_SOCK` | Socket do agente SSH que guarda a chave SSH do inventário. | O inventário usa uma chave de acesso do tipo SSH |
| `GIT_TERMINAL_PROMPT` | `0`: o git falha em vez de pedir credenciais em um terminal. | O projeto tem mapeamentos de [configuração de hosts](/user-guide/host-config) |
| `GIT_SSH_COMMAND` | `ssh` com as opções de chave de host e `-F <generated config>`, para que o git alcance um host mapeado com a credencial mapeada. | O projeto tem mapeamentos de configuração de hosts e uma configuração foi gerada |
| `GIT_CONFIG_PARAMETERS` | Reescritas `url.<with credential>.insteadOf=<url>` para os hosts HTTP mapeados. | O projeto tem mapeamentos de configuração de hosts que reescrevem URLs |

## Workflows <FeatureState feature="workflows" /> {#workflows}

Uma tarefa iniciada por uma execução de workflow também recebe:

| Variável | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID da execução do workflow. | A tarefa pertence a uma execução de workflow |
| `SEMAPHORE_WORKFLOW_ID` | ID do workflow. | A tarefa pertence a uma execução de workflow |
| `SEMAPHORE_WORKFLOW_VERSION` | Versão da execução do workflow. | A execução tem uma versão |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`. | `web_host` está definido |
| `SEMAPHORE_OUTPUTS_FILE` | Caminho do arquivo em que a tarefa grava suas [saídas](/user-guide/workflows#producing-outputs). | A tarefa pertence a uma execução de workflow; não é definida pelos executores Docker e Kubernetes |
| `ANSIBLE_CALLBACK_PLUGINS` | O valor que a tarefa teria de qualquer forma (vindo de um Grupo de Variáveis ou de `env_vars`; caso contrário, o caminho padrão do Ansible, com o `.ansible` por modelo no modo `template_dir`) mais o diretório do plugin de callback que transforma `set_stats` em saídas. | Tarefa Ansible que pertence a uma execução de workflow |

## Modelos de build e deploy {#build-and-deploy-templates}

Definidas quando o tipo do modelo é **Build** ou **Deploy**, para todos os apps:

| Variável | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` ou `deploy`. | O tipo do modelo não é Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | Versão produzida pela tarefa de build que disparou esta tarefa. | A tarefa tem uma versão de entrada |
| `SEMAPHORE_TASK_TARGET_VERSION` | Versão que este build produz. | Modelo de build |

## Detalhes da tarefa para Bash, Python e PowerShell {#task-details}

Os apps de shell recebem os detalhes da tarefa como variáveis `SEMAPHORE_TASK_DETAILS_*`. Já o Ansible recebe
os mesmos valores na variável extra `semaphore_vars.task_details` (consulte
[Modelos de build e deploy](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable));
Terraform, OpenTofu e Terragrunt não recebem nem uma coisa nem outra.

| Variável | Valor | Presente |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | ID da tarefa. | Sempre |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | Mensagem informada quando a tarefa foi iniciada. | A tarefa tem uma mensagem |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | Login do usuário que iniciou a tarefa. | A tarefa foi iniciada por um usuário (não por um agendamento nem por uma integração) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`. | `web_host` está definido |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | Hash do commit usado no checkout da tarefa. | O checkout do repositório tem um commit |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | Mensagem desse commit. | O checkout do repositório tem um commit |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | ID do inventário, `0` quando o modelo não tem nenhum. | Sempre |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | Nome do inventário. | O modelo tem um inventário |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | ID do repositório. | Sempre |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | Nome do repositório. | Sempre |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` ou `deploy`. | O tipo do modelo não é Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | O mesmo que `SEMAPHORE_TASK_INCOMING_VERSION`. | A tarefa tem uma versão de entrada |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | O mesmo que `SEMAPHORE_TASK_TARGET_VERSION`. | Modelo de build |

Os valores são colocados entre aspas para o shell antes de serem definidos. Um valor composto apenas de letras, dígitos e
`@ % + = : , . / -` chega como está; qualquer outro valor é envolvido em aspas simples, de modo que a mensagem
`hello world` chega como `'hello world'`, e uma URL com um `?` também chega entre aspas.
Os caracteres não imprimíveis são removidos. Remova as aspas se o seu script compara o valor
em vez de apenas exibi-lo.

`SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION` e `SEMAPHORE_TASK_TARGET_VERSION`
estão presentes para todos os apps; suas cópias `SEMAPHORE_TASK_DETAILS_*`, apenas para os apps de shell.

## Terraform, OpenTofu e Terragrunt {#terraform}

| Variável | Valor | Presente |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: o endereço do estado da tarefa no [backend HTTP](/user-guide/apps/terraform/states) do Semaphore. O alias é gerado para cada tarefa. | Sempre para estes apps |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | O mesmo endereço, para bloquear e desbloquear o estado. | **Substituir configurações do backend** está ativado |

Os segredos de Grupos de Variáveis e as variáveis de survey que o Terraform deve ler como variáveis de entrada precisam
do prefixo `TF_VAR_` no nome; consulte [Grupos de Variáveis](/user-guide/environment#using-variable-groups---terraformopentofu).

## Ansible {#ansible}

| Variável | Valor | Presente |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`, para que a saída chegue ao log da tarefa à medida que é escrita. | Sempre |
| `ANSIBLE_FORCE_COLOR` | `True`, para que o log mantenha as cores sem um terminal. | Sempre |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`. Para ativar a verificação, consulte [Verificação da chave de host SSH](/user-guide/apps/ansible#ssh-host-key-checking). | Sempre |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`, para que tarefas paralelas não compartilhem `.ansible/`. | `home_dir_mode` é `template_dir` (padrão) |
| `ANSIBLE_CALLBACK_PLUGINS` | Consulte [Workflows](#workflows). | Tarefa Ansible em uma execução de workflow |

As variáveis do Grupo de Variáveis também são exportadas para o `ansible-galaxy` quando ele instala
os requisitos do repositório.

## Executores de contêiner <FeatureState feature="docker-executor" /> {#container-executors}

Os executores Docker e Kubernetes de um runner iniciam o app dentro de um contêiner, e
o contêiner não enxerga o `PATH`, o `env_vars` nem o `forwarded_env_vars` do runner. O
contêiner recebe:

| Variável | Valor |
| --- | --- |
| `HOME` | O ponto de montagem do workspace do contêiner. |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` e `1`: saída colorida sem um terminal. |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`, para tarefas Ansible. |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`, para tarefas Ansible que instalam uma chave SSH. |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | Como em [todas as tarefas](#every-task) e em [workflows](#workflows). |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | Como nos [modelos de build e deploy](#build-and-deploy-templates). |
| `SEMAPHORE_TASK_DETAILS_*` | Como nos [apps de shell](#task-details). |
| `SEMAPHORE_JWT` | Como em todas as tarefas. |
| `TF_HTTP_ADDRESS` | Como no [Terraform](#terraform). |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | Como no [Terraform](#terraform). |
| *Grupo de Variáveis → Environment*, *Grupo de Variáveis → Secrets* | Como em todas as tarefas. |

`SEMAPHORE_OUTPUTS_FILE` não é definida: esses executores ainda não produzem saídas de workflow.

## Páginas relacionadas {#related-pages}

- [Tarefas](/user-guide/tasks#environment-variables): as variáveis de que a maioria dos scripts precisa, com um exemplo.
- [Modelos de build e deploy](/user-guide/task-templates/build-deploy): versões e `semaphore_vars`.
- [Workflows](/user-guide/workflows#environment-variables): as saídas e as variáveis de workflow.
- [JWT](/user-guide/task-templates/jwt): trocar o `SEMAPHORE_JWT` por segredos.
- [Grupos de Variáveis](/user-guide/environment) e [Variáveis de survey](/user-guide/task-templates/survey-vars): as variáveis que você mesmo define.
- [Variáveis de ambiente](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` e `forwarded_env_vars`.
