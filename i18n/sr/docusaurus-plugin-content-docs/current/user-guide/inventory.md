# Inventar

![Lista inventara](/assets/inventory-list.webp)

Inventar (Inventory) je fajl koji sadrži listu hostova na kojima će Ansible izvršavati play-ove.
Inventar takođe čuva promenljive koje playbook-ovi mogu koristiti. Inventar može biti sačuvan u YAML, JSON ili TOML formatu.
Više informacija o inventarima možete naći u [Ansible dokumentaciji.](https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html)

Semaphore UI može da čita inventar iz fajla na serveru za koji Semaphore korisnik ima pravo čitanja, ili statički inventar koji se uređuje preko veb interfejsa.
Upravljani inventar čuva hostove i promenljive kao zapise koje uređujete preko veb interfejsa.
Svaki inventar takođe ima bar jedan pristupni podatak vezan za sebe.
Korisnički pristupni podatak je obavezan i Ansible ga koristi za prijavljivanje na hostove tog inventara. Sudo pristupni podaci koriste se za podizanje privilegija na tom hostu.
Da biste kreirali inventar, potrebno je da u skladištu ključeva (Key Store) postoji korisnički pristupni podatak koji je ili korisničko ime sa lozinkom, ili podešen SSH.
Informacije o pristupnim podacima možete naći u odeljku [Skladište ključeva](key-store) na ovom sajtu.

## Tipovi inventara {#inventory-types}

| Tip | Opis |
|---|---|
| `static` | Inventar u INI formatu koji se uređuje u veb interfejsu. |
| `static-yaml` | Inventar u YAML formatu koji se uređuje u veb interfejsu. Koristite ga za plugin inventare kao što su [NetBox](./inventory/netbox-dynamic-inventory) ili [Consul](./inventory/consul-dynamic-inventory). |
| `file` | Putanja do fajla inventara. Relativna putanja pokazuje u repozitorijum (Repository) šablona, a apsolutna putanja na fajl na serveru. Opciono izaberite zaseban **Repozitorijum inventara** (Inventory repository) ako se fajl nalazi u drugom Git repozitorijumu. |
| `managed` | Hostovi i promenljive se vode kao zapisi u veb interfejsu. Pogledajte [Upravljani inventar](#managed-inventory). |
| `terraform-workspace`, `tofu-workspace`, `terragrunt-workspace` | Nije Ansible inventar: radni prostor za [Terraform/OpenTofu](./apps/terraform/workspaces) i [Terragrunt](./apps/terragrunt) šablone. |

Kliknite na ime statičkog ili fajl inventara da vidite hostove do kojih su stigli njegovi zadaci na stranici [Hosts](/user-guide/hosts) <Pro />.

## Kreiranje inventara {#creating-an-inventory}
1. Kliknite na karticu Skladište ključeva (Key Store) i proverite da li imate ključ tipa login_password ili ssh
2. Kliknite na karticu Inventar (Inventory) i kliknite Novi inventar (New Inventory)
3. Dajte naziv inventaru i izaberite odgovarajući korisnički pristupni podatak iz padajuće liste. Po potrebi izaberite odgovarajući sudo pristupni podatak
4. Izaberite tip inventara
  * Ako izaberete file, koristite apsolutnu putanju do fajla. Ako se fajl nalazi u vašem git repozitorijumu, koristite relativnu putanju. Npr. `inventory/linux-hosts.yaml`
  * Ako izaberete static ili static-yaml, nalepite ili unesite svoj inventar u formular
  * Ako izaberete managed, prvo kreirajte inventar, a zatim dodajte hostove i promenljive na njegovoj stranici. Pogledajte [Upravljani inventar](#managed-inventory)
5. Kliknite Kreiraj (Create).

## Ažuriranje inventara {#updating-an-inventory}
1. Kliknite na karticu Inventar (Inventory)
2. Kliknite na ikonu olovke pored inventara koji želite da izmenite
3. Unesite izmene
4. Kliknite Sačuvaj (Save)

Da biste izmenili hostove i promenljive upravljanog inventara, pogledajte [Upravljani inventar](#managed-inventory).

## Brisanje inventara {#deleting-an-inventory}
Pre nego što uklonite inventar, morate ukloniti sve resurse koji su vezani za njega.
Ako niste sigurni koji resursi koriste okruženje, pratite korake 1 i 2 ispod. Prikazaće vam se koji resursi se koriste, sa linkovima ka tim resursima.

1. Kliknite na karticu Inventar (Inventory)
2. Kliknite na ikonu kante za otpatke pored inventara
3. Kliknite Da (Yes) ako ste sigurni da želite da uklonite inventar

## Upravljani inventar {#managed-inventory}

Upravljani inventar čuva vaše hostove kao zapise umesto kao tekst inventara. Koristite ga kada često dodajete, menjate ili isključujete hostove i ne želite da uređujete dugačak tekst.

Kliknite na naziv inventara u listi. Stranica ima tri kartice:

* **Hosts**: pretražujte hostove po nazivu, filtrirajte ih po grupi, dodajte ih, izmenite i obrišite. Kolona **Groups** prikazuje grupe hosta. Kolona **Variables** prikazuje koliko promenljivih host ima.
* **Groups**: grupe hostova. Pogledajte [Grupe](#managed-inventory-groups).
* **Variables**: promenljive celog inventara.

Host ima naziv, opcioni opis i promenljive. Naziv je ono što Ansible vidi kao host. Mora biti jedinstven u inventaru, razlikuju se velika i mala slova, i ne sme sadržati razmake, zapete, uglaste zagrade ni dvotačke. Adresu i port upišite u promenljive `ansible_host` i `ansible_port`.

Promenljive hosta i inventara pišu se u YAML ili JSON formatu, kao mapa:

```yaml
ansible_host: 10.0.0.5
ansible_user: deploy
```

Vrednost postavljena na hostu ima prednost nad istom promenljivom postavljenom na inventaru. YAML sidra, aliasi i ključevi spajanja nisu dozvoljeni.

Da biste preskočili host, isključite njegov prekidač u listi hostova. Zadaci kreirani posle toga ne koriste taj host. Uključite prekidač da biste ponovo koristili host.

Na kartici **Hosts** kolona **Last run** <Pro /> prikazuje kako se poslednji zadatak sa ovim inventarom završio na svakom hostu i kada. Kliknite na datum da otvorite zadatak. Host na kome ništa još nije pokrenuto prikazuje „never run“. Kliknite na ime hosta koji je već pokretan da otvorite njegovu stranicu sa istorijom zadataka. Preimenovani host zadržava svoje poslednje pokretanje.

* Da biste inventar popunili iz inventar fajla u Gitu, koristite karticu **Sources**. Pogledajte [Uvoz hostova iz Gita](/user-guide/inventory/sources).
* Posle kreiranja ne možete promeniti tip inventara u `managed` niti iz `managed`.
* Hostovi i promenljive upravljanog inventara deo su rezervne kopije projekta.
* Korisnici koji mogu samo da pregledaju projekat mogu da otvore stranicu, ali ne mogu da je menjaju.

### Grupe {#managed-inventory-groups}

Grupa vam omogućava da pokrenete playbook na delu hostova, na primer sa `hosts: web`, i da jednom postavite promenljivu za mnogo hostova.

Dodajte grupu na kartici **Groups**. Grupa ima naziv, opcioni opis, promenljive i podređene grupe. Naziv mora biti jedinstven u inventaru, a nazivi `all` i `ungrouped` su zauzeti. Hostovi podređene grupe pripadaju i nadređenoj grupi. Grupa ne može biti sopstveni predak.

Da biste stavili host u grupe, izaberite ih u polju **Groups** kada dodajete ili menjate host. Da biste promenili više hostova odjednom, izaberite ih na kartici **Hosts** i kliknite na **Add to groups** ili **Remove from groups**. Host može biti u više grupa.

Da biste videli hostove grupe, izaberite grupu u filteru na kartici **Hosts**. Lista obuhvata i hostove njenih podređenih grupa.

Vrednost postavljena na hostu ima prednost nad istom promenljivom postavljenom na grupi, a vrednost postavljena na grupi ima prednost nad inventarom. Zadatak koji cilja grupu pokreće se na njenim hostovima čiji je prekidač uključen.
