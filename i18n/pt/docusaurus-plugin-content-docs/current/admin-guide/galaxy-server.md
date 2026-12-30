---
title: Servidor Galaxy
description: Mantenha collections do Ansible no Semaphore para que as tarefas as instalem mesmo com o servidor Galaxy público fora do ar, e envie suas próprias collections.
sidebar_custom_props:
  edition: pro
---

# Servidor Galaxy <FeatureState feature="galaxy-server" />

O Semaphore tem um servidor Galaxy integrado para collections do Ansible. Ele repassa as solicitações ao servidor Galaxy público, guarda uma cópia de cada collection que baixa e fornece essa cópia quando o servidor público está fora do ar. Administradores também podem enviar suas próprias collections.

## Como funciona {#how-it-works}

Quando um modelo usa o servidor Galaxy, o Semaphore procura uma collection nesta ordem:

1. **Versões enviadas.** Se um administrador enviou a collection, somente as versões enviadas ficam disponíveis.
2. **O servidor de origem**, `https://galaxy.ansible.com` por padrão. O Semaphore guarda cada versão que uma tarefa baixa.
3. **Versões em cache**, quando o servidor de origem não responde.

Uma collection enviada oculta todas as versões públicas com o mesmo nome. Ninguém pode substituir sua collection interna publicando uma versão superior com esse nome no servidor público.

Os arquivos ficam no banco de dados do Semaphore. Todos os nós de uma instalação de alta disponibilidade fornecem as mesmas collections, e o banco de dados e seus backups crescem conforme o tamanho dos arquivos.

## Ativar o servidor {#turn-on}

O servidor Galaxy fica desativado por padrão. Ative-o no arquivo de configuração e reinicie o Semaphore:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

A variável de ambiente é `SEMAPHORE_GALAXY_ENABLED`. Em uma instalação de alta disponibilidade, defina-a em todos os nós.

Enquanto o servidor está desativado, a página **Galaxy server** mostra apenas como ativá-lo, e as tarefas dos modelos que o usam falham. As collections enviadas anteriormente são mantidas.

## Usar em um modelo {#use-in-a-template}

1. Abra um modelo do Ansible e clique no botão de edição.
2. Em **Ansible options**, marque **Use the Semaphore Galaxy server** e salve o modelo.

![Formulário de um modelo do Ansible com a opção Use the Semaphore Galaxy server marcada](/assets/galaxy-server-template.webp)

As tarefas deste modelo agora instalam do Semaphore as collections de `requirements.yml`. A opção substitui os servidores Galaxy do seu `ansible.cfg`.

## Enviar uma collection {#upload}

1. Gere o arquivo:

   ```bash
   ansible-galaxy collection build
   ```

2. Abra o menu Admin no canto inferior esquerdo e selecione **Galaxy server**.
3. Clique em **Upload collection** e escolha o arquivo `.tar.gz`. O arquivo pode ter até 100 MB.

![Página Galaxy server com collections enviadas e em cache](/assets/galaxy-server-page.webp)

**Source** mostra de onde veio uma versão: **Uploaded**, enviada por um administrador, ou **Cached**, copiada do servidor de origem. Para substituir uma versão enviada, exclua-a primeiro.

O Semaphore só repete a instalação quando o arquivo de requisitos ou a escolha do servidor muda. Depois de enviar uma nova versão, altere a versão em `requirements.yml`.

## Excluir uma versão {#delete}

Clique no botão de exclusão no final da linha e confirme. As tarefas não podem mais instalar esta versão do Semaphore, a menos que ela seja pública: nesse caso, o Semaphore a baixa novamente quando uma tarefa precisa dela. Quando não resta nenhuma versão enviada de uma collection, o Semaphore a procura no servidor de origem.

## Alterar o servidor de origem {#upstream}

Para obter collections de outro servidor Galaxy, por exemplo na sua própria rede, defina o endereço dele no arquivo de configuração:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

A variável de ambiente é `SEMAPHORE_GALAXY_UPSTREAM_URL`. O servidor deve oferecer suporte à API v3 do Galaxy e permitir downloads sem login.

## Limitar o cache {#cache}

As versões em cache ocupam no máximo 5 GB no banco de dados. Quando uma nova versão não cabe, o Semaphore remove as que estão há mais tempo sem uso. Para alterar o limite, defina-o em bytes no arquivo de configuração, por exemplo 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

A variável de ambiente é `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. A página **Galaxy server** mostra quanto do limite está em uso.

As collections enviadas não contam e nunca são removidas. Uma versão usada nas últimas duas horas também não é removida. Se não houver espaço, a tarefa ainda recebe a collection, mas o Semaphore não guarda uma cópia. Escolha um limite em que caibam todas as versões de que suas tarefas precisam enquanto o servidor público está fora do ar.

## Limites {#limits}

- Somente collections são fornecidas. As roles continuam sendo instaladas do servidor habitual.
- Um requisito com seu próprio `source` ou um endereço Git continua sendo instalado de lá.
- Uma tarefa falha se **Collection install args** contiver `--server`.
- Os [executores Docker e Kubernetes](/admin-guide/executors) não instalam `requirements.yml`.
- Atualize os runners remotos antes de ativar a opção: os mais antigos a ignoram.
- Os runners se conectam ao endereço em `web_host`. Use HTTPS, porque em HTTP o token da tarefa é enviado sem criptografia. Para uma autoridade certificadora privada, defina `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` não se aplica a collections.
- As assinaturas das collections não são fornecidas.

## Próximos passos {#whats-next}

- [Requisitos do Galaxy](/user-guide/apps/ansible#galaxy-requirements) — como o Semaphore instala roles e collections.
- [Opções de configuração](/reference/configuration#tasks) — a opção do servidor de origem.
- [Eventos de auditoria](/reference/audit-events#system-and-audit) — os eventos de collections enviadas e excluídas.
