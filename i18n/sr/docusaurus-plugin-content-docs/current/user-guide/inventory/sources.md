---
title: Uvoz hostova iz Gita
description: Popunite upravljani inventar hostovima, grupama i promenljivama iz Ansible inventar fajla u Git repozitorijumu i držite ga usklađenim sa fajlom.
---

# Uvoz hostova iz Gita

Ako su vaši hostovi već opisani u Ansible inventar fajlu, dodajte taj fajl kao izvor [upravljanog inventara](/user-guide/inventory#managed-inventory). Semaphore čita fajl i drži hostove, grupe i promenljive inventara usklađenim sa njim, pa ih ne morate kopirati ručno.

Da biste čitali hostove iz Active Directory-ja, pogledajte [Uvoz hostova iz Active Directory-ja](/user-guide/inventory/active-directory-source). Za NetBox pogledajte [Uvoz hostova iz NetBox-a](/user-guide/inventory/netbox-source).

## Pre nego što počnete {#before-you-begin}

- Upravljani inventar i repozitorijum projekta koji sadrži inventar fajl. Koriste se grana i pristupni ključ repozitorijuma.
- Ansible instaliran na Semaphore serveru. Zvanična Docker slika ga sadrži.
- Pristup servera repozitorijumu.

## Dodajte izvor {#add-a-source}

1. Otvorite upravljani inventar i izaberite karticu **Sources**.
2. Kliknite na **New source**.
3. Popunite **Name**, **Repository** i **Path**. Putanja je inventar fajl u repozitorijumu, na primer `inventory/prod.yml`, ili direktorijum sa inventar fajlovima.
4. Kliknite na **Sync**.

Kartica izvora prikazuje **Syncing…**, zatim **Success** ili **Failed**. Posle uspešne sinhronizacije prikazuje koliko je hostova i grupa dodato, izmenjeno i uklonjeno. Posle neuspešne prikazuje grešku, a inventar ostaje kakav je bio.

## Šta radi Sync {#what-sync-does}

- Dovodi hostove, grupe, članove grupa i promenljive u stanje fajla i uklanja ono čega više nema u fajlu. Pokrenite ga ponovo kada izmenite fajl.
- Nikada ne dira ručne hostove i grupe niti hostove i grupe drugih izvora. Ako fajl sadrži ime koje već ima ručni host ili grupa, izvor ga preuzima i njegove promenljive dolaze iz fajla. Ime koje poseduje drugi izvor se preskače.
- Promenljive grupe `all` prikazane su na kartici **Variables**, u bloku samo za čitanje sa imenom izvora. Ako su se promenile samo te promenljive, kartica prikazuje **variables changed**.

## Sinhronizacija po rasporedu {#schedule}

Da inventar ostane usklađen bez klika na **Sync**, izmenite izvor, uključite **Sync on a schedule** i podesite **Interval** u minutima.

- Sledeća sinhronizacija počinje u roku od jednog minuta pošto od kraja prethodne prođe interval. Ručna sinhronizacija pokreće interval ispočetka.
- Neuspela sinhronizacija ništa ne menja i ponavlja se posle intervala.
- Sinhronizacija po rasporedu koja je promenila inventar upisuje se u dnevnik revizije sa sistemom kao akterom.
- Da pauzirate raspored, isključite polje za potvrdu. Interval se čuva.

## Sinhronizacija pre zadatka {#sync-before-a-task}

Da biste bili sigurni da se zadatak izvršava na ažurnim hostovima, pokrenite ga iz [toka rada](/user-guide/workflows#sync-inventory-nodes) sa čvorom **Sync inventory** ispred zadatka. Zadatak počinje tek pošto se sinhronizuju svi izvori inventara, i ne počinje ako neki izvor ne uspe.

## Uvezeni hostovi i grupe {#imported}

Ispod imena uvezenog hosta ili grupe vidite ime njihovog izvora. Ručni nemaju oznaku, a liste možete filtrirati po **Source**.

Uvezeni host ili grupu ne možete preimenovati ni obrisati, niti menjati njihove promenljive. Izmenite fajl i kliknite na **Sync**. Uvezeni host i dalje možete uključiti ili isključiti, izmeniti mu opis i dodati ga u ručne grupe.

Ako sinhronizacija preuzme ručni host dok ga menjate, čuvanje se odbija porukom „owner changed, reload and retry“. Ponovo učitajte stranicu.

## Ograničenja {#limits}

- Čitaju se samo statički YAML i INI fajlovi. Inventar skripte i konfiguracioni fajlovi plagina se ne pokreću.
- Ako direktorijum sadrži fajl koji se ne može pročitati kao inventar, sinhronizacija ne uspeva i ništa se ne menja.
- Fajl potpuno šifrovan pomoću Ansible Vault dovodi do greške sinhronizacije. Vrednost šifrovana unutar fajla pomoću `!vault` radi.
- Imena koja Semaphore ne prihvata, na primer ime hosta sa dvotačkom, preskaču se. Kartica prikazuje koliko ih je i koja su.
- Repozitorijum koji sadrži simboličku vezu koja pokazuje izvan njega ne može biti izvor.
- Brisanjem izvora brišu se i njegovi hostovi i grupe. Ručni hostovi ostaju.
