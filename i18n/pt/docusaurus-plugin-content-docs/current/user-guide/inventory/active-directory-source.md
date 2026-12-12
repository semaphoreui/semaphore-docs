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
4. Clique em **Sync**.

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
- Se a sincronização falhar com «folder … had N computers and now has none», o Semaphore não viu computadores que via antes. Verifique os direitos da conta nessa pasta ou retire a pasta da origem. O inventário fica como estava.
- Se o domínio recusar o nome de usuário ou a senha, as sincronizações agendadas da origem param, para que a conta não seja bloqueada. Corrija a chave e clique em **Sync**. Depois disso o agendamento continua.
