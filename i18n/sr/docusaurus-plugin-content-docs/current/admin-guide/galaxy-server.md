---
title: Galaxy server
description: Čuvajte Ansible kolekcije u Semaphore-u, kako bi ih zadaci instalirali i kada javni Galaxy server nije dostupan, i otpremajte sopstvene kolekcije.
sidebar_custom_props:
  edition: pro
---

# Galaxy server <FeatureState feature="galaxy-server" />

Semaphore ima ugrađen Galaxy server za Ansible kolekcije. On prosleđuje zahteve javnom Galaxy serveru, čuva kopiju svake preuzete kolekcije i isporučuje je kada javni server nije dostupan. Administratori mogu i da otpreme sopstvene kolekcije.

## Kako radi {#how-it-works}

Kada šablon koristi Galaxy server, Semaphore traži kolekciju ovim redom:

1. **Otpremljene verzije.** Ako je administrator otpremio kolekciju, dostupne su samo otpremljene verzije.
2. **Izvorni server**, podrazumevano `https://galaxy.ansible.com`. Semaphore čuva svaku verziju koju zadatak preuzme.
3. **Keširane verzije**, kada izvorni server ne odgovara.

Otpremljena kolekcija sakriva sve javne verzije istog imena. Niko ne može da zameni vašu internu kolekciju objavljivanjem više verzije pod njenim imenom na javnom serveru.

Arhive se čuvaju u Semaphore bazi podataka. Svi čvorovi u režimu visoke dostupnosti isporučuju iste kolekcije, a baza i njene rezervne kopije rastu za veličinu arhiva.

## Uključite server {#turn-on}

Galaxy server je podrazumevano isključen. Uključite ga u konfiguracionom fajlu i ponovo pokrenite Semaphore:

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

Promenljiva okruženja je `SEMAPHORE_GALAXY_ENABLED`. U režimu visoke dostupnosti podesite je na svakom čvoru.

Dok je server isključen, stranica **Galaxy server** prikazuje samo kako da ga uključite, a zadaci šablona koji ga koriste završavaju se greškom. Ranije otpremljene kolekcije se čuvaju.

## Koristite ga u šablonu {#use-in-a-template}

1. Otvorite Ansible šablon i kliknite dugme za izmenu.
2. U odeljku **Ansible options** izaberite **Use the Semaphore Galaxy server** i sačuvajte šablon.

![Forma Ansible šablona sa izabranom opcijom Use the Semaphore Galaxy server](/assets/galaxy-server-template.webp)

Zadaci ovog šablona sada instaliraju kolekcije iz `requirements.yml` sa Semaphore-a. Opcija zamenjuje Galaxy servere iz vašeg `ansible.cfg`.

## Otpremite kolekciju {#upload}

1. Napravite arhivu:

   ```bash
   ansible-galaxy collection build
   ```

2. Otvorite Admin meni u donjem levom uglu i izaberite **Galaxy server**.
3. Kliknite **Upload collection** i izaberite `.tar.gz` fajl. Arhiva može imati do 100 MB.

![Stranica Galaxy server sa otpremljenim i keširanim kolekcijama](/assets/galaxy-server-page.webp)

**Source** pokazuje odakle je verzija: **Uploaded**, koju je otpremio administrator, ili **Cached**, kopirana sa izvornog servera. Da biste zamenili otpremljenu verziju, prvo je obrišite.

Semaphore ponavlja instalaciju samo kada se promeni fajl zahteva ili izbor servera. Nakon otpremanja nove verzije promenite verziju u `requirements.yml`.

## Obrišite verziju {#delete}

Kliknite dugme za brisanje na kraju reda i potvrdite. Zadaci više ne mogu da instaliraju ovu verziju sa Semaphore-a, osim ako je javna: tada je Semaphore ponovo preuzima kada zatreba zadatku. Kada ne ostane nijedna otpremljena verzija kolekcije, Semaphore je traži na izvornom serveru.

## Promenite izvorni server {#upstream}

Da biste preuzimali kolekcije sa drugog Galaxy servera, na primer iz sopstvene mreže, navedite njegovu adresu u konfiguracionom fajlu:

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

Promenljiva okruženja je `SEMAPHORE_GALAXY_UPSTREAM_URL`. Server mora da podržava Galaxy API v3 i da dozvoljava preuzimanje bez prijave.

## Ograničite keš {#cache}

Keširane verzije zauzimaju najviše 5 GB u bazi podataka. Kada nova verzija ne može da stane, Semaphore uklanja one koje najduže nisu korišćene. Da biste promenili ograničenje, navedite ga u bajtovima u konfiguracionom fajlu, na primer 10 GB:

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

Promenljiva okruženja je `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`. Stranica **Galaxy server** prikazuje koliki je deo ograničenja zauzet.

Otpremljene kolekcije se ne računaju i nikada se ne uklanjaju. Ne uklanja se ni verzija korišćena u poslednja dva sata. Ako nema mesta, zadatak ipak dobija kolekciju, ali Semaphore ne čuva kopiju. Izaberite ograničenje u koje staju sve verzije potrebne vašim zadacima dok javni server ne radi.

## Ograničenja {#limits}

- Isporučuju se samo kolekcije. Uloge se i dalje instaliraju sa uobičajenog servera.
- Zahtev sa sopstvenim `source` ili Git adresom i dalje se instalira odatle.
- Zadatak se završava greškom ako **Collection install args** sadrži `--server`.
- [Docker i Kubernetes executori](/admin-guide/executors) ne instaliraju `requirements.yml`.
- Ažurirajte udaljene runner-e pre uključivanja opcije: stariji je ignorišu.
- Runner-i se povezuju na adresu iz `web_host`. Koristite HTTPS, jer se preko HTTP-a token zadatka šalje bez šifrovanja. Za privatno sertifikaciono telo podesite `runner.connection.server_ca_cert_file`. `runner.connection.skip_tls_verify` ne važi za kolekcije.
- Potpisi kolekcija se ne isporučuju.

## Šta dalje {#whats-next}

- [Galaxy zahtevi](/user-guide/apps/ansible#galaxy-requirements) — kako Semaphore instalira uloge i kolekcije.
- [Opcije konfiguracije](/reference/configuration#tasks) — opcija za izvorni server.
- [Događaji revizije](/reference/audit-events#system-and-audit) — događaji za otpremljene i obrisane kolekcije.
