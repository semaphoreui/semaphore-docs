---
title: Galaxy-Server
description: Halten Sie Ansible-Collections in Semaphore vor, damit Tasks sie auch bei ausgefallenem öffentlichem Galaxy-Server installieren, und laden Sie eigene Collections hoch.
sidebar_custom_props:
  edition: pro
---

# Galaxy-Server <FeatureState feature="galaxy-server" />

Semaphore enthält einen eingebauten Galaxy-Server für Ansible-Collections. Er leitet Anfragen an den öffentlichen Galaxy-Server weiter, behält eine Kopie jeder heruntergeladenen Collection und liefert diese Kopie aus, wenn der öffentliche Server ausfällt. Administratoren können außerdem eigene Collections hochladen.

## Funktionsweise {#how-it-works}

Wenn ein Template den Galaxy-Server verwendet, sucht Semaphore eine Collection in dieser Reihenfolge:

1. **Hochgeladene Versionen.** Hat ein Administrator die Collection hochgeladen, sind nur die hochgeladenen Versionen verfügbar.
2. **Der Upstream-Server**, standardmäßig `https://galaxy.ansible.com`. Semaphore behält jede Version, die ein Task herunterlädt.
3. **Zwischengespeicherte Versionen**, wenn der Upstream-Server nicht antwortet.

Eine hochgeladene Collection verdeckt alle öffentlichen Versionen desselben Namens. Niemand kann Ihre interne Collection ersetzen, indem er unter ihrem Namen eine höhere Version auf dem öffentlichen Server veröffentlicht.

Die Archive liegen in der Semaphore-Datenbank. Alle Knoten eines Hochverfügbarkeits-Setups liefern dieselben Collections aus, und die Datenbank und ihre Backups wachsen um die Größe der Archive.

## Den Server einschalten {#turn-on}

Der Galaxy-Server ist standardmäßig ausgeschaltet. Schalten Sie ihn in der Konfigurationsdatei ein und starten Sie Semaphore neu:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

Die Umgebungsvariable heißt `SEMAPHORE_GALAXY_ENABLED`. In einem Hochverfügbarkeits-Setup setzen Sie sie auf jedem Knoten.

Solange der Server ausgeschaltet ist, zeigt die Seite **Galaxy server** nur, wie man ihn einschaltet, und Tasks von Templates, die ihn verwenden, schlagen fehl. Bereits hochgeladene Collections bleiben erhalten.

## In einem Template verwenden {#use-in-a-template}

1. Öffnen Sie ein Ansible-Template und klicken Sie auf die Schaltfläche zum Bearbeiten.
2. Wählen Sie unter **Ansible options** die Option **Use the Semaphore Galaxy server** und speichern Sie das Template.

![Formular eines Ansible-Templates mit aktivierter Option Use the Semaphore Galaxy server](/assets/galaxy-server-template.webp)

Tasks dieses Templates installieren die Collections aus `requirements.yml` nun aus Semaphore. Die Option ersetzt die Galaxy-Server Ihrer `ansible.cfg`.

## Eine Collection hochladen {#upload}

1. Bauen Sie das Archiv:

   ```bash
   ansible-galaxy collection build
   ```

2. Öffnen Sie das Admin-Menü unten links und wählen Sie **Galaxy server**.
3. Klicken Sie auf **Upload collection** und wählen Sie die `.tar.gz`-Datei. Ein Archiv darf bis zu 100 MB groß sein.

![Seite Galaxy server mit hochgeladenen und zwischengespeicherten Collections](/assets/galaxy-server-page.webp)

**Source** zeigt, woher eine Version stammt: **Uploaded** (von einem Administrator hochgeladen) oder **Cached** (vom Upstream-Server heruntergeladen). Um eine hochgeladene Version zu ersetzen, löschen Sie sie zuerst.

Semaphore wiederholt die Installation nur, wenn sich die Requirements-Datei oder die Wahl des Servers ändert. Ändern Sie nach dem Hochladen einer neuen Version die Version in `requirements.yml`.

## Eine Version löschen {#delete}

Klicken Sie am Ende der Zeile auf die Schaltfläche zum Löschen und bestätigen Sie. Tasks können diese Version nicht mehr aus Semaphore installieren. Eine öffentliche Version lädt Semaphore jedoch erneut herunter, wenn ein Task sie benötigt. Ist keine hochgeladene Version einer Collection mehr vorhanden, sucht Semaphore sie auf dem Upstream-Server.

## Den Upstream-Server ändern {#upstream}

Um Collections von einem anderen Galaxy-Server zu beziehen, zum Beispiel aus Ihrem eigenen Netzwerk, tragen Sie dessen Adresse in die Konfigurationsdatei ein:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

Die Umgebungsvariable heißt `SEMAPHORE_GALAXY_UPSTREAM_URL`. Der Server muss die Galaxy-API v3 unterstützen und Downloads ohne Anmeldung erlauben.

## Den Cache begrenzen {#cache}

Zwischengespeicherte Versionen belegen höchstens 5 GB in der Datenbank. Passt eine neue Version nicht mehr hinein, entfernt Semaphore die Versionen, die am längsten nicht verwendet wurden. Um das Limit zu ändern, geben Sie es in Byte in der Konfigurationsdatei an, zum Beispiel 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

Die Umgebungsvariable heißt `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. Die Seite **Galaxy server** zeigt, wie viel des Limits belegt ist.

Hochgeladene Collections zählen nicht mit und werden nie entfernt. Auch eine Version, die in den letzten zwei Stunden verwendet wurde, wird nicht entfernt. Reicht der Platz nicht, erhält die Aufgabe die Collection trotzdem, aber Semaphore behält keine Kopie. Wählen Sie ein Limit, in das alle Versionen passen, die Ihre Aufgaben bei einem Ausfall des öffentlichen Servers benötigen.

## Einschränkungen {#limits}

- Es werden nur Collections ausgeliefert. Rollen werden weiterhin von ihrem üblichen Server installiert.
- Eine Anforderung mit eigener `source` oder einer Git-Adresse wird weiterhin von dort installiert.
- Ein Task schlägt fehl, wenn **Collection install args** `--server` enthält.
- Die [Docker- und Kubernetes-Executors](/admin-guide/executors) installieren `requirements.yml` nicht.
- Aktualisieren Sie entfernte Runner, bevor Sie die Option einschalten: Ältere ignorieren sie.
- Runner verbinden sich mit der Adresse in `web_host`. Verwenden Sie HTTPS, denn über HTTP wird das Token des Tasks unverschlüsselt übertragen. Für eine private Zertifizierungsstelle setzen Sie `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` gilt nicht für Collections.
- Signaturen von Collections werden nicht ausgeliefert.

## Wie geht es weiter {#whats-next}

- [Galaxy-Requirements](/user-guide/apps/ansible#galaxy-requirements) — wie Semaphore Rollen und Collections installiert.
- [Konfigurationsoptionen](/reference/configuration#tasks) — die Option für den Upstream-Server.
- [Audit-Ereignisse](/reference/audit-events#system-and-audit) — die Ereignisse für hochgeladene und gelöschte Collections.
