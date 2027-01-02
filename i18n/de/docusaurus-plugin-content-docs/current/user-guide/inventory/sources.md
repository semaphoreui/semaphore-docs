---
title: Hosts aus Git importieren
description: Füllen Sie ein Managed Inventory mit Hosts, Gruppen und Variablen aus einer Ansible-Inventory-Datei in einem Git-Repository und halten Sie es mit der Datei synchron.
---

# Hosts aus Git importieren

Wenn Ihre Hosts bereits in einer Ansible-Inventory-Datei beschrieben sind, fügen Sie diese Datei als Quelle eines [Managed Inventory](/user-guide/inventory#managed-inventory) hinzu. Semaphore liest die Datei und hält Hosts, Gruppen und Variablen des Inventory mit ihr synchron, sodass Sie sie nicht von Hand kopieren müssen.

Um Hosts aus Active Directory zu lesen, siehe [Hosts aus Active Directory importieren](/user-guide/inventory/active-directory-source). Für NetBox siehe [Hosts aus NetBox importieren](/user-guide/inventory/netbox-source).

## Voraussetzungen {#before-you-begin}

- Ein Managed Inventory und ein Repository des Projekts, das die Inventory-Datei enthält. Branch und Zugriffsschlüssel des Repositorys werden verwendet.
- Ansible, installiert auf dem Semaphore-Server. Das offizielle Docker-Image enthält es.
- Zugriff des Servers auf das Repository.

## Quelle hinzufügen {#add-a-source}

1. Öffnen Sie das Managed Inventory und wählen Sie den Tab **Sources**.
2. Klicken Sie auf **New source**.
3. Füllen Sie **Name**, **Repository** und **Path** aus. Der Pfad ist die Inventory-Datei im Repository, zum Beispiel `inventory/prod.yml`, oder ein Verzeichnis mit Inventory-Dateien.
4. Klicken Sie auf **Sync**.

Die Karte der Quelle zeigt **Syncing…**, danach **Success** oder **Failed**. Nach einer erfolgreichen Synchronisierung zeigt sie, wie viele Hosts und Gruppen hinzugefügt, geändert und entfernt wurden. Nach einer fehlgeschlagenen zeigt sie den Fehler, und das Inventory bleibt unverändert.

## Was Sync macht {#what-sync-does}

- Es bringt Hosts, Gruppen, Gruppenmitglieder und Variablen auf den Stand der Datei und entfernt, was nicht mehr in der Datei steht. Führen Sie es erneut aus, nachdem Sie die Datei geändert haben.
- Es verändert nie manuelle Hosts und Gruppen oder die anderer Quellen. Hat ein manueller Host oder eine manuelle Gruppe bereits einen Namen aus der Datei, übernimmt die Quelle ihn, und seine Variablen stammen aus der Datei. Ein Name, den eine andere Quelle besitzt, wird übersprungen.
- Variablen der Gruppe `all` erscheinen auf dem Tab **Variables** in einem schreibgeschützten Block mit dem Namen der Quelle. Haben sich nur diese Variablen geändert, zeigt die Karte **variables changed**.

## Nach Zeitplan synchronisieren {#schedule}

Damit das Inventory ohne Klick auf **Sync** aktuell bleibt, bearbeiten Sie die Quelle, schalten Sie **Sync on a schedule** ein und legen Sie **Interval** in Minuten fest.

- Die nächste Synchronisierung startet innerhalb einer Minute, nachdem seit dem Ende der vorherigen das Intervall vergangen ist. Eine manuelle Synchronisierung startet das Intervall neu.
- Eine fehlgeschlagene Synchronisierung ändert nichts und wird nach dem Intervall wiederholt.
- Eine geplante Synchronisierung, die das Inventory geändert hat, wird im Audit-Log mit dem System als Akteur vermerkt.
- Um den Zeitplan anzuhalten, schalten Sie das Kontrollkästchen aus. Das Intervall bleibt erhalten.

## Vor einem Task synchronisieren {#sync-before-a-task}

Damit ein Task sicher auf aktuellen Hosts läuft, starten Sie ihn aus einem [Workflow](/user-guide/workflows#sync-inventory-nodes) mit einem **Sync inventory**-Node vor dem Task. Der Task startet erst, nachdem jede Quelle des Inventory synchronisiert wurde, und startet nicht, wenn eine Quelle fehlschlägt.

## Importierte Hosts und Gruppen {#imported}

Unter dem Namen eines importierten Hosts oder einer importierten Gruppe sehen Sie den Namen ihrer Quelle. Manuelle haben keine Beschriftung, und Sie können die Listen nach **Source** filtern.

Sie können einen importierten Host oder eine importierte Gruppe nicht umbenennen oder löschen und ihre Variablen nicht ändern. Ändern Sie die Datei und klicken Sie auf **Sync**. Sie können einen importierten Host weiterhin ein- und ausschalten, seine Beschreibung bearbeiten und ihn manuellen Gruppen hinzufügen.

Übernimmt eine Synchronisierung einen manuellen Host, während Sie ihn bearbeiten, wird das Speichern mit „owner changed, reload and retry“ abgelehnt. Laden Sie die Seite neu.

## Einschränkungen {#limits}

- Es werden nur statische YAML- und INI-Dateien gelesen. Inventory-Skripte und Plugin-Konfigurationsdateien werden nicht ausgeführt.
- Enthält ein Verzeichnis eine Datei, die nicht als Inventory gelesen werden kann, schlägt die Synchronisierung fehl, und nichts wird geändert.
- Eine vollständig mit Ansible Vault verschlüsselte Datei lässt die Synchronisierung fehlschlagen. Ein inline mit `!vault` verschlüsselter Wert funktioniert.
- Namen, die Semaphore nicht akzeptiert, etwa ein Hostname mit Doppelpunkt, werden übersprungen. Die Karte zeigt, wie viele und welche.
- Ein Repository mit einem symbolischen Link, der nach außerhalb zeigt, kann keine Quelle sein.
- Beim Löschen einer Quelle werden ihre Hosts und Gruppen mit gelöscht. Manuelle Hosts bleiben erhalten.
