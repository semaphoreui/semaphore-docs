---
title: Okruženja za izvršavanje
description: Opišite image kontejnera jednom, sa pull politikom i pristupom registru, i pokrećite šablone u njemu na Docker i Kubernetes runner-ima.
---

# Okruženja za izvršavanje <FeatureState feature="execution-environments" />

Okruženje za izvršavanje je image kontejnera sa alatima koji su potrebni zadacima: verzija Ansible-a, kolekcije, Terraform binarni fajl, sistemski paketi. Image se opisuje jednom u projektu, zajedno sa pull politikom i kredencijalom registra, i bira u bilo kom šablonu.

Okruženja važe na runner-ima sa [Docker ili Kubernetes executor-om](/admin-guide/executors). Zadatak koji ima okruženje nikada se ne izvršava na serveru ni na runner-u sa lokalnim executor-om: ako nema odgovarajućeg runner-a, završava se greškom koja kaže šta nedostaje.

## Kreiranje okruženja {#create-an-environment}

Otvorite **Execution Environments** u meniju projekta i kliknite na **New Environment**. Potrebna je ista dozvola kao za [Key Store](/user-guide/key-store).

| Polje | Opis |
|---|---|
| **Name** | Jedinstveno u projektu. |
| **Image** | Puna referenca na image, na primer `quay.io/ansible/awx-ee:24.6.1`. Bolje je navesti tag verzije ili digest nego `latest`: pokretanja ostaju ponovljiva. |
| **Pull policy** | **Always**, **If not present**, **Never** ili **As set on the runner**. Na Docker-u `always` ili `never` u konfiguraciji runner-a ima prednost nad okruženjem. |
| **Registry credential** | Ključ tipa **Login with password** za privatni image. Za javni ostavite prazno. |

## Izbor okruženja šablona {#choose-the-environment-of-a-template}

Polje **Execution environment** [šablona zadatka](/user-guide/task-templates) nudi:

- **Default**: okruženje postavljeno kao **Default execution environment** u [podešavanjima projekta](/user-guide/projects/settings), ako postoji. Šabloni AI agenata ne preuzimaju podrazumevano okruženje, jer agentu treba sopstvena komanda u image-u.
- **Do not use**: zadatak se izvršava kako je podešeno na runner-u, čak i kada projekat ima podrazumevano okruženje.
- Jedno od okruženja projekta.

Zadatak pamti naziv, image i pull politiku kada se kreira, pa izmena okruženja ne menja postojeće zadatke. Okruženje ne može da se obriše dok ga koristi šablon ili dok je podrazumevano u projektu.

## Privatni registri {#private-registries}

Kredencijal se dešifruje na serveru i šalje runner-u samo sa zadacima ovog okruženja. Na Docker-u se koristi za samo preuzimanje. Na Kubernetes-u runner pravi privremeni Secret za preuzimanje i briše ga posle zadatka. Lozinka se ne upisuje u log zadatka.

:::warning
Svako okruženje sa opcijom **If not present**, i u drugim projektima, koristi image koji je već na Docker hostu bez provere kredencijala. Na runner-u koji deli više projekata postavite pull politiku `always` u konfiguraciji runner-a.
:::

## Prelazak sa polja Executor image {#upgrade-from-the-executor-image-field}

Ranije verzije čuvale su image u polju **Executor image** šablona. Nadogradnja pravi jedno okruženje za svaki jedinstveni image u projektu i povezuje šablone sa njim, a polje se uklanja iz interfejsa i API-ja. Šablon sa image-om koji je radio na serveru ili na lokalnom runner-u ranije je ignorisao to polje; sada se njegovi zadaci završavaju greškom. Log servera pri nadogradnji navodi svaki prebačeni šablon: izaberite **Do not use** u onima koji treba i dalje da rade na hostu.

Izdanje otvorenog koda ne može da izvršava zadatke u kontejnerima. Posle prelaska sa Pro izdanja zadaci sa okruženjem završavaju se greškom umesto da rade na hostu: izaberite **Do not use** u njihovim šablonima i ispraznite **Default execution environment** u podešavanjima projekta.
