---
title: Hosts aus NetBox importieren
description: Füllen Sie ein verwaltetes Inventar mit Geräten und virtuellen Maschinen aus NetBox, mit Gruppen aus Standorten, Rollen und anderen Feldern, manuell oder nach Zeitplan.
sidebar_custom_props:
  edition: enterprise
---

# Hosts aus NetBox importieren <Enterprise />

Fügen Sie NetBox als Quelle eines [verwalteten Inventars](/user-guide/inventory#managed-inventory) hinzu. Semaphore liest die Geräte und virtuellen Maschinen von NetBox und hält die Hosts und Gruppen des Inventars mit ihnen synchron. Synchronisierung, Zeitplan und importierte Hosts funktionieren wie in [Hosts aus Git importieren](/user-guide/inventory/sources) beschrieben.

## Bevor Sie beginnen {#before-you-begin}

- Ein verwaltetes Inventar.
- Die Adresse von NetBox, zum Beispiel `https://netbox.example.com`.
- Ein API-Token mit Leserechten. Ein Token nur zum Lesen reicht aus.
- Das Token im Key Store, als Schlüssel vom Typ **Zeichenkette**.

## Quelle hinzufügen {#add-a-source}

1. Öffnen Sie das verwaltete Inventar und wählen Sie die Registerkarte **Sources**.
2. Klicken Sie auf **New source** und wählen Sie im Menü **NetBox**.
3. Füllen Sie **Name** aus, dann:
   - **NetBox-Adresse**: die Adresse von NetBox.
   - **Token**: der Schlüssel mit dem Token.
   - **Was übernommen wird**: **Geräte und virtuelle Maschinen**, **Nur Geräte**, oder **Nur virtuelle Maschinen**.
   - **Filter**: Bedingungen, die die Hosts eingrenzen, zum Beispiel `status` = `active`. Verwenden Sie die Parameter der NetBox-API.
   - **Gruppieren nach**: die Felder, aus denen Gruppen entstehen, zum Beispiel `site` und `role`.
4. Klicken Sie auf **Check connection**, um zu sehen, wie viele Hosts und Gruppen die Quelle liefert. Es wird nichts gespeichert.
5. Klicken Sie auf **Sync**.

Unter **Erweitert** können Sie **Zertifikat prüfen** ausschalten, die **Verbindungsadresse** wählen (primär oder Out-of-Band), den **Hostname** aus einem anderen Feld nehmen **Eigene Variablen** aus den Feldern eines Eintrags hinzufügen und **Gruppennamen ohne Präfix** einschalten, um `router` statt `role_router` zu erhalten. Für ein NetBox mit einem Zertifikat einer internen Zertifizierungsstelle fügen Sie deren Zertifikat in **CA-Zertifikat (PEM)** ein.

## Was im Inventar erscheint {#what-appears}

- Der Hostname ist der Name des Eintrags. Ein Eintrag ohne Namen erhält `device_<id>`. Ein Leerzeichen, Komma, eine Klammer oder ein Doppelpunkt im Namen wird zu `_`.
- Einträge mit demselben Namen werden alle übersprungen. Sie stehen auf der Karte der Quelle.
- Ein Host erhält `ansible_host` mit seiner Verbindungsadresse sowie Variablen wie `status`, `tags` und `custom_fields`.
- Mit `site` in **Gruppieren nach** ergibt die Variable `site: dc1` die Gruppe `site_dc1`. Mit **Namen im Plural** lautet die Variable `sites: [dc1]` und die Gruppe `sites_dc1`.
- Wenn Standorte (Locations) mit demselben Namen in verschiedenen Sites existieren, kommen ihre Hosts in eine Gruppe, und diese Gruppe liegt nicht in den Site-Gruppen. Dasselbe gilt für Regionen und Site-Gruppen.

## Fehlerbehebung {#troubleshooting}

Ein Fehler der Synchronisierung oder von **Check connection** nennt das Symptom. Das Inventar bleibt unverändert.

| Fehler | Was zu prüfen ist |
| --- | --- |
| `NetBox refused the token` | Das Token ist falsch, abgelaufen oder deaktiviert. |
| `the token cannot read <part>` | Geben Sie dem Token das Leserecht für diesen Teil von NetBox, zum Beispiel Cluster. |
| `NetBox has no filter "<name>" for devices` | Prüfen Sie die Schreibweise des Parameters in **Filter**. Derselbe Text mit `for virtual machines` bedeutet, dass der Parameter nur für Geräte existiert. |
| `no host has the field "<path>"` | Prüfen Sie den Feldpfad in **Gruppieren nach**, **Hostname** oder **Eigene Variablen**. |
| `NetBox answered with <n> of <total> devices` | NetBox hat nicht alle Einträge geliefert. Prüfen Sie die Last und die Logs von NetBox und synchronisieren Sie erneut. |
| `no hosts found` | Prüfen Sie **Filter** und die Rechte des Tokens. Die Hosts der Quelle bleiben im Inventar. |
| `the token of the source must be a string key` | Wählen Sie bei **Token** einen Schlüssel vom Typ **Zeichenkette**. |
