---
title: Importar hosts desde Git
description: Rellene un inventario gestionado con hosts, grupos y variables de un archivo de inventario de Ansible en un repositorio Git y manténgalo sincronizado con el archivo.
---

# Importar hosts desde Git

Si sus hosts ya están descritos en un archivo de inventario de Ansible, añada ese archivo como fuente de un [inventario gestionado](/user-guide/inventory#managed-inventory). Semaphore lee el archivo y mantiene los hosts, grupos y variables del inventario sincronizados con él, así que no hace falta copiarlos a mano.

Para leer los hosts desde Active Directory, consulte [Importar hosts desde Active Directory](/user-guide/inventory/active-directory-source). Para NetBox, consulte [Importar hosts desde NetBox](/user-guide/inventory/netbox-source).

## Antes de empezar {#before-you-begin}

- Un inventario gestionado y un repositorio del proyecto que contenga el archivo de inventario. Se usan la rama y la clave de acceso del repositorio.
- Ansible instalado en el servidor de Semaphore. La imagen oficial de Docker lo incluye.
- Acceso del servidor al repositorio.

## Añadir una fuente {#add-a-source}

1. Abra el inventario gestionado y seleccione la pestaña **Sources**.
2. Haga clic en **New source**.
3. Rellene **Name**, **Repository** y **Path**. La ruta es el archivo de inventario en el repositorio, por ejemplo `inventory/prod.yml`, o un directorio con archivos de inventario.
4. Haga clic en **Sync**.

La tarjeta de la fuente muestra **Syncing…** y después **Success** o **Failed**. Tras una sincronización correcta muestra cuántos hosts y grupos se añadieron, cambiaron y eliminaron. Tras una fallida muestra el error, y el inventario queda como estaba.

## Qué hace Sync {#what-sync-does}

- Lleva los hosts, grupos, miembros de grupos y variables al estado del archivo y elimina lo que ya no está en él. Vuelva a ejecutarlo después de cambiar el archivo.
- Nunca toca los hosts y grupos manuales ni los de otras fuentes. Si el archivo tiene un nombre que ya tiene un host o grupo manual, la fuente se lo queda y sus variables vienen del archivo. Un nombre que pertenece a otra fuente se omite.
- Las variables del grupo `all` se muestran en la pestaña **Variables**, en un bloque de solo lectura con el nombre de la fuente. Si solo cambiaron estas variables, la tarjeta muestra **variables changed**.

## Sincronizar según una programación {#schedule}

Para mantener el inventario al día sin pulsar **Sync**, edite la fuente, active **Sync on a schedule** y defina **Interval** en minutos.

- La siguiente sincronización empieza en el plazo de un minuto después de que haya pasado el intervalo desde el final de la anterior. Una sincronización manual reinicia el intervalo.
- Una sincronización fallida no cambia nada y se repite después del intervalo.
- Una sincronización programada que cambió el inventario se registra en el registro de auditoría con el sistema como actor.
- Para pausar la programación, desactive la casilla. El intervalo se conserva.

## Sincronizar antes de una tarea {#sync-before-a-task}

Para asegurarse de que una tarea se ejecute sobre hosts actualizados, iníciela desde un [flujo de trabajo](/user-guide/workflows#sync-inventory-nodes) con un nodo **Sincronizar inventario** antes de la tarea. La tarea se inicia solo después de que todas las fuentes del inventario se hayan sincronizado, y no se inicia si una fuente falla.

## Hosts y grupos importados {#imported}

Bajo el nombre de un host o grupo importado verá el nombre de su fuente. Los manuales no tienen etiqueta, y puede filtrar las listas por **Source**.

No puede renombrar ni eliminar un host o grupo importado, ni cambiar sus variables. Cambie el archivo y haga clic en **Sync**. Sí puede activar o desactivar un host importado, editar su descripción y añadirlo a grupos manuales.

Si una sincronización toma un host manual mientras lo edita, el guardado se rechaza con «owner changed, reload and retry». Recargue la página.

## Límites {#limits}

- Solo se leen archivos YAML e INI estáticos. Los scripts de inventario y los archivos de configuración de plugins no se ejecutan.
- Si un directorio tiene un archivo que no se puede leer como inventario, la sincronización falla y no se cambia nada.
- Un archivo cifrado por completo con Ansible Vault hace fallar la sincronización. Un valor cifrado en línea con `!vault` funciona.
- Los nombres que Semaphore no acepta, como un nombre de host con dos puntos, se omiten. La tarjeta muestra cuántos y cuáles.
- Un repositorio que contiene un enlace simbólico que apunta fuera de él no puede ser una fuente.
- Al eliminar una fuente se eliminan sus hosts y grupos. Los hosts manuales permanecen.
