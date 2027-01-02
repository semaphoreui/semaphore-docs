---
title: Entornos de ejecución
description: Describa una imagen de contenedor una vez, con su política de descarga y su credencial, y ejecute plantillas en ella en runners de Docker y Kubernetes.
---

# Entornos de ejecución <FeatureState feature="execution-environments" />

Un entorno de ejecución es una imagen de contenedor con las herramientas que necesitan sus tareas: una versión de Ansible, colecciones, un binario de Terraform, paquetes del sistema. La imagen se describe una vez en el proyecto, junto con su política de descarga y la credencial de su registro, y se elige en cualquier plantilla.

Los entornos se aplican en los runners con el [ejecutor Docker o Kubernetes](/admin-guide/executors). Una tarea con entorno nunca se ejecuta en el servidor ni en un runner con el ejecutor local: si no hay un runner adecuado, falla con un mensaje que indica lo que falta.

## Crear un entorno {#create-an-environment}

Abra **Execution Environments** en el menú del proyecto y haga clic en **New Environment**. Se necesita el mismo permiso que para el [Almacén de claves](/user-guide/key-store).

| Campo | Descripción |
|---|---|
| **Name** | Único en el proyecto. |
| **Image** | La referencia completa de la imagen, por ejemplo `quay.io/ansible/awx-ee:24.6.1`. Es preferible una etiqueta de versión o un digest a `latest`: las ejecuciones siguen siendo reproducibles. |
| **Pull policy** | **Always**, **If not present**, **Never** o **As set on the runner**. En Docker, `always` o `never` en la configuración del runner prevalece sobre el entorno. |
| **Registry credential** | Una clave de tipo **Login with password** para una imagen privada. Déjelo vacío para una pública. |

## Elegir el entorno de una plantilla {#choose-the-environment-of-a-template}

El campo **Execution environment** de una [plantilla de tareas](/user-guide/task-templates) ofrece:

- **Default**: el entorno definido como **Default execution environment** en los [ajustes del proyecto](/user-guide/projects/settings), si existe. Las plantillas de agentes de IA no toman el predeterminado, porque un agente necesita su propio comando en la imagen.
- **Do not use**: la tarea se ejecuta según la configuración del runner, aunque el proyecto tenga un entorno predeterminado.
- Uno de los entornos del proyecto.

Una tarea guarda el nombre, la imagen y la política de descarga al crearse, así que editar el entorno no cambia las tareas existentes. Un entorno no se puede eliminar mientras lo use una plantilla o sea el predeterminado del proyecto.

## Registros privados {#private-registries}

La credencial se descifra en el servidor y se envía al runner solo con las tareas de este entorno. En Docker se usa en la propia descarga. En Kubernetes el runner crea un Secret temporal de descarga y lo elimina después de la tarea. La contraseña no se escribe en el registro de la tarea.

:::warning
Cualquier entorno con **If not present**, también en otros proyectos, usa una imagen que ya está en el host de Docker sin comprobar la credencial. En un runner compartido entre proyectos, establezca la política de descarga `always` en la configuración del runner.
:::

## Actualizar desde el campo Executor image {#upgrade-from-the-executor-image-field}

Las versiones anteriores guardaban la imagen en el campo **Executor image** de una plantilla. La actualización crea un entorno por cada imagen única del proyecto y vincula las plantillas con él; el campo desaparece de la interfaz y de la API. Una plantilla con imagen que se ejecutaba en el servidor o en un runner local ignoraba el campo; ahora sus tareas fallan. El registro del servidor durante la actualización nombra cada plantilla convertida: elija **Do not use** en las que deban seguir ejecutándose en el host.

La edición de código abierto no puede ejecutar tareas en contenedores. Tras pasar de Pro a ella, las tareas con un entorno fallan en lugar de ejecutarse en el host: elija **Do not use** en sus plantillas y vacíe **Default execution environment** en los ajustes del proyecto.
