---
title: Importar hosts do NetBox
description: Preencha um inventário gerido com dispositivos e máquinas virtuais do NetBox, com grupos criados a partir de sites, funções e outros campos, manualmente ou por agendamento.
sidebar_custom_props:
  edition: enterprise
---

# Importar hosts do NetBox <Enterprise />

Adicione o NetBox como origem de um [inventário gerido](/user-guide/inventory#managed-inventory). O Semaphore lê os dispositivos e as máquinas virtuais do NetBox e mantém os hosts e os grupos do inventário em sincronia com eles. A sincronização, o agendamento e os hosts importados funcionam como descrito em [Importar hosts do Git](/user-guide/inventory/sources).

## Antes de começar {#before-you-begin}

- Um inventário gerido.
- O endereço do NetBox, por exemplo `https://netbox.example.com`.
- Um token de API que possa ler. Um token só de leitura é suficiente.
- O token no Key Store, como uma chave do tipo **Texto**.

## Adicionar uma origem {#add-a-source}

1. Abra o inventário gerido e selecione o separador **Sources**.
2. Clique em **New source** e selecione **NetBox** no menu.
3. Preencha **Name** e depois:
   - **Endereço do NetBox**: o endereço do NetBox.
   - **Token**: a chave com o token.
   - **O que obter**: **Dispositivos e máquinas virtuais**, **Apenas dispositivos**, ou **Apenas máquinas virtuais**.
   - **Filtro**: condições que restringem os hosts, por exemplo `status` = `active`. Use os parâmetros da API do NetBox.
   - **Agrupar por**: os campos que formam os grupos, por exemplo `site` e `role`.
4. Clique em **Check connection** para ver quantos hosts e grupos a origem trará. Nada é guardado.
5. Clique em **Sync**.

Em **Avançado** pode desativar **Verificar o certificado**, escolher o **Endereço de ligação** (principal ou fora de banda), obter o **Nome do anfitrião** de outro campo adicionar **Variáveis próprias** a partir dos campos de um registo e ativar **Nomes de grupos sem prefixo** para obter `router` em vez de `role_router`. Para um NetBox com um certificado de uma autoridade de certificação interna, cole o certificado dessa autoridade em **Certificado da AC (PEM)**.

## O que aparece no inventário {#what-appears}

- O nome do host é o nome do registo. Um registo sem nome recebe `device_<id>`. Um espaço, uma vírgula, um parêntese ou dois pontos no nome passam a `_`.
- Os registos com o mesmo nome são todos ignorados. Ficam listados no cartão da origem.
- Um host recebe `ansible_host` com o seu endereço de ligação e variáveis como `status`, `tags` e `custom_fields`.
- Com `site` em **Agrupar por**, a variável `site: dc1` dá o grupo `site_dc1`. Com **Nomes no plural**, a variável é `sites: [dc1]` e o grupo é `sites_dc1`.
- Se existirem localizações com o mesmo nome em sites diferentes, os seus hosts ficam num só grupo, e este grupo não é colocado dentro dos grupos de sites. O mesmo vale para as regiões e os grupos de sites.

## Resolução de problemas {#troubleshooting}

Um erro da sincronização ou de **Check connection** indica o sintoma. O inventário fica como estava.

| Erro | O que verificar |
| --- | --- |
| `NetBox refused the token` | O token está errado, expirou ou foi desativado. |
| `the token cannot read <part>` | Dê ao token permissão para ler essa parte do NetBox, por exemplo os clusters. |
| `NetBox has no filter "<name>" for devices` | Verifique como o parâmetro está escrito em **Filtro**. O mesmo texto com `for virtual machines` significa que o parâmetro existe só para dispositivos. |
| `no host has the field "<path>"` | Verifique o caminho do campo em **Agrupar por**, **Nome do anfitrião** ou **Variáveis próprias**. |
| `NetBox answered with <n> of <total> devices` | O NetBox não devolveu todos os registos. Verifique a carga e os registos do NetBox e sincronize de novo. |
| `no hosts found` | Verifique **Filtro** e as permissões do token. Os hosts da origem ficam no inventário. |
| `the token of the source must be a string key` | Selecione em **Token** uma chave do tipo **Texto**. |
