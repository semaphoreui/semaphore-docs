---
title: Ausführungsumgebungen
description: Beschreiben Sie ein Container-Image einmal, mit Pull-Policy und Registry-Zugang, und führen Sie Task Templates darin auf Docker- und Kubernetes-Runnern aus.
---

# Ausführungsumgebungen <FeatureState feature="execution-environments" />

Eine Ausführungsumgebung ist ein Container-Image mit den Werkzeugen, die Ihre Tasks brauchen: eine Ansible-Version, Collections, eine Terraform-Binärdatei, Systempakete. Sie beschreiben das Image einmal im Projekt, zusammen mit der Pull-Policy und den Zugangsdaten der Registry, und wählen es in jedem Template aus.

Umgebungen gelten auf Runnern mit dem [Docker- oder Kubernetes-Executor](/admin-guide/executors). Ein Task mit einer Umgebung läuft nie auf dem Server oder auf einem Runner mit dem lokalen Executor: Gibt es keinen passenden Runner, schlägt er mit einer Meldung fehl, die sagt, was fehlt.

## Umgebung anlegen {#create-an-environment}

Öffnen Sie **Execution Environments** im Projektmenü und klicken Sie auf **New Environment**. Dafür ist dieselbe Berechtigung nötig wie für den [Key Store](/user-guide/key-store).

| Feld | Beschreibung |
|---|---|
| **Name** | Eindeutig im Projekt. |
| **Image** | Die vollständige Image-Referenz, zum Beispiel `quay.io/ansible/awx-ee:24.6.1`. Ein Versions-Tag oder ein Digest ist besser als `latest`: Läufe bleiben reproduzierbar. |
| **Pull policy** | **Always**, **If not present**, **Never** oder **As set on the runner**. Bei Docker hat `always` oder `never` in der Konfiguration des Runners Vorrang vor der Umgebung. |
| **Registry credential** | Ein Schlüssel vom Typ **Login with password** für ein privates Image. Für ein öffentliches bleibt das Feld leer. |

## Umgebung eines Templates wählen {#choose-the-environment-of-a-template}

Das Feld **Execution environment** eines [Task Templates](/user-guide/task-templates) bietet:

- **Default**: die Umgebung, die in den [Projekteinstellungen](/user-guide/projects/settings) als **Default execution environment** gesetzt ist, falls vorhanden. Templates für KI-Agenten übernehmen den Standard nicht, weil ein Agent seinen eigenen Befehl im Image braucht.
- **Do not use**: Der Task läuft so, wie es auf dem Runner konfiguriert ist, auch wenn das Projekt einen Standard hat.
- Eine der Umgebungen des Projekts.

Ein Task speichert Name, Image und Pull-Policy beim Anlegen, daher ändert das Bearbeiten der Umgebung bestehende Tasks nicht. Eine Umgebung kann nicht gelöscht werden, solange ein Template sie verwendet oder sie der Standard des Projekts ist.

## Private Registries {#private-registries}

Die Zugangsdaten werden auf dem Server entschlüsselt und nur mit den Tasks dieser Umgebung an den Runner gesendet. Bei Docker werden sie für den Pull selbst verwendet. Bei Kubernetes legt der Runner ein temporäres Pull-Secret an und löscht es nach dem Task. Das Passwort erscheint nicht im Task-Log.

:::warning
Ein Image, das bereits auf dem Docker-Host liegt, verwendet jede Umgebung mit **If not present** ohne Prüfung der Zugangsdaten, auch in anderen Projekten. Setzen Sie auf einem Runner, den sich mehrere Projekte teilen, in der Konfiguration des Runners die Pull Policy `always`.
:::

## Umstieg vom Feld Executor image {#upgrade-from-the-executor-image-field}

Frühere Versionen speicherten das Image im Feld **Executor image** eines Templates. Das Upgrade legt für jedes eindeutige Image eines Projekts eine Umgebung an und verknüpft die Templates damit; das Feld entfällt in der Oberfläche und in der API. Ein Template mit Image, das auf dem Server oder einem lokalen Runner lief, ignorierte das Feld bisher; jetzt schlagen seine Tasks fehl. Das Server-Log des Upgrades nennt jedes umgestellte Template: Wählen Sie **Do not use** in denen, die weiter auf dem Host laufen sollen.

Die Open-Source-Edition kann keine Tasks in Containern ausführen. Nach einem Wechsel von Pro schlagen Tasks mit einer Umgebung fehl, statt auf dem Host zu laufen: Wählen Sie **Do not use** in den betroffenen Templates und leeren Sie **Default execution environment** in den Projekteinstellungen.
