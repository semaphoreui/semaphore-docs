---
title: Servidor Galaxy
description: Guarde colecciones de Ansible en Semaphore para que las tareas las instalen aunque el servidor Galaxy público no funcione, y suba sus propias colecciones.
sidebar_custom_props:
  edition: pro
---

# Servidor Galaxy <FeatureState feature="galaxy-server" />

Semaphore incluye un servidor Galaxy para colecciones de Ansible. Reenvía las peticiones al servidor Galaxy público, guarda una copia de cada colección que descarga y la entrega cuando el servidor público no funciona. Los administradores también pueden subir sus propias colecciones.

## Cómo funciona {#how-it-works}

Cuando una plantilla usa el servidor Galaxy, Semaphore busca una colección en este orden:

1. **Versiones subidas.** Si un administrador subió la colección, solo están disponibles las versiones subidas.
2. **El servidor de origen**, `https://galaxy.ansible.com` de forma predeterminada. Semaphore guarda cada versión que descarga una tarea.
3. **Versiones en caché**, cuando el servidor de origen no responde.

Una colección subida oculta todas las versiones públicas del mismo nombre. Nadie puede sustituir su colección interna publicando una versión superior con ese nombre en el servidor público.

Los archivos se guardan en la base de datos de Semaphore. Todos los nodos de una instalación de alta disponibilidad entregan las mismas colecciones, y la base de datos y sus copias de seguridad crecen según el tamaño de los archivos.

## Activar el servidor {#turn-on}

El servidor Galaxy está desactivado de forma predeterminada. Actívelo en el archivo de configuración y reinicie Semaphore:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

La variable de entorno es `SEMAPHORE_GALAXY_ENABLED`. En una instalación de alta disponibilidad, configúrela en todos los nodos.

Mientras el servidor está desactivado, la página **Galaxy server** solo muestra cómo activarlo, y las tareas de las plantillas que lo usan fallan. Las colecciones subidas anteriormente se conservan.

## Usarlo en una plantilla {#use-in-a-template}

1. Abra una plantilla de Ansible y haga clic en el botón de edición.
2. En **Ansible options**, marque **Use the Semaphore Galaxy server** y guarde la plantilla.

![Formulario de una plantilla de Ansible con la opción Use the Semaphore Galaxy server marcada](/assets/galaxy-server-template.webp)

Las tareas de esta plantilla instalan ahora desde Semaphore las colecciones de `requirements.yml`. La opción sustituye los servidores Galaxy de su `ansible.cfg`.

## Subir una colección {#upload}

1. Cree el archivo:

   ```bash
   ansible-galaxy collection build
   ```

2. Abra el menú de administración en la esquina inferior izquierda y seleccione **Galaxy server**.
3. Haga clic en **Upload collection** y elija el archivo `.tar.gz`. Puede ocupar hasta 100 MB.

![Página Galaxy server con colecciones subidas y en caché](/assets/galaxy-server-page.webp)

**Source** muestra de dónde procede una versión: **Uploaded**, subida por un administrador, o **Cached**, copiada del servidor de origen. Para sustituir una versión subida, elimínela primero.

Semaphore solo repite la instalación cuando cambia el archivo de requisitos o la elección del servidor. Después de subir una versión nueva, cambie la versión en `requirements.yml`.

## Eliminar una versión {#delete}

Haga clic en el botón de eliminar al final de la fila y confirme. Las tareas ya no pueden instalar esta versión desde Semaphore, salvo que sea pública: en ese caso Semaphore la descarga de nuevo cuando una tarea la necesita. Cuando no queda ninguna versión subida de una colección, Semaphore la busca en el servidor de origen.

## Cambiar el servidor de origen {#upstream}

Para obtener las colecciones de otro servidor Galaxy, por ejemplo uno de su propia red, indique su dirección en el archivo de configuración:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

La variable de entorno es `SEMAPHORE_GALAXY_UPSTREAM_URL`. El servidor debe admitir la API v3 de Galaxy y permitir descargas sin iniciar sesión.

## Limitar la caché {#cache}

Las versiones en caché ocupan como máximo 5 GB en la base de datos. Cuando una versión nueva no cabe, Semaphore elimina las que llevan más tiempo sin usarse. Para cambiar el límite, indíquelo en bytes en el archivo de configuración, por ejemplo 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

La variable de entorno es `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. La página **Galaxy server** muestra qué parte del límite está en uso.

Las colecciones subidas no cuentan y nunca se eliminan. Tampoco se elimina una versión usada en las últimas dos horas. Si no hay espacio, la tarea recibe la colección igualmente, pero Semaphore no guarda una copia. Elija un límite en el que quepan todas las versiones que sus tareas necesitan mientras el servidor público no está disponible.

## Límites {#limits}

- Solo se entregan colecciones. Los roles se siguen instalando desde su servidor habitual.
- Un requisito con su propio `source` o una dirección Git se sigue instalando desde allí.
- Una tarea falla si **Collection install args** contiene `--server`.
- Los [ejecutores Docker y Kubernetes](/admin-guide/executors) no instalan `requirements.yml`.
- Actualice los runners remotos antes de activar la opción: los antiguos la ignoran.
- Los runners se conectan a la dirección de `web_host`. Use HTTPS, porque con HTTP el token de la tarea se envía sin cifrar. Para una autoridad de certificación privada, configure `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` no se aplica a las colecciones.
- No se entregan las firmas de las colecciones.

## Qué sigue {#whats-next}

- [Requisitos de Galaxy](/user-guide/apps/ansible#galaxy-requirements) — cómo instala Semaphore los roles y las colecciones.
- [Opciones de configuración](/reference/configuration#tasks) — la opción del servidor de origen.
- [Eventos de auditoría](/reference/audit-events#system-and-audit) — los eventos de colecciones subidas y eliminadas.
