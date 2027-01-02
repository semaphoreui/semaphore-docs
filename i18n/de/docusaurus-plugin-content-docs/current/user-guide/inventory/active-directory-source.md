---
title: Hosts aus Active Directory importieren
description: Füllen Sie ein verwaltetes Inventar mit Hosts und Gruppen aus den Computerkonten einer Active-Directory-Domäne, manuell oder nach Zeitplan.
sidebar_custom_props:
  edition: enterprise
---

# Hosts aus Active Directory importieren <Enterprise />

Fügen Sie Active Directory als Quelle eines [verwalteten Inventars](/user-guide/inventory#managed-inventory) hinzu. Semaphore liest die Computerkonten der Domäne und hält die Hosts und Gruppen des Inventars damit synchron. Synchronisierung, Zeitplan und importierte Hosts funktionieren wie unter [Hosts aus Git importieren](/user-guide/inventory/sources) beschrieben.

## Bevor Sie beginnen {#before-you-begin}

- Ein verwaltetes Inventar.
- Domänencontroller mit TLS-Zertifikat. Semaphore verbindet sich über LDAPS oder StartTLS.
- Ein gewöhnliches Dienstkonto, das die Computerkonten lesen darf. Konten in der Gruppe Protected Users und gMSA-Konten funktionieren nicht.
- Das Passwort des Kontos im Key Store als Schlüssel vom Typ **Login with password**. Schreiben Sie den Benutzernamen als `svc@corp.example.com` oder `CORP\svc`.

## Quelle hinzufügen {#add-a-source}

1. Öffnen Sie das verwaltete Inventar und wählen Sie den Tab **Sources**.
2. Klicken Sie auf **New source** und wählen Sie im Menü **Active Directory**.
3. Füllen Sie **Name** aus, dann:
   - **Domänencontroller**: ein oder mehrere Namen, zum Beispiel `dc01.corp.example.com`. Fügen Sie bei Bedarf einen Port hinzu: `dc01.corp.example.com:636`.
   - **Konto**: der Schlüssel mit dem Dienstkonto.
   - **Ordner**: die zu lesenden Ordner, zum Beispiel `OU=Servers,DC=corp,DC=example,DC=com`. Leer bedeutet die ganze Domäne.
   - **Verbindung zu Windows-Servern**: WinRM (5985), SSH oder **Nicht festlegen**.
4. Klicken Sie auf **Check connection**, um zu sehen, wie viele Hosts und Gruppen die Quelle bringt. Es wird nichts gespeichert.
5. Klicken Sie auf **Sync**.

Unter **Erweitert**:

- **Verschlüsselung**: LDAPS (636) oder StartTLS (389).
- **CA-Zertifikat (PEM)**: das Zertifikat, das das Zertifikat des Controllers signiert hat. Leer bedeutet die Systemzertifikate.
- **Deaktivierte Computer einbeziehen**: standardmäßig aus.
- **Filter**: ein LDAP-Filter. Standard ist `(objectCategory=computer)`.
- **Attribut für den Hostnamen**: Standard ist `dNSHostName`.
- **Zusätzliche Attribute**: weitere Felder, die in die Hostvariablen kopiert werden.

## Was im Inventar erscheint {#what-appears}

- Der Hostname ist der DNS-Name des Computers in Kleinbuchstaben.
- Jeder Ordnerpfad ergibt eine Gruppe. Ihr Name besteht aus den mit `_` verbundenen Ordnernamen in Kleinbuchstaben, zum Beispiel `servers_web`. Ein Host gehört zur Gruppe seines eigenen Ordners. Gruppen innerer Ordner liegen in den Gruppen äußerer Ordner.
- Jeder Host hat die Variablen `ad_distinguished_name`, `ad_operating_system` und `ad_operating_system_version`. Jedes zusätzliche Attribut wird als `ad_<Name>` hinzugefügt.
- Windows-Hosts erhalten Verbindungsvariablen, je nach Ihrer Wahl:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985` und `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` und `ansible_shell_type: cmd`.
  - **Nicht festlegen**: keine Verbindungsvariablen.
- Die Quelle legt das Konto für die Anmeldung an den Servern nicht fest. Ansible nimmt Benutzername und Kennwort aus **User Credentials** des Inventars. Wählen Sie dort für WinRM einen Schlüssel vom Typ **Login with password**.

## Hinweise {#notes}

- Die Domänencontroller werden in der Reihenfolge der Liste versucht. Antwortet einer nicht, wird der nächste verwendet.
- Wenn die Synchronisierung mit „folder … had N computers and now has none“ fehlschlägt, hat Semaphore Computer nicht gesehen, die es vorher gesehen hat. Prüfen Sie die Rechte des Kontos auf diesen Ordner oder entfernen Sie den Ordner aus der Quelle. Das Inventar bleibt unverändert. Wenn die Computer wirklich nicht mehr da sind, löschen Sie die Quelle: Ihre Hosts werden mit ihr entfernt.
- Wenn die Domäne den Benutzernamen oder das Kennwort ablehnt, werden die geplanten Synchronisierungen der Quelle angehalten, damit das Konto nicht gesperrt wird. Korrigieren Sie den Schlüssel und klicken Sie auf **Sync**. Danach läuft der Zeitplan weiter.

## Fehlerbehebung {#troubleshooting}

Der Fehler einer Synchronisierung nennt das Symptom. Die vollständige Antwort des Domänencontrollers steht im Serverprotokoll.

| Fehler | Was zu tun ist |
| --- | --- |
| `the account is not allowed to sign in` | Das Konto ist eingeschränkt: Gruppe Protected Users, Anmeldezeiten oder eine Liste erlaubter Computer. Verwenden Sie ein gewöhnliches Dienstkonto. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Korrigieren Sie das Konto in der Domäne. |
| `the certificate is not trusted` | Fügen Sie das Stammzertifikat der Zertifizierungsstelle der Domäne in **CA certificate (PEM)** ein. Auf einem Domänenrechner speichert `certutil -ca.cert root.cer` es, und `certutil -encode root.cer root.pem` wandelt es in PEM um. |
| `the certificate is issued for …`, `the certificate has no IP address` | Tragen Sie in **Domain controllers** den vollständigen Namen des Domänencontrollers ein, nicht den Domänennamen oder eine IP-Adresse. |
| `the certificate has expired or is not valid yet` | Prüfen Sie das Zertifikat des Domänencontrollers und die Uhr des Semaphore-Servers. |
| `the domain controller does not accept TLS` | Der Domänencontroller hat kein Zertifikat. Installieren Sie eines: Die Quelle arbeitet nur über TLS. |
| `folder …: not found` | Prüfen Sie den Pfad des Ordners. |
| `no computers found` | Prüfen Sie die Ordner, den Filter und die Rechte des Kontos. Wenn die Computer wirklich nicht mehr da sind, löschen Sie die Quelle: Ihre Hosts werden mit ihr entfernt. |
| `folders … and … give one group …` | Zwei Ordner ergeben denselben Gruppennamen, zum Beispiel `Web Servers` und `Web_Servers`. Benennen Sie einen davon in der Domäne um oder tragen Sie in der Quelle nur Ordner ein, deren Namen sich nicht überschneiden. |
