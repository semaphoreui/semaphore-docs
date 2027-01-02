---
title: Ambientes de execução
description: Descreva uma imagem de contêiner uma única vez, com política de pull e credencial do registry, e execute modelos nela em runners Docker e Kubernetes.
---

# Ambientes de execução <FeatureState feature="execution-environments" />

Um ambiente de execução é uma imagem de contêiner com as ferramentas de que suas tarefas precisam: uma versão do Ansible, coleções, um binário do Terraform, pacotes do sistema. A imagem é descrita uma única vez no projeto, com a política de pull e a credencial do registry, e escolhida em qualquer modelo.

Os ambientes valem em runners com o [executor Docker ou Kubernetes](/admin-guide/executors). Uma tarefa com ambiente nunca é executada no servidor nem em um runner com o executor local: sem um runner adequado, ela falha com uma mensagem que diz o que falta.

## Criar um ambiente {#create-an-environment}

Abra **Execution Environments** no menu do projeto e clique em **New Environment**. É necessária a mesma permissão do [Key Store](/user-guide/key-store).

| Campo | Descrição |
|---|---|
| **Name** | Único no projeto. |
| **Image** | A referência completa da imagem, por exemplo `quay.io/ansible/awx-ee:24.6.1`. Prefira uma tag de versão ou um digest a `latest`: as execuções continuam reproduzíveis. |
| **Pull policy** | **Always**, **If not present**, **Never** ou **As set on the runner**. No Docker, `always` ou `never` na configuração do runner prevalece sobre o ambiente. |
| **Registry credential** | Uma chave do tipo **Login with password** para uma imagem privada. Deixe vazio para uma pública. |

## Escolher o ambiente de um modelo {#choose-the-environment-of-a-template}

O campo **Execution environment** de um [modelo de tarefa](/user-guide/task-templates) oferece:

- **Default**: o ambiente definido como **Default execution environment** nas [configurações do projeto](/user-guide/projects/settings), se houver. Modelos de agentes de IA não usam o padrão, porque um agente precisa do próprio comando na imagem.
- **Do not use**: a tarefa é executada conforme a configuração do runner, mesmo que o projeto tenha um ambiente padrão.
- Um dos ambientes do projeto.

Uma tarefa registra o nome, a imagem e a política de pull ao ser criada, portanto editar o ambiente não altera as tarefas existentes. Um ambiente não pode ser excluído enquanto um modelo o utiliza ou enquanto é o padrão do projeto.

## Registries privados {#private-registries}

A credencial é descriptografada no servidor e enviada ao runner somente com as tarefas deste ambiente. No Docker, ela é usada no próprio pull. No Kubernetes, o runner cria um Secret de pull temporário e o exclui depois da tarefa. A senha não é gravada no log da tarefa.

:::warning
Qualquer ambiente com **If not present**, inclusive em outros projetos, usa uma imagem que já está no host Docker sem verificar a credencial. Em um runner compartilhado entre projetos, defina a política de pull `always` na configuração do runner.
:::

## Atualizar a partir do campo Executor image {#upgrade-from-the-executor-image-field}

As versões anteriores guardavam a imagem no campo **Executor image** de um modelo. A atualização cria um ambiente para cada imagem única de um projeto e vincula os modelos a ele; o campo é removido da interface e da API. Um modelo com imagem que era executado no servidor ou em um runner local ignorava o campo; agora suas tarefas falham. O log do servidor durante a atualização cita cada modelo convertido: escolha **Do not use** nos que devem continuar no host.

A edição de código aberto não executa tarefas em contêineres. Depois de passar do Pro para ela, as tarefas com um ambiente falham em vez de serem executadas no host: escolha **Do not use** nos modelos delas e limpe **Default execution environment** nas configurações do projeto.
