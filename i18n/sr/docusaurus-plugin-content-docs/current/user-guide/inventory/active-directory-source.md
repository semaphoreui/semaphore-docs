---
title: Uvoz hostova iz Active Directory-ja
description: Popunite upravljani inventar hostovima i grupama iz računarskih naloga Active Directory domena, ručno ili po rasporedu.
sidebar_custom_props:
  edition: enterprise
---

# Uvoz hostova iz Active Directory-ja <Enterprise />

Dodajte Active Directory kao izvor [upravljanog inventara](/user-guide/inventory#managed-inventory). Semaphore čita računarske naloge domena i održava hostove i grupe inventara usklađenim sa njima. Sinhronizacija, raspored i uvezeni hostovi rade kako je opisano u [Uvoz hostova iz Git-a](/user-guide/inventory/sources).

## Pre nego što počnete {#before-you-begin}

- Upravljani inventar.
- Kontroleri domena sa TLS sertifikatom. Semaphore se povezuje preko LDAPS-a ili StartTLS-a.
- Običan servisni nalog koji može da čita računarske naloge. Nalozi iz grupe Protected Users i gMSA nalozi ne rade.
- Lozinka naloga u Key Store-u, kao ključ tipa **Login with password**. Korisničko ime napišite kao `svc@corp.example.com` ili `CORP\svc`.

## Dodavanje izvora {#add-a-source}

1. Otvorite upravljani inventar i izaberite karticu **Sources**.
2. Kliknite na **New source** i izaberite **Active Directory** u meniju.
3. Popunite **Name**, pa zatim:
   - **Kontroleri domena**: jedno ili više imena, na primer `dc01.corp.example.com`. Po potrebi dodajte port: `dc01.corp.example.com:636`.
   - **Nalog**: ključ sa servisnim nalogom.
   - **Fascikle**: fascikle koje se čitaju, na primer `OU=Servers,DC=corp,DC=example,DC=com`. Prazno znači ceo domen.
   - **Povezivanje sa Windows serverima**: WinRM (5985), SSH ili **Ne podešavaj**.
4. Kliknite na **Check connection** da vidite koliko hostova i grupa će izvor doneti. Ništa se ne čuva.
5. Kliknite na **Sync**.

U odeljku **Napredno**:

- **Šifrovanje**: LDAPS (636) ili StartTLS (389).
- **CA sertifikat (PEM)**: sertifikat koji je potpisao sertifikat kontrolera. Prazno znači sistemski sertifikati.
- **Uključi onemogućene računare**: podrazumevano isključeno.
- **Filter**: LDAP filter. Podrazumevano je `(objectCategory=computer)`.
- **Atribut imena hosta**: podrazumevano je `dNSHostName`.
- **Dodatni atributi**: dodatna polja koja se kopiraju u promenljive hosta.

## Šta se pojavljuje u inventaru {#what-appears}

- Ime hosta je DNS ime računara, malim slovima.
- Svaka putanja fascikli daje jednu grupu. Njeno ime čine imena fascikli spojena znakom `_`, malim slovima, na primer `servers_web`. Host je u grupi svoje fascikle. Grupe unutrašnjih fascikli su u grupama spoljašnjih fascikli.
- Svaki host ima promenljive `ad_distinguished_name`, `ad_operating_system` i `ad_operating_system_version`. Svaki dodatni atribut se dodaje kao `ad_<ime>`.
- Windows hostovi dobijaju promenljive za povezivanje, prema vašem izboru:
  - WinRM: `ansible_connection: winrm`, `ansible_port: 5985` i `ansible_winrm_transport: ntlm`.
  - SSH: `ansible_connection: ssh` i `ansible_shell_type: cmd`.
  - **Ne podešavaj**: nema promenljivih za povezivanje.
- Izvor ne zadaje nalog za prijavu na servere. Ansible uzima korisničko ime i lozinku iz polja **User Credentials** inventara. Za WinRM tamo izaberite ključ tipa **Login with password**.

## Napomene {#notes}

- Kontroleri domena se probaju redom sa spiska. Ako jedan ne odgovori, koristi se sledeći.
- Ako sinhronizacija ne uspe sa porukom „folder … had N computers and now has none“, Semaphore nije video računare koje je ranije video. Proverite prava naloga na toj fascikli ili uklonite fasciklu iz izvora. Inventar ostaje kakav je bio. Ako računara zaista više nema, obrišite izvor: njegovi hostovi se brišu zajedno s njim.
- Ako domen odbije korisničko ime ili lozinku, zakazane sinhronizacije izvora se zaustavljaju da nalog ne bi bio zaključan. Ispravite ključ, zatim kliknite **Sync**. Posle toga raspored nastavlja rad.

## Rešavanje problema {#troubleshooting}

Greška sinhronizacije navodi simptom. Ceo odgovor kontrolera domena nalazi se u dnevniku servera.

| Greška | Šta uraditi |
| --- | --- |
| `the account is not allowed to sign in` | Nalog ima ograničenje: grupa Protected Users, vreme prijavljivanja ili lista dozvoljenih računara. Koristite običan servisni nalog. |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | Ispravite nalog u domenu. |
| `the certificate is not trusted` | Nalepite korenski sertifikat sertifikacionog tela domena u **CA certificate (PEM)**. Na računaru u domenu `certutil -ca.cert root.cer` ga čuva, a `certutil -encode root.cer root.pem` ga pretvara u PEM. |
| `the certificate is issued for …`, `the certificate has no IP address` | U polje **Domain controllers** upišite puno ime kontrolera domena, a ne ime domena ili IP adresu. |
| `the certificate has expired or is not valid yet` | Proverite sertifikat kontrolera domena i sat Semaphore servera. |
| `the domain controller does not accept TLS` | Kontroler domena nema sertifikat. Instalirajte ga: izvor radi samo preko TLS-a. |
| `folder …: not found` | Proverite putanju foldera. |
| `no computers found` | Proverite foldere, filter i prava naloga. Ako računara zaista više nema, obrišite izvor: njegovi hostovi se brišu zajedno s njim. |
| `folders … and … give one group …` | Dva foldera daju isto ime grupe, na primer `Web Servers` i `Web_Servers`. Preimenujte jedan od njih u domenu ili u izvoru navedite samo foldere čija se imena ne poklapaju. |
