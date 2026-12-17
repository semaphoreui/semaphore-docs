---
title: Importar hosts do Active Directory
description: Preencha um inventário gerido com hosts e grupos das contas de computador de um domínio Active Directory, manualmente ou com agendamento.
sidebar_custom_props:
  edition: enterprise
---

# Importar hosts do Active Directory <Enterprise />

Adicione o Active Directory como origem de um [inventário gerido](/user-guide/inventory#managed-inventory). O Semaphore lê as contas de computador do domínio e mantém os hosts e grupos do inventário em sintonia com elas. A sincronização, o agendamento e os hosts importados funcionam como descrito em [Importar hosts do Git](/user-guide/inventory/sources).

## Antes de começar {#before-you-begin}

- Um inventário gerido.
- Controladores de domínio com certificado TLS. O Semaphore liga-se por LDAPS ou StartTLS.
- Uma conta de serviço normal que possa ler as contas de computador. As contas do grupo Protected Users e as contas gMSA não funcionam.
- A palavra-passe da conta no Key Store, como uma chave do tipo **Login with password**. Escreva o nome de utilizador como `svc@corp.example.com` ou `CORP\svc`.

## Adicionar uma origem {#add-a-source}

1. Abra o inventário gerido e selecione o separador **Sources**.
2. Clique em **New source** e selecione **Active Directory** no menu.
3. Preencha **Name** e depois:
   - **Controladores de domínio**: um ou mais nomes, por exemplo `dc01.corp.example.com`. Se for preciso, adicione uma porta: `dc01.corp.example.com:636`.
   - **Conta**: a chave com a conta de serviço.
   - **Pastas**: as pastas a ler, por exemplo `OU=Servers,DC=corp,DC=example,DC=com`. Vazio significa todo o domínio.
   - **Ligação aos servidores Windows**: WinRM (5985), SSH ou **Não definir**.
4. Clique em **Check connection** para ver quantos hosts e grupos a origem vai trazer. Nada é guardado.
5. Clique em **Sync**.

Em **Avançado**:

- **Encriptação**: LDAPS (636) ou StartTLS (389).
- **Certificado da AC (PEM)**: o certificado que assinou o certificado do controlador. Vazio significa os certificados do sistema.
- **Incluir computadores desativados**: desligado por predefinição.
- **Filtro**: um filtro LDAP. A predefinição é `(objectCategory=computer)`.
- **Atributo do nome do host**: a predefinição é `dNSHostName`.
- **Atributos adicionais**: mais campos a copiar para as variáveis do host.

## O que aparece no inventário {#what-appears}

- O nome do host é o nome DNS do computador, em minúsculas.
- Cada caminho de pastas dá um grupo. O nome é formado pelas pastas unidas por `_`, em minúsculas, por exemplo `servers_web`. Um host está no grupo da sua própria pasta. Os grupos das pastas interiores ficam dentro dos grupos das pastas exteriores.
- Cada host tem as variáveis `ad_distinguished_name`, `ad_operating_system` e `ad_operating_system_version`. Cada atributo adicional é acrescentado como `ad_<nome>`.
- Os hosts Windows recebem variáveis de ligação, conforme a sua escolha:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985` e `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` e `ansible_shell_type: cmd`.
  - **Não definir**: sem variáveis de ligação.
- A origem não define a conta para entrar nos servidores. O Ansible usa o nome de usuário e a senha de **User Credentials** do inventário. Para WinRM, selecione ali uma chave do tipo **Login with password**.

## Notas {#notes}

- Os controladores de domínio são tentados pela ordem da lista. Se um não responder, usa-se o seguinte.
- Se a sincronização falhar com «folder … had N computers and now has none», o Semaphore não viu computadores que via antes. Verifique os direitos da conta nessa pasta ou retire a pasta da origem. O inventário fica como estava. Se os computadores já não existem de facto, elimine a origem: os hosts dela são removidos com ela.
- Se o domínio recusar o nome de usuário ou a senha, as sincronizações agendadas da origem param, para que a conta não seja bloqueada. Corrija a chave e clique em **Sync**. Depois disso o agendamento continua.

## Resolução de problemas {#troubleshooting}

O erro de uma sincronização indica o sintoma. A resposta completa do controlador de domínio está no registo do servidor.

| Erro | O que fazer |
| --- | --- |
| `the account is not allowed to sign in` | A conta tem uma restrição: grupo Protected Users, horas de início de sessão ou uma lista de computadores permitidos. Use uma conta de serviço normal. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Corrija a conta no domínio. |
| `the certificate is not trusted` | Cole o certificado raiz da autoridade de certificação do domínio em **CA certificate (PEM)**. Num computador do domínio, `certutil -ca.cert root.cer` guarda-o e `certutil -encode root.cer root.pem` converte-o em PEM. |
| `the certificate is issued for …`, `the certificate has no IP address` | Escreva em **Domain controllers** o nome completo do controlador de domínio, não o nome do domínio nem um endereço IP. |
| `the certificate has expired or is not valid yet` | Verifique o certificado do controlador de domínio e o relógio do servidor Semaphore. |
| `the domain controller does not accept TLS` | O controlador de domínio não tem certificado. Instale um: a origem só funciona sobre TLS. |
| `folder …: not found` | Verifique o caminho da pasta. |
| `no computers found` | Verifique as pastas, o filtro e as permissões da conta. Se os computadores já não existem de facto, elimine a origem: os hosts dela são removidos com ela. |
| `folders … and … give one group …` | Duas pastas dão o mesmo nome de grupo, por exemplo `Web Servers` e `Web_Servers`. Mude o nome de uma delas no domínio ou indique na origem apenas as pastas cujos nomes não coincidem. |
