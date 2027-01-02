---
title: Importar hosts desde NetBox
description: Rellene un inventario administrado con dispositivos y máquinas virtuales de NetBox, con grupos creados a partir de sitios, roles y otros campos, a mano o por horario.
sidebar_custom_props:
  edition: enterprise
---

# Importar hosts desde NetBox <Enterprise />

Agregue NetBox como fuente de un [inventario administrado](/user-guide/inventory#managed-inventory). Semaphore lee los dispositivos y las máquinas virtuales de NetBox y mantiene los hosts y grupos del inventario en sincronía con ellos. La sincronización, el horario y los hosts importados funcionan como se describe en [Importar hosts desde Git](/user-guide/inventory/sources).

## Antes de empezar {#before-you-begin}

- Un inventario administrado.
- La dirección de NetBox, por ejemplo `https://netbox.example.com`.
- Un token de API que pueda leer. Un token de solo lectura es suficiente.
- El token en el Key Store, como una clave de tipo **Cadena**.

## Agregar una fuente {#add-a-source}

1. Abra el inventario administrado y seleccione la pestaña **Sources**.
2. Haga clic en **New source** y seleccione **NetBox** en el menú.
3. Rellene **Name** y después:
   - **Dirección de NetBox**: la dirección de NetBox.
   - **Token**: la clave con el token.
   - **Qué tomar**: **Dispositivos y máquinas virtuales**, **Solo dispositivos**, o **Solo máquinas virtuales**.
   - **Filtro**: condiciones que reducen los hosts, por ejemplo `status` = `active`. Use los parámetros de la API de NetBox.
   - **Agrupar por**: los campos que crean grupos, por ejemplo `site` y `role`.
4. Haga clic en **Check connection** para ver cuántos hosts y grupos traerá la fuente. No se guarda nada.
5. Haga clic en **Sync**.

En **Avanzado** puede desactivar **Verificar el certificado**, elegir la **Dirección de conexión** (principal o fuera de banda), tomar el **Nombre del host** de otro campo agregar **Variables propias** a partir de los campos de un registro y activar **Nombres de grupo sin prefijo** para obtener `router` en lugar de `role_router`. Para un NetBox con un certificado de una entidad de certificación interna, pegue el certificado de esa entidad en **Certificado de CA (PEM)**.

## Qué aparece en el inventario {#what-appears}

- El nombre del host es el nombre del registro. Un registro sin nombre recibe `device_<id>`. Un espacio, una coma, un paréntesis o dos puntos en el nombre se convierten en `_`.
- Los registros con el mismo nombre se omiten todos. Aparecen en la tarjeta de la fuente.
- Un host recibe `ansible_host` con su dirección de conexión y variables como `status`, `tags` y `custom_fields`.
- Con `site` en **Agrupar por**, la variable `site: dc1` da el grupo `site_dc1`. Con **Nombres en plural** la variable es `sites: [dc1]` y el grupo es `sites_dc1`.
- Si existen ubicaciones con el mismo nombre en sitios distintos, sus hosts van a un solo grupo, y este grupo no se coloca dentro de los grupos de sitios. Lo mismo vale para las regiones y los grupos de sitios.

## Solución de problemas {#troubleshooting}

Un error de la sincronización o de **Check connection** nombra el síntoma. El inventario queda como estaba.

| Error | Qué comprobar |
| --- | --- |
| `NetBox refused the token` | El token es incorrecto, ha caducado o está desactivado. |
| `the token cannot read <part>` | Dé al token permiso para leer esa parte de NetBox, por ejemplo los clústeres. |
| `NetBox has no filter "<name>" for devices` | Compruebe cómo está escrito el parámetro en **Filtro**. El mismo texto con `for virtual machines` significa que el parámetro existe solo para dispositivos. |
| `no host has the field "<path>"` | Compruebe la ruta del campo en **Agrupar por**, **Nombre del host** o **Variables propias**. |
| `NetBox answered with <n> of <total> devices` | NetBox no entregó todos los registros. Compruebe la carga y los registros de NetBox y sincronice de nuevo. |
| `no hosts found` | Compruebe **Filtro** y los permisos del token. Los hosts de la fuente siguen en el inventario. |
| `the token of the source must be a string key` | Seleccione en **Token** una clave de tipo **Cadena**. |
