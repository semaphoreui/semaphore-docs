---
title: Uvoz hostova iz NetBox-a
description: Popunite upravljani inventar uređajima i virtuelnim mašinama iz NetBox-a, sa grupama od lokacija, uloga i drugih polja, ručno ili po rasporedu.
sidebar_custom_props:
  edition: enterprise
---

# Uvoz hostova iz NetBox-a <Enterprise />

Dodajte NetBox kao izvor [upravljanog inventara](/user-guide/inventory#managed-inventory). Semaphore čita uređaje i virtuelne mašine iz NetBox-a i održava hostove i grupe inventara usklađenim sa njima. Sinhronizacija, raspored i uvezeni hostovi rade kako je opisano u [Uvoz hostova iz Git-a](/user-guide/inventory/sources).

## Pre nego što počnete {#before-you-begin}

- Upravljani inventar.
- Adresa NetBox-a, na primer `https://netbox.example.com`.
- API token koji može da čita. Token samo za čitanje je dovoljan.
- Token u Key Store-u, kao ključ tipa **String**.

## Dodavanje izvora {#add-a-source}

1. Otvorite upravljani inventar i izaberite karticu **Sources**.
2. Kliknite na **New source** i izaberite **NetBox** u meniju.
3. Popunite **Name**, pa zatim:
   - **NetBox URL**: adresa NetBox-a.
   - **Token**: ključ sa tokenom.
   - **What to take**: **Devices and virtual machines**, **Devices only**, ili **Virtual machines only**.
   - **Filter**: uslovi koji sužavaju hostove, na primer `status` = `active`. Koristite parametre NetBox API-ja.
   - **Group by**: polja od kojih se prave grupe, na primer `site` i `role`.
4. Kliknite na **Check connection** da vidite koliko hostova i grupa će izvor doneti. Ništa se ne čuva.
5. Kliknite na **Sync**.

Pod **Advanced** možete isključiti **Verify the certificate**, izabrati **Connection address** (primarna ili out-of-band), uzeti **Host name** iz drugog polja dodati **Custom variables** iz polja zapisa i uključiti **Group names without prefix** da dobijete `router` umesto `role_router`. Za NetBox sa sertifikatom internog sertifikacionog tela, nalepite sertifikat tog tela u **CA certificate (PEM)**.

## Šta se pojavljuje u inventaru {#what-appears}

- Ime hosta je ime zapisa. Zapis bez imena dobija `device_<id>`. Razmak, zarez, zagrada i dvotačka u imenu postaju `_`.
- Zapisi sa istim imenom se svi preskaču. Navedeni su na kartici izvora.
- Host dobija `ansible_host` sa adresom povezivanja i promenljive kao što su `status`, `tags` i `custom_fields`.
- Sa `site` u **Group by**, promenljiva `site: dc1` daje grupu `site_dc1`. Sa **Plural names** promenljiva je `sites: [dc1]`, a grupa `sites_dc1`.
- Ako u različitim sajtovima postoje lokacije sa istim imenom, njihovi hostovi idu u jednu grupu, a ta grupa se ne smešta unutar grupa sajtova. Isto važi za regione i grupe sajtova.

## Rešavanje problema {#troubleshooting}

Greška sinhronizacije ili **Check connection** imenuje simptom. Inventar ostaje kakav je bio.

| Greška | Šta proveriti |
| --- | --- |
| `NetBox refused the token` | Token je pogrešan, istekao ili isključen. |
| `the token cannot read <part>` | Dajte tokenu pravo da čita taj deo NetBox-a, na primer klastere. |
| `NetBox has no filter "<name>" for devices` | Proverite pisanje parametra u **Filter**. Isti tekst sa `for virtual machines` znači da parametar postoji samo za uređaje. |
| `no host has the field "<path>"` | Proverite putanju polja u **Group by**, **Host name** ili **Custom variables**. |
| `NetBox answered with <n> of <total> devices` | NetBox nije vratio sve zapise. Proverite opterećenje i logove NetBox-a, pa ponovo sinhronizujte. |
| `no hosts found` | Proverite **Filter** i prava tokena. Hostovi izvora ostaju u inventaru. |
| `the token of the source must be a string key` | Izaberite u **Token** ključ tipa **String**. |
