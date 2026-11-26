---
title: Importar hosts do Git
description: Preencha um inventário gerenciado com hosts, grupos e variáveis de um arquivo de inventário do Ansible em um repositório Git e mantenha-o em sincronia com o arquivo.
---

# Importar hosts do Git

Se os seus hosts já estão descritos em um arquivo de inventário do Ansible, adicione esse arquivo como fonte de um [inventário gerenciado](/user-guide/inventory#managed-inventory). O Semaphore lê o arquivo e mantém os hosts, grupos e variáveis do inventário em sincronia com ele, sem cópia manual.

## Antes de começar {#before-you-begin}

- Um inventário gerenciado e um repositório do projeto que contenha o arquivo de inventário. São usados o branch e a chave de acesso do repositório.
- Ansible instalado no servidor do Semaphore. A imagem Docker oficial o inclui.
- Acesso do servidor ao repositório.

## Adicionar uma fonte {#add-a-source}

1. Abra o inventário gerenciado e selecione a guia **Sources**.
2. Clique em **New source**.
3. Preencha **Name**, **Repository** e **Path**. O caminho é o arquivo de inventário no repositório, por exemplo `inventory/prod.yml`, ou um diretório de arquivos de inventário.
4. Clique em **Sync**.

O cartão da fonte mostra **Syncing…** e depois **Success** ou **Failed**. Após uma sincronização bem-sucedida, mostra quantos hosts e grupos foram adicionados, alterados e removidos. Após uma que falhou, mostra o erro, e o inventário permanece como estava.

## O que o Sync faz {#what-sync-does}

- Leva hosts, grupos, membros de grupos e variáveis ao estado do arquivo e remove o que não está mais nele. Execute-o de novo depois de alterar o arquivo.
- Nunca mexe nos hosts e grupos manuais nem nos de outras fontes. Se o arquivo tem um nome que um host ou grupo manual já tem, a fonte assume esse nome e suas variáveis vêm do arquivo. Um nome que pertence a outra fonte é ignorado.
- As variáveis do grupo `all` aparecem na guia **Variables**, em um bloco somente leitura com o nome da fonte. Se apenas essas variáveis mudaram, o cartão mostra **variables changed**.

## Hosts e grupos importados {#imported}

Abaixo do nome de um host ou grupo importado você vê o nome da sua fonte. Os manuais não têm legenda, e você pode filtrar as listas por **Source**.

Você não pode renomear nem excluir um host ou grupo importado, nem alterar suas variáveis. Altere o arquivo e clique em **Sync**. Você ainda pode ativar ou desativar um host importado, editar sua descrição e adicioná-lo a grupos manuais.

Se uma sincronização assumir um host manual enquanto você o edita, o salvamento é recusado com “owner changed, reload and retry”. Recarregue a página.

## Limites {#limits}

- Somente arquivos YAML e INI estáticos são lidos. Scripts de inventário e arquivos de configuração de plugins não são executados.
- Se um diretório tiver um arquivo que não pode ser lido como inventário, a sincronização falha e nada é alterado.
- Quando o caminho é um diretório, o Ansible ignora arquivos com algumas extensões, incluindo `.ini`. Aponte o caminho para o próprio arquivo `.ini` ou use arquivos `.yml` no diretório.
- Um arquivo totalmente criptografado com o Ansible Vault faz a sincronização falhar. Um valor criptografado inline com `!vault` funciona.
- Nomes que o Semaphore não aceita, como um nome de host com dois-pontos, são ignorados. O cartão mostra quantos e quais.
- Um repositório que contém um link simbólico apontando para fora dele não pode ser uma fonte.
- Ao excluir uma fonte, seus hosts e grupos são excluídos junto. Os hosts manuais permanecem.
