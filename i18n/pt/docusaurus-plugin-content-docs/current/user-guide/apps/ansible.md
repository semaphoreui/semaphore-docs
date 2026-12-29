
# Ansible

Usando o Semaphore UI, você pode executar playbooks do Ansible. Para isso, é necessário criar um Modelo do tipo **Ansible Playbook**.

1. Vá até a seção **Modelos de Tarefa**, clique em **Novo Modelo** e depois em **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Configure o modelo.

O modelo permite especificar os seguintes parâmetros:

* Repositório
* Caminho para o arquivo do playbook
* Diretório de trabalho (opcional)
* Inventário
* Grupos de Variáveis
* Vaults
* Argumentos extras de CLI (tags, skip-tags, limit, verbosidade)
* Variáveis de ambiente

![](/assets/ansible_2.png)

## Diretório de trabalho {#working-directory}

Use **Diretório de trabalho** para executar os comandos do Ansible a partir de um subdiretório do repositório do modelo. Informe um caminho relativo à raiz do repositório. Por exemplo, se o `ansible.cfg` estiver armazenado em `<repository>/automation`, informe `automation`. Caminhos absolutos e caminhos fora do repositório são rejeitados. Se omitido, o Semaphore usa a raiz do repositório.

O diretório de trabalho afeta o comportamento do Ansible que depende do diretório atual do processo. A [ordem de busca do arquivo de configuração][ansible-config-search] do Ansible inclui o `ansible.cfg` do diretório atual. O diretório de trabalho também afeta a resolução de caminhos relativos nos argumentos extras de CLI; alguns exemplos são [`--extra-vars @vars.yml`][ansible-extra-vars-file] e [`--private-key key.pem`][ansible-private-key]. Os caminhos do playbook e do inventário em arquivo continuam relativos às raízes dos respectivos repositórios.

Alterar o diretório de trabalho não adiciona, por si só, os subdiretórios `roles/` ou `collections/` desse diretório aos caminhos de busca do Ansible. A [descoberta de roles relativa ao playbook][ansible-role-search] e as [collections adjacentes a um playbook][ansible-playbook-collections] continuam baseadas na localização do playbook. Ainda assim, o diretório de trabalho pode afetar indiretamente essa descoberta quando o `ansible.cfg` selecionado configura `roles_path` ou `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Tipos de modelo {#template-types}

Um modelo ansible-playbook pode ser de um dos seguintes tipos:

* [Tarefa](#task)
* [Build](#build)
* [Deploy](#deploy)

### Tarefa {#task}

Apenas executa os playbooks especificados com os parâmetros especificados.

Se você pretende iniciar o modelo por meio de uma chamada de API usando o recurso *limit*, certifique-se de ativar a opção *Ansible prompts: Limit*. Caso contrário, o limit definido na chamada de API será ignorado. Para a tarefa acionada pela API, isso não causará nenhum prompt interativo; a tarefa será executada sem intervenção.

### Build {#build}

Esse tipo de modelo deve ser usado para criar [artefatos](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). A versão inicial do artefato pode ser especificada em um parâmetro do modelo. Cada execução incrementa a versão do artefato.

![](/assets/template_new_build_ipad1.png)

O Semaphore não oferece suporte a artefatos de forma nativa; ele fornece apenas o versionamento de tarefas. Você deve implementar a criação do artefato por conta própria. Leia o artigo [CI/CD](../../admin-guide/cicd) para saber como fazer isso.

### Deploy {#deploy}

Esse tipo de modelo deve ser usado para implantar artefatos nos servidores de destino. Cada modelo `deploy` está associado a um modelo `build`.


Isso permite implantar uma versão específica do artefato nos servidores.

## Opções do modelo {#template-options}

### Agendamento {#schedule}

Você pode configurar o agendamento de tarefas especificando uma expressão cron nas configurações do modelo. O formato da expressão cron pode ser encontrado na [documentação](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Executar uma tarefa quando um novo commit é adicionado ao repositório {#run-a-task-when-a-new-commit-is-added-to-the-repository}

Você pode usar o cron para verificar periodicamente se há novos commits no repositório e acionar uma tarefa quando eles chegarem.

Por exemplo, você tem o código-fonte do aplicativo em um repositório git. Você pode adicioná-lo em **Repositórios** e acionar a tarefa de Build para os novos commits.


### Tags, skip-tags e limit {#tags-skip-tags-and-limit}

Os modelos oferecem suporte às opções de CLI do Ansible:

- `--tags`
- `--skip-tags`
- `--limit`

Elas podem ser definidas no modelo e sobrescritas ao criar uma tarefa. Certifique-se de que os prompts correspondentes estejam habilitados se você planeja passar esses valores pela API.

### Requisitos do Galaxy {#galaxy-requirements}

Antes de executar um playbook, o Semaphore instala roles e collections a partir dos arquivos `requirements.yml` encontrados no diretório do playbook, na raiz do repositório e nos subdiretórios `roles/` e `collections/` de ambos, usando `ansible-galaxy install --force`.

Para evitar a reinstalação a cada execução, o Semaphore armazena um checksum de cada arquivo de requisitos e só executa a instalação novamente quando o arquivo muda. Duas opções do modelo na seção recolhível **Opções de instalação do Galaxy** (abaixo de **Prompts do Ansible**) controlam esse comportamento:

- **Pular instalação do Galaxy** — não executa o `ansible-galaxy` de forma alguma. Use quando os requisitos já estiverem pré-instalados na imagem do runner.
- **Forçar instalação do Galaxy** — sempre executa `ansible-galaxy install --force`, ignorando o checksum armazenado. Use quando um arquivo de requisitos aponta para um alvo em movimento (por exemplo, um branch em vez de uma tag) e você quer a versão mais recente a cada execução.

**Pular instalação do Galaxy** pode ser exposta no formulário de execução da tarefa habilitando a caixa de seleção de mesmo nome em **Prompts**, na parte inferior da seção. Quando um prompt está habilitado, o valor escolhido no momento da execução sobrescreve o padrão do modelo.

Para instalar collections do servidor Galaxy integrado ao Semaphore, marque **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Para mais informações, veja [Servidor Galaxy](/admin-guide/galaxy-server).

#### Argumentos extras do Galaxy {#galaxy-extra-args}

**Argumentos de instalação de roles** e **Argumentos de instalação de collections** (na seção recolhível **Opções de instalação do Galaxy**, abaixo de **Prompts do Ansible**; recolhida por padrão; o contador ao lado mostra quantas configurações do Galaxy foram personalizadas) acrescentam flags a `ansible-galaxy role install` e `ansible-galaxy collection install`, respectivamente. Eles são configurados separadamente porque os dois subcomandos aceitam flags diferentes: `--pre`, por exemplo, é válida apenas para collections.

Cada entrada é um token argv; um valor pode ser informado inline (`--timeout=60`) ou como a entrada seguinte (`--timeout`, `60`). Apenas as seguintes flags são aceitas:

| Escopo | Flags |
|-------|-------|
| Ambos | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Somente roles | `-g`/`--keep-scm-meta` |
| Somente collections | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Qualquer outra coisa é rejeitada ao salvar o modelo. Em particular, `--token`/`--api-key` não são permitidas porque os argumentos de linha de comando ficam visíveis na lista de processos — em vez disso, configure as credenciais do Galaxy por meio de variáveis de ambiente (por exemplo, `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) em um grupo de variáveis. O arquivo de requisitos (`-r`) é definido pelo Semaphore, e os caminhos de instalação (`-p`, `--roles-path`, `--collections-path`) deliberadamente não são aceitos, para que um modelo não possa gravar fora do repositório — em vez disso, defina `roles_path`/`collections_path` no `ansible.cfg` ou por meio de `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Paralelismo (`--forks` / `-f`) {#parallelism---forks---f}

Controle a quantos hosts o Ansible se conecta em paralelo passando `--forks` ou
`-f` nos **Argumentos extras de CLI** do modelo. Os argumentos devem ser JSON válido —
use um array de tokens separados:

```json
["--forks", "10"]
```

A forma curta também é suportada:

```json
["-f", "10"]
```

Quando **Permitir sobrescrever argumentos na tarefa** está habilitado no modelo, uma tarefa pode
fornecer seu próprio valor de forks no momento da execução. O Ansible recebe tanto os argumentos do modelo quanto
os da tarefa; o último `--forks` / `-f` na linha de comando prevalece.

Se os argumentos não forem JSON válido, a tarefa falha com um erro de validação descritivo
antes de a execução começar.

### Autenticação {#authentication}

A autenticação nos hosts do playbook é feita usando as referências de usuário do Armazenamento de Chaves no inventário. O usuário para SSH é determinado pelo usuário opcional no elemento do Armazenamento de Chaves.

### Múltiplas senhas de vault {#multiple-vault-passwords}

Você pode anexar várias senhas de Vault do Armazenamento de Chaves a um modelo. Durante a execução, o Ansible tentará descriptografar usando as senhas fornecidas.

### Nível de verbosidade {#verbosity-level}

Você pode ajustar a verbosidade do Ansible para uma tarefa (por exemplo, `-v`, `-vvv`) no formulário do modelo/tarefa para ajudar na solução de problemas.

## Verificação da chave de host SSH {#ssh-host-key-checking}

Por padrão, o Semaphore executa o Ansible com a verificação da chave de host SSH desativada: uma tarefa se conecta a qualquer máquina que responda no endereço do inventário, com qualquer chave de host. Hosts novos funcionam sem preparação, mas a tarefa não fica protegida contra uma máquina que se faça passar por um dos seus hosts. Para que o Ansible recuse um host cuja chave é desconhecida ou mudou, ative a verificação e forneça ao Semaphore um arquivo `known_hosts` com as chaves dos seus hosts.

Esta seção se aplica a tarefas executadas no servidor ou em um runner com o executor local. Os [executores Docker e Kubernetes](/admin-guide/executors#limitations) não verificam chaves de host. As chaves de host dos servidores git são uma configuração separada: consulte `ssh.strict_host_key_checking` e `ssh.known_hosts_file` na [referência de configuração](/reference/configuration#git).

### Ativar a verificação {#turn-host-key-checking-on}

Defina duas variáveis de ambiente para o processo do Ansible:

| Variável | Valor | Por quê |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | O Semaphore a define como `False`, e o Ansible então manda o ssh aceitar qualquer chave. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | As imagens Docker oficiais desativam a verificação também na configuração de ssh do sistema. Esta opção a sobrescreve. |

As duas são necessárias: com apenas uma delas, a tarefa continua se conectando a um host com chave desconhecida.

Defina-as em um destes dois lugares:

- **Para todos os projetos**: em `env_vars` do arquivo de configuração do servidor e de cada runner.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  O mesmo como variável de ambiente do servidor ou do runner:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Para um modelo**: no **Environment** do [Grupo de Variáveis](/user-guide/environment) do modelo.

:::warning
Um Grupo de Variáveis sobrescreve `env_vars` (consulte [como o ambiente é montado](/reference/task-environment#how-the-environment-is-built)). Qualquer pessoa que possa editar um Grupo de Variáveis de um projeto pode desativar a verificação novamente para os modelos que o utilizam.
:::

### Configurar o known_hosts {#set-up-known-hosts}

O ssh procura a chave de um host no arquivo do sistema `/etc/ssh/ssh_known_hosts`. O arquivo precisa existir no servidor do Semaphore e em cada runner que executa tarefas do Ansible: em uma instalação de alta disponibilidade, em cada nó.

1. Colete as chaves dos hosts:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Use o endereço ao qual o Ansible se conecta: o valor de `ansible_host` ou, quando `ansible_host` não está definido, o nome do host no inventário. Um host listado no inventário pelo endereço IP precisa de uma entrada para o endereço IP. Para um host com porta SSH fora do padrão, adicione `-p <porta>`; a entrada é então escrita como `[host]:port`.

2. Confira as chaves. O `ssh-keyscan` aceita a chave que a rede devolver, portanto compare as impressões digitais das chaves coletadas:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   com a impressão digital exibida no próprio host, por um canal em que você confia (por exemplo, o console dele):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Instale o arquivo.

   - **Instalação por pacote ou binário**: copie-o para `/etc/ssh/ssh_known_hosts`, com proprietário `root` e modo `644`. O usuário com o qual o Semaphore é executado pode lê-lo, mas não alterá-lo; assim, uma tarefa não consegue adicionar uma chave própria.
   - **Docker**: monte-o no contêiner como somente leitura.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Execute uma tarefa e confira o resultado:

   | Chave de host | Resultado |
   | --- | --- |
   | Está no arquivo e confere | A tarefa é executada como antes. |
   | Não está no arquivo | O host fica `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | É diferente da que está no arquivo | O host fica `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Manter o known_hosts atualizado {#keep-known-hosts-up-to-date}

- **Host novo**: colete e confira a chave dele como descrito acima e acrescente a linha ao arquivo.
- **Host reinstalado ou chave trocada**: remova a entrada antiga com `ssh-keygen -R web1.example.com -f known_hosts` e depois adicione a chave nova.
- **Muitos hosts ou hosts de vida curta**: assine as chaves de host com uma autoridade certificadora SSH e confie nela em uma única linha, em vez de listar cada host: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Atualize o arquivo no servidor e em cada runner.

### Outro arquivo ou confiança na primeira conexão {#another-known-hosts-file}

Para manter as chaves em outro arquivo, adicione o caminho dele às opções do ssh:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Para que o ssh registre a chave de um host na primeira conexão e a recuse somente se ela mudar depois, use `accept-new` com um arquivo no qual o usuário do Semaphore possa escrever e que sobreviva a uma reinicialização (no Docker, um arquivo em um volume):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

Nesse modo a primeira conexão a um host não é verificada, e o servidor e cada runner mantêm o próprio arquivo.

:::note
Em um projeto que usa a [configuração de hosts](/user-guide/host-config), o Semaphore passa seus próprios `--ssh-common-args` ao Ansible, e eles substituem `ANSIBLE_SSH_COMMON_ARGS`. A configuração com `/etc/ssh/ssh_known_hosts` continua funcionando: o ssh volta então ao comportamento padrão, que também recusa um host com chave desconhecida. Para outro arquivo ou `accept-new`, defina as mesmas opções também em `ANSIBLE_SSH_EXTRA_ARGS`.
:::
