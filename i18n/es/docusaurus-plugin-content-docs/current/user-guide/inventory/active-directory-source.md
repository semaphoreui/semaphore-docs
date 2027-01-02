---
title: Importar hosts desde Active Directory
description: Rellene un inventario gestionado con hosts y grupos de las cuentas de equipo de un dominio de Active Directory, a mano o con una programación.
sidebar_custom_props:
  edition: enterprise
---

# Importar hosts desde Active Directory <Enterprise />

Añada Active Directory como fuente de un [inventario gestionado](/user-guide/inventory#managed-inventory). Semaphore lee las cuentas de equipo del dominio y mantiene los hosts y grupos del inventario al día con ellas. La sincronización, la programación y los hosts importados funcionan como se describe en [Importar hosts desde Git](/user-guide/inventory/sources).

## Antes de empezar {#before-you-begin}

- Un inventario gestionado.
- Controladores de dominio con certificado TLS. Semaphore se conecta por LDAPS o StartTLS.
- Una cuenta de servicio normal que pueda leer las cuentas de equipo. Las cuentas del grupo Protected Users y las cuentas gMSA no funcionan.
- La contraseña de la cuenta en el Key Store, como una clave de tipo **Login with password**. Escriba el nombre de usuario como `svc@corp.example.com` o `CORP\svc`.

## Añadir una fuente {#add-a-source}

1. Abra el inventario gestionado y seleccione la pestaña **Sources**.
2. Haga clic en **New source** y seleccione **Active Directory** en el menú.
3. Rellene **Name** y después:
   - **Controladores de dominio**: uno o más nombres, por ejemplo `dc01.corp.example.com`. Añada un puerto si es necesario: `dc01.corp.example.com:636`.
   - **Cuenta**: la clave con la cuenta de servicio.
   - **Carpetas**: las carpetas que se leen, por ejemplo `OU=Servers,DC=corp,DC=example,DC=com`. Vacío significa todo el dominio.
   - **Conexión a servidores Windows**: WinRM (5985), SSH o **No establecer**.
4. Haga clic en **Check connection** para ver cuántos hosts y grupos traerá el origen. No se guarda nada.
5. Haga clic en **Sync**.

En **Avanzado**:

- **Cifrado**: LDAPS (636) o StartTLS (389).
- **Certificado de CA (PEM)**: el certificado que firmó el certificado del controlador. Vacío significa los certificados del sistema.
- **Incluir equipos deshabilitados**: desactivado por defecto.
- **Filtro**: un filtro LDAP. Por defecto es `(objectCategory=computer)`.
- **Atributo de nombre de host**: por defecto es `dNSHostName`.
- **Atributos adicionales**: más campos que se copian a las variables del host.

## Qué aparece en el inventario {#what-appears}

- El nombre del host es el nombre DNS del equipo, en minúsculas.
- Cada ruta de carpetas da un grupo. Su nombre son las carpetas unidas con `_`, en minúsculas, por ejemplo `servers_web`. Un host está en el grupo de su propia carpeta. Los grupos de las carpetas internas están dentro de los grupos de las carpetas externas.
- Cada host tiene las variables `ad_distinguished_name`, `ad_operating_system` y `ad_operating_system_version`. Cada atributo adicional se añade como `ad_<nombre>`.
- Los hosts Windows reciben variables de conexión, según su elección:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985` y `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` y `ansible_shell_type: cmd`.
  - **No establecer**: sin variables de conexión.
- El origen no define la cuenta para iniciar sesión en los servidores. Ansible toma el nombre de usuario y la contraseña de **User Credentials** del inventario. Para WinRM, seleccione allí una clave de tipo **Login with password**.

## Notas {#notes}

- Los controladores de dominio se prueban en el orden de la lista. Si uno no responde, se usa el siguiente.
- Si la sincronización falla con «folder … had N computers and now has none», Semaphore no vio equipos que sí veía antes. Compruebe los derechos de la cuenta sobre esa carpeta o quite la carpeta de la fuente. El inventario se queda como estaba. Si los equipos ya no existen de verdad, elimine el origen: sus hosts se eliminan con él.
- Si el dominio rechaza el nombre de usuario o la contraseña, las sincronizaciones programadas del origen se detienen para que la cuenta no se bloquee. Corrija la clave y haga clic en **Sync**. Después la programación continúa.

## Solución de problemas {#troubleshooting}

El error de una sincronización indica el síntoma. La respuesta completa del controlador de dominio está en el registro del servidor.

| Error | Qué hacer |
| --- | --- |
| `the account is not allowed to sign in` | La cuenta está restringida: grupo Protected Users, horas de inicio de sesión o una lista de equipos permitidos. Use una cuenta de servicio normal. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Corrija la cuenta en el dominio. |
| `the certificate is not trusted` | Pegue el certificado raíz de la autoridad de certificación del dominio en **CA certificate (PEM)**. En un equipo del dominio, `certutil -ca.cert root.cer` lo guarda y `certutil -encode root.cer root.pem` lo convierte a PEM. |
| `the certificate is issued for …`, `the certificate has no IP address` | Escriba en **Domain controllers** el nombre completo del controlador de dominio, no el nombre del dominio ni una dirección IP. |
| `the certificate has expired or is not valid yet` | Compruebe el certificado del controlador de dominio y el reloj del servidor de Semaphore. |
| `the domain controller does not accept TLS` | El controlador de dominio no tiene certificado. Instale uno: el origen solo funciona sobre TLS. |
| `folder …: not found` | Compruebe la ruta de la carpeta. |
| `no computers found` | Compruebe las carpetas, el filtro y los permisos de la cuenta. Si los equipos ya no existen de verdad, elimine el origen: sus hosts se eliminan con él. |
| `folders … and … give one group …` | Dos carpetas dan el mismo nombre de grupo, por ejemplo `Web Servers` y `Web_Servers`. Cambie el nombre de una de ellas en el dominio o indique en el origen solo las carpetas cuyos nombres no coinciden. |
