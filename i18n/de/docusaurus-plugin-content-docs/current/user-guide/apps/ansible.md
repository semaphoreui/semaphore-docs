
# Ansible

Mit Semaphore UI können Sie Ansible-Playbooks ausführen. Dazu müssen Sie ein **Ansible Playbook**-Template erstellen.

1. Öffnen Sie den Bereich **Task-Templates**, klicken Sie auf **Neues Template** und dann auf **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Richten Sie das Template ein.

Im Template können Sie die folgenden Parameter angeben:

* Repository
* Pfad zur Playbook-Datei
* Arbeitsverzeichnis (optional)
* Inventory
* Variablengruppen
* Vaults
* Zusätzliche CLI-Argumente (tags, skip-tags, limit, Ausführlichkeit)
* Umgebungsvariablen

![](/assets/ansible_2.png)

## Arbeitsverzeichnis {#working-directory}

Verwenden Sie **Arbeitsverzeichnis**, um Ansible-Befehle aus einem Unterverzeichnis des Template-Repositorys auszuführen. Geben Sie einen Pfad relativ zum Repository-Stammverzeichnis an. Wenn zum Beispiel `ansible.cfg` in `<repository>/automation` liegt, geben Sie `automation` ein. Absolute Pfade und Pfade außerhalb des Repositorys werden abgelehnt. Wird nichts angegeben, verwendet Semaphore das Repository-Stammverzeichnis.

Das Arbeitsverzeichnis beeinflusst das Ansible-Verhalten, das vom aktuellen Verzeichnis des Prozesses abhängt. Die [Suchreihenfolge der Konfigurationsdatei][ansible-config-search] von Ansible umfasst `ansible.cfg` im aktuellen Verzeichnis. Das Arbeitsverzeichnis beeinflusst auch die Auflösung relativer Pfade in zusätzlichen CLI-Argumenten; Beispiele sind [`--extra-vars @vars.yml`][ansible-extra-vars-file] und [`--private-key key.pem`][ansible-private-key]. Playbook- und Datei-Inventory-Pfade bleiben relativ zu ihren jeweiligen Repository-Stammverzeichnissen.

Das Ändern des Arbeitsverzeichnisses fügt für sich genommen nicht das Unterverzeichnis `roles/` oder `collections/` dieses Verzeichnisses zu den Suchpfaden von Ansible hinzu. [Playbook-relative Rollenerkennung][ansible-role-search] und [Collections neben einem Playbook][ansible-playbook-collections] basieren weiterhin auf dem Speicherort des Playbooks. Das Arbeitsverzeichnis kann ihre Erkennung dennoch indirekt beeinflussen, wenn die ausgewählte `ansible.cfg` `roles_path` oder `collections_path` konfiguriert.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Template-Typen {#template-types}

Ein ansible-playbook-Template kann einen der folgenden Typen haben:

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

Führt einfach die angegebenen Playbooks mit den angegebenen Parametern aus.

Wenn Sie das Template über einen API-Aufruf mit der *limit*-Funktion starten möchten, aktivieren Sie unbedingt die Option *Ansible-Prompts: Limit*. Andernfalls wird das im API-Aufruf gesetzte Limit ignoriert. Bei einem über die API ausgelösten Task führt dies zu keiner interaktiven Abfrage; der Task läuft unbeaufsichtigt.

### Build {#build}

Dieser Template-Typ sollte zum Erstellen von [Artefakten](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)) verwendet werden. Die Startversion des Artefakts kann in einem Template-Parameter angegeben werden. Jede Ausführung erhöht die Artefaktversion.

![](/assets/template_new_build_ipad1.png)

Semaphore unterstützt Artefakte nicht von Haus aus, es stellt lediglich eine Task-Versionierung bereit. Die Erstellung der Artefakte müssen Sie selbst implementieren. Lesen Sie den Artikel [CI/CD](../../admin-guide/cicd), um zu erfahren, wie das geht.

### Deploy {#deploy}

Dieser Template-Typ sollte zum Bereitstellen von Artefakten auf den Zielservern verwendet werden. Jedes `deploy`-Template ist mit einem `build`-Template verknüpft.


So können Sie eine bestimmte Version des Artefakts auf den Servern bereitstellen.

## Template-Optionen {#template-options}

### Zeitplan {#schedule}

Sie können die Task-Planung einrichten, indem Sie in den Template-Einstellungen einen Cron-Zeitplan angeben. Das Format der Cron-Ausdrücke finden Sie in der [Dokumentation](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Einen Task ausführen, wenn ein neuer Commit zum Repository hinzugefügt wird {#run-a-task-when-a-new-commit-is-added-to-the-repository}

Sie können Cron verwenden, um regelmäßig nach neuen Commits im Repository zu suchen und bei deren Eintreffen einen Task auszulösen.

Beispielsweise haben Sie den Quellcode der App im Git-Repository. Sie können es zu **Repositories** hinzufügen und den Build-Task bei neuen Commits auslösen.


### Tags, skip-tags und limit {#tags-skip-tags-and-limit}

Templates unterstützen Ansible-CLI-Optionen:

- `--tags`
- `--skip-tags`
- `--limit`

Diese können im Template gesetzt und beim Erstellen eines Tasks überschrieben werden. Stellen Sie sicher, dass die entsprechenden Prompts aktiviert sind, wenn Sie diese Werte über die API übergeben möchten.

### Galaxy-Requirements {#galaxy-requirements}

Bevor ein Playbook ausgeführt wird, installiert Semaphore Rollen und Collections aus `requirements.yml`-Dateien, die im Playbook-Verzeichnis, im Repository-Stammverzeichnis sowie in deren Unterverzeichnissen `roles/` und `collections/` gefunden werden, mit `ansible-galaxy install --force`.

Um eine erneute Installation bei jeder Ausführung zu vermeiden, speichert Semaphore eine Prüfsumme jeder Requirements-Datei und führt die Installation nur dann erneut aus, wenn sich die Datei ändert. Zwei Template-Optionen im ausklappbaren Bereich **Galaxy-Installationsoptionen** (unterhalb von **Ansible-Prompts**) steuern dieses Verhalten:

- **Galaxy-Installation überspringen** — `ansible-galaxy` überhaupt nicht ausführen. Verwenden Sie dies, wenn die Requirements bereits im Runner-Image vorinstalliert sind.
- **Galaxy-Installation erzwingen** — immer `ansible-galaxy install --force` ausführen und die gespeicherte Prüfsumme ignorieren. Verwenden Sie dies, wenn eine Requirements-Datei auf ein bewegliches Ziel verweist (zum Beispiel auf einen Branch statt auf ein Tag) und Sie bei jeder Ausführung die neueste Version möchten.

**Galaxy-Installation überspringen** kann im Formular zum Ausführen eines Tasks angezeigt werden, indem Sie das gleichnamige Kontrollkästchen unter **Prompts** am Ende des Bereichs aktivieren. Wenn ein Prompt aktiviert ist, überschreibt der zur Laufzeit gewählte Wert den Standardwert des Templates.

Um Collections vom eingebauten Galaxy-Server von Semaphore zu installieren, wählen Sie **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Weitere Informationen finden Sie unter [Galaxy-Server](/admin-guide/galaxy-server).

#### Zusätzliche Galaxy-Argumente {#galaxy-extra-args}

**Argumente für die Rolleninstallation** und **Argumente für die Collection-Installation** (im ausklappbaren Bereich **Galaxy-Installationsoptionen** unterhalb von **Ansible-Prompts**; standardmäßig eingeklappt; der Zähler daneben zeigt, wie viele Galaxy-Einstellungen angepasst sind) hängen Flags an `ansible-galaxy role install` bzw. `ansible-galaxy collection install` an. Sie werden getrennt konfiguriert, weil die beiden Unterbefehle unterschiedliche Flags akzeptieren: `--pre` ist zum Beispiel nur für Collections gültig.

Jeder Eintrag ist ein argv-Token; ein Wert kann entweder inline (`--timeout=60`) oder als nächster Eintrag (`--timeout`, `60`) angegeben werden. Nur die folgenden Flags werden akzeptiert:

| Geltungsbereich | Flags |
|-------|-------|
| Beide | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Nur Rollen | `-g`/`--keep-scm-meta` |
| Nur Collections | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Alles andere wird beim Speichern des Templates abgelehnt. Insbesondere sind `--token`/`--api-key` nicht erlaubt, weil Befehlszeilenargumente in der Prozessliste sichtbar sind — konfigurieren Sie Galaxy-Anmeldedaten stattdessen über Umgebungsvariablen (zum Beispiel `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) in einer Variablengruppe. Die Requirements-Datei (`-r`) wird von Semaphore gesetzt, und Installationspfade (`-p`, `--roles-path`, `--collections-path`) werden absichtlich nicht akzeptiert, damit ein Template nicht außerhalb des Repositorys schreiben kann — setzen Sie stattdessen `roles_path`/`collections_path` in `ansible.cfg` oder über `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Parallelität (`--forks` / `-f`) {#parallelism---forks---f}

Steuern Sie, mit wie vielen Hosts Ansible parallel Verbindungen aufbaut, indem Sie `--forks` oder
`-f` in den **Zusätzlichen CLI-Argumenten** des Templates übergeben. Die Argumente müssen gültiges JSON sein –
verwenden Sie ein Array aus einzelnen Token:

```json
["--forks", "10"]
```

Die Kurzform wird ebenfalls unterstützt:

```json
["-f", "10"]
```

Wenn **Überschreiben der Argumente im Task erlauben** im Template aktiviert ist, kann ein Task
zur Laufzeit seinen eigenen forks-Wert angeben. Ansible erhält sowohl die Template- als auch die
Task-Argumente; das letzte `--forks` / `-f` auf der Befehlszeile gewinnt.

Wenn die Argumente kein gültiges JSON sind, schlägt der Task mit einem aussagekräftigen Validierungsfehler
fehl, bevor die Ausführung beginnt.

### Authentifizierung {#authentication}

Die Authentifizierung für die Hosts im Playbook erfolgt über die Benutzerverweise aus dem Schlüsselspeicher im Inventory. Der Benutzer für SSH wird durch den optionalen Benutzer am Schlüsselspeicher-Element bestimmt.

### Mehrere Vault-Passwörter {#multiple-vault-passwords}

Sie können einem Template mehrere Vault-Passwörter aus dem Schlüsselspeicher zuordnen. Während der Ausführung versucht Ansible, mit den angegebenen Passwörtern zu entschlüsseln.

### Ausführlichkeitsstufe {#verbosity-level}

Sie können die Ausführlichkeit von Ansible für einen Task (zum Beispiel `-v`, `-vvv`) im Template-/Task-Formular anpassen, um die Fehlersuche zu erleichtern.

## Prüfung der SSH-Hostschlüssel {#ssh-host-key-checking}

Standardmäßig führt Semaphore Ansible mit ausgeschalteter Prüfung der SSH-Hostschlüssel aus: Ein Task verbindet sich mit jeder Maschine, die unter der Adresse aus dem Inventar antwortet, egal mit welchem Hostschlüssel. Neue Hosts funktionieren ohne Vorbereitung, aber ein Task ist nicht vor einer Maschine geschützt, die sich als einer Ihrer Hosts ausgibt. Damit Ansible einen Host ablehnt, dessen Schlüssel unbekannt ist oder sich geändert hat, schalten Sie die Prüfung ein und geben Sie Semaphore eine `known_hosts`-Datei mit den Schlüsseln Ihrer Hosts.

Dieser Abschnitt gilt für Tasks, die auf dem Server oder auf einem Runner mit dem lokalen Executor laufen. Die [Docker- und Kubernetes-Executors](/admin-guide/executors#limitations) prüfen keine Hostschlüssel. Die Hostschlüssel von Git-Servern sind eine eigene Einstellung: siehe `ssh.strict_host_key_checking` und `ssh.known_hosts_file` in der [Konfigurationsreferenz](/reference/configuration#git).

### Prüfung einschalten {#turn-host-key-checking-on}

Setzen Sie zwei Umgebungsvariablen für den Ansible-Prozess:

| Variable | Wert | Warum |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore setzt sie auf `False`, und Ansible weist ssh dann an, jeden Schlüssel zu akzeptieren. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | Die offiziellen Docker-Images schalten die Prüfung zusätzlich in der systemweiten ssh-Konfiguration aus. Diese Option überschreibt das. |

Beide sind erforderlich: Mit nur einer von ihnen verbindet sich der Task weiterhin mit einem Host mit unbekanntem Schlüssel.

Setzen Sie sie an einer von zwei Stellen:

- **Für alle Projekte**: in `env_vars` der Konfigurationsdatei des Servers und jedes Runners.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  Dasselbe als Umgebungsvariable des Servers oder Runners:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Für ein Template**: im **Environment** der [Variablengruppe](/user-guide/environment) des Templates.

:::warning
Eine Variablengruppe überschreibt `env_vars` (siehe [Wie die Umgebung aufgebaut wird](/reference/task-environment#how-the-environment-is-built)). Jeder, der eine Variablengruppe eines Projekts bearbeiten kann, kann die Prüfung für die Templates, die sie verwenden, wieder ausschalten.
:::

### known_hosts einrichten {#set-up-known-hosts}

ssh sucht den Schlüssel eines Hosts in der systemweiten Datei `/etc/ssh/ssh_known_hosts`. Die Datei muss auf dem Semaphore-Server und auf jedem Runner vorhanden sein, der Ansible-Tasks ausführt: in einem Hochverfügbarkeits-Setup auf jedem Knoten.

1. Sammeln Sie die Schlüssel der Hosts:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Verwenden Sie die Adresse, mit der sich Ansible verbindet: den Wert von `ansible_host` oder, wenn `ansible_host` nicht gesetzt ist, den Namen des Hosts im Inventar. Ein Host, der im Inventar mit seiner IP-Adresse steht, braucht einen Eintrag für die IP-Adresse. Für einen Host mit einem abweichenden SSH-Port fügen Sie `-p <Port>` hinzu; der Eintrag wird dann als `[host]:port` geschrieben.

2. Prüfen Sie die Schlüssel. `ssh-keyscan` übernimmt den Schlüssel, den das Netzwerk zurückgibt. Vergleichen Sie deshalb die Fingerabdrücke der gesammelten Schlüssel:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   mit dem Fingerabdruck, der auf dem jeweiligen Host selbst ausgegeben wird, über einen Kanal, dem Sie vertrauen (zum Beispiel seine Konsole):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Installieren Sie die Datei.

   - **Installation per Paket oder Binärdatei**: Kopieren Sie sie nach `/etc/ssh/ssh_known_hosts`, mit Eigentümer `root` und Modus `644`. Der Benutzer, unter dem Semaphore läuft, kann sie lesen, aber nicht ändern; ein Task kann also keinen eigenen Schlüssel hinzufügen.
   - **Docker**: Binden Sie sie schreibgeschützt in den Container ein.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Starten Sie einen Task und prüfen Sie das Ergebnis:

   | Hostschlüssel | Ergebnis |
   | --- | --- |
   | Steht in der Datei und stimmt überein | Der Task läuft wie bisher. |
   | Steht nicht in der Datei | Der Host ist `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | Weicht von der Datei ab | Der Host ist `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### known_hosts aktuell halten {#keep-known-hosts-up-to-date}

- **Neuer Host**: Sammeln und prüfen Sie seinen Schlüssel wie oben und hängen Sie die Zeile an die Datei an.
- **Neu installierter Host oder ausgetauschter Schlüssel**: Entfernen Sie den alten Eintrag mit `ssh-keygen -R web1.example.com -f known_hosts` und fügen Sie dann den neuen Schlüssel hinzu.
- **Viele oder kurzlebige Hosts**: Signieren Sie die Hostschlüssel mit einer SSH-Zertifizierungsstelle und vertrauen Sie ihr in einer Zeile, statt jeden Host aufzulisten: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Aktualisieren Sie die Datei auf dem Server und auf jedem Runner.

### Andere Datei oder Vertrauen bei der ersten Verbindung {#another-known-hosts-file}

Um die Schlüssel in einer anderen Datei zu halten, ergänzen Sie deren Pfad in den ssh-Optionen:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Damit ssh den Schlüssel eines Hosts bei der ersten Verbindung speichert und ihn nur ablehnt, wenn er sich später ändert, verwenden Sie `accept-new` mit einer Datei, in die der Semaphore-Benutzer schreiben kann und die einen Neustart übersteht (in Docker eine Datei auf einem Volume):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

In diesem Modus wird die erste Verbindung zu einem Host nicht geprüft, und der Server und jeder Runner führen ihre eigene Datei.

:::note
In einem Projekt, das die [Host-Konfiguration](/user-guide/host-config) nutzt, übergibt Semaphore eigene `--ssh-common-args` an Ansible, und diese ersetzen `ANSIBLE_SSH_COMMON_ARGS`. Die Einrichtung mit `/etc/ssh/ssh_known_hosts` funktioniert weiter: ssh fällt dann auf sein Standardverhalten zurück, das einen Host mit unbekanntem Schlüssel ebenfalls ablehnt. Für eine andere Datei oder `accept-new` setzen Sie dieselben Optionen zusätzlich in `ANSIBLE_SSH_EXTRA_ARGS`.
:::
