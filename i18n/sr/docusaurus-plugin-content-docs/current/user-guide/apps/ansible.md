
# Ansible

Pomoću Semaphore UI možete da pokrećete Ansible playbook-ove. Da biste to uradili, potrebno je da kreirate šablon zadatka (Task Template) tipa **Ansible Playbook**.

1. Otvorite odeljak **Šabloni zadataka** (Task Templates), kliknite na **Novi šablon** (New Template), a zatim na **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Podesite šablon.

Šablon omogućava da navedete sledeće parametre:

* Repozitorijum (Repository)
* Putanju do fajla playbook-a
* Radni direktorijum (opciono)
* Inventar (Inventory)
* Grupe promenljivih (Variable Groups)
* Vault-ove
* Dodatne CLI argumente (tags, skip-tags, limit, verbosity)
* Promenljive okruženja

![](/assets/ansible_2.png)

## Radni direktorijum {#working-directory}

Koristite **Radni direktorijum** (Working directory) da biste Ansible komande izvršavali iz poddirektorijuma repozitorijuma šablona. Unesite putanju relativnu u odnosu na koren repozitorijuma. Na primer, ako se `ansible.cfg` nalazi u `<repository>/automation`, unesite `automation`. Apsolutne putanje i putanje van repozitorijuma se odbijaju. Ako se izostavi, Semaphore koristi koren repozitorijuma.

Radni direktorijum utiče na ponašanje Ansible-a koje zavisi od tekućeg direktorijuma procesa. Ansible-ov [redosled pretrage konfiguracionog fajla][ansible-config-search] obuhvata `ansible.cfg` u tekućem direktorijumu. Radni direktorijum takođe utiče na razrešavanje relativnih putanja u dodatnim CLI argumentima; primeri su [`--extra-vars @vars.yml`][ansible-extra-vars-file] i [`--private-key key.pem`][ansible-private-key]. Putanje playbook-a i fajl-inventara ostaju relativne u odnosu na koren njihovih repozitorijuma.

Promena radnog direktorijuma sama po sebi ne dodaje poddirektorijume `roles/` ili `collections/` tog direktorijuma u Ansible-ove putanje pretrage. [Otkrivanje uloga relativno u odnosu na playbook][ansible-role-search] i [kolekcije smeštene pored playbook-a][ansible-playbook-collections] i dalje se zasnivaju na lokaciji playbook-a. Radni direktorijum ipak može indirektno uticati na njihovo otkrivanje kada izabrani `ansible.cfg` konfiguriše `roles_path` ili `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Tipovi šablona {#template-types}

Šablon ansible-playbook može biti jednog od sledećih tipova:

* [Zadatak](#task)
* [Build](#build)
* [Deploy](#deploy)

### Zadatak {#task}

Samo pokreće navedene playbook-ove sa navedenim parametrima.

Ako nameravate da šablon pokrećete API pozivom uz funkcionalnost *limit*, obavezno uključite opciju *Ansible upiti: Limit* (Ansible prompts: Limit). U suprotnom će limit zadat u API pozivu biti ignorisan. Kod zadatka pokrenutog preko API-ja ovo neće izazvati nikakav interaktivni upit; zadatak (Task) će se izvršiti bez nadzora.

### Build {#build}

Ovaj tip šablona treba koristiti za kreiranje [artefakata](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). Početna verzija artefakta može se navesti u parametru šablona. Svako pokretanje uvećava verziju artefakta.

![](/assets/template_new_build_ipad1.png)

Semaphore ne podržava artefakte direktno, već samo obezbeđuje verzionisanje zadataka. Kreiranje artefakata morate sami implementirati. Pročitajte članak [CI/CD](../../admin-guide/cicd) da biste saznali kako se to radi.

### Deploy {#deploy}

Ovaj tip šablona treba koristiti za isporuku artefakata na ciljne servere. Svaki `deploy` šablon povezan je sa nekim `build` šablonom.


Ovo vam omogućava da na servere isporučite određenu verziju artefakta.

## Opcije šablona {#template-options}

### Raspored {#schedule}

Zakazivanje zadataka možete podesiti navođenjem cron rasporeda (Schedule) u podešavanjima šablona. Format cron izraza možete pronaći u [dokumentaciji](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Pokretanje zadatka kada se u repozitorijum doda novi commit {#run-a-task-when-a-new-commit-is-added-to-the-repository}

Možete koristiti cron da periodično proveravate da li u repozitorijumu postoje novi commit-ovi i da po njihovom pristizanju pokrenete zadatak.

Na primer, izvorni kod aplikacije imate u git repozitorijumu. Možete ga dodati u **Repozitorijume** (Repositories) i pokretati Build zadatak za nove commit-ove.


### Tags, skip-tags i limit {#tags-skip-tags-and-limit}

Šabloni podržavaju Ansible CLI opcije:

- `--tags`
- `--skip-tags`
- `--limit`

One se mogu podesiti u šablonu i zameniti prilikom kreiranja zadatka. Ako planirate da ove vrednosti prosleđujete preko API-ja, pobrinite se da su odgovarajući upiti uključeni.

### Galaxy zahtevi {#galaxy-requirements}

Pre pokretanja playbook-a Semaphore instalira uloge i kolekcije iz fajlova `requirements.yml` pronađenih u direktorijumu playbook-a, korenu repozitorijuma i njihovim poddirektorijumima `roles/` i `collections/`, pomoću `ansible-galaxy install --force`.

Da bi se izbegla ponovna instalacija pri svakom pokretanju, Semaphore čuva kontrolnu sumu svakog fajla zahteva i instalaciju ponovo pokreće samo kada se fajl promeni. Ovim ponašanjem upravljaju dve opcije šablona u sklopivom odeljku **Opcije Galaxy instalacije** (Galaxy install options) (ispod **Ansible upita** (Ansible prompts)):

- **Preskoči Galaxy instalaciju** (Skip Galaxy install) — uopšte ne pokreće `ansible-galaxy`. Koristite je kada su zahtevi unapred instalirani u image-u runner-a.
- **Prisilna Galaxy instalacija** (Force Galaxy install) — uvek pokreće `ansible-galaxy install --force`, ignorišući sačuvanu kontrolnu sumu. Koristite je kada fajl zahteva ukazuje na pokretni cilj (na primer granu umesto taga) i želite najnoviju verziju pri svakom pokretanju.

Opcija **Preskoči Galaxy instalaciju** (Skip Galaxy install) može se izložiti u formi za pokretanje zadatka uključivanjem istoimenog polja za potvrdu pod **Upiti** (Prompts) na dnu odeljka. Kada je upit uključen, vrednost izabrana pri pokretanju zamenjuje podrazumevanu vrednost šablona.

Da biste instalirali kolekcije sa Galaxy servera ugrađenog u Semaphore, izaberite **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Za više informacija pogledajte [Galaxy server](/admin-guide/galaxy-server).

#### Dodatni Galaxy argumenti {#galaxy-extra-args}

**Argumenti za instalaciju uloga** (Role install args) i **Argumenti za instalaciju kolekcija** (Collection install args) (u sklopivom odeljku **Opcije Galaxy instalacije** (Galaxy install options) ispod **Ansible upita** (Ansible prompts); podrazumevano sklopljen; brojač pored njega pokazuje koliko je Galaxy podešavanja prilagođeno) dodaju zastavice komandama `ansible-galaxy role install` odnosno `ansible-galaxy collection install`. Konfigurišu se odvojeno jer ove dve potkomande prihvataju različite zastavice: `--pre`, na primer, važi samo za kolekcije.

Svaka stavka je jedan argv token; vrednost se može navesti ili inline (`--timeout=60`) ili kao sledeća stavka (`--timeout`, `60`). Prihvataju se samo sledeće zastavice:

| Opseg | Zastavice |
|-------|-------|
| Oba | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Samo uloge | `-g`/`--keep-scm-meta` |
| Samo kolekcije | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Sve ostalo se odbija prilikom čuvanja šablona. Konkretno, `--token`/`--api-key` nisu dozvoljeni jer su argumenti komandne linije vidljivi u listi procesa — Galaxy kredencijale umesto toga konfigurišite preko promenljivih okruženja (na primer `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) u grupi promenljivih. Fajl zahteva (`-r`) postavlja Semaphore, a putanje instalacije (`-p`, `--roles-path`, `--collections-path`) namerno se ne prihvataju da šablon ne bi mogao da piše van repozitorijuma — umesto toga podesite `roles_path`/`collections_path` u `ansible.cfg` ili preko `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Paralelizam (`--forks` / `-f`) {#parallelism---forks---f}

Broj hostova na koje se Ansible povezuje paralelno kontrolišete prosleđivanjem `--forks` ili
`-f` u polju **Dodatni CLI argumenti** (Extra CLI arguments) šablona. Argumenti moraju biti važeći JSON —
koristite niz zasebnih tokena:

```json
["--forks", "10"]
```

Podržan je i kratki oblik:

```json
["-f", "10"]
```

Kada je na šablonu uključena opcija **Dozvoli zamenu argumenata u zadatku** (Allow override arguments in task), zadatak može
pri pokretanju da navede sopstvenu vrednost za forks. Ansible dobija i argumente šablona i
argumente zadatka; važi poslednji `--forks` / `-f` u komandnoj liniji.

Ako argumenti nisu važeći JSON, zadatak ne uspeva sa opisnom greškom
validacije pre nego što izvršavanje počne.

### Autentifikacija {#authentication}

Autentifikacija hostova u playbook-u obavlja se pomoću referenci na korisnike iz skladišta ključeva (Key Store) u inventaru. Korisnik za SSH određuje se opcionim korisnikom na elementu skladišta ključeva.

### Više vault lozinki {#multiple-vault-passwords}

Šablonu možete priložiti više Vault lozinki iz skladišta ključeva. Tokom izvršavanja Ansible će pokušati dešifrovanje pomoću navedenih lozinki.

### Nivo detaljnosti {#verbosity-level}

Detaljnost Ansible izlaza za zadatak (na primer `-v`, `-vvv`) možete podesiti u formi šablona/zadatka radi lakšeg rešavanja problema.

## Provera SSH ključa hosta {#ssh-host-key-checking}

Semaphore podrazumevano pokreće Ansible sa isključenom proverom SSH ključa hosta: zadatak se povezuje sa bilo kojom mašinom koja odgovara na adresi iz inventara, sa bilo kojim ključem hosta. Novi hostovi rade bez pripreme, ali zadatak nije zaštićen od mašine koja se predstavlja kao jedan od vaših hostova. Da bi Ansible odbio host čiji je ključ nepoznat ili se promenio, uključite proveru i dajte Semaphore-u datoteku `known_hosts` sa ključevima vaših hostova.

Ovaj odeljak važi za zadatke koji se izvršavaju na serveru ili na runneru sa lokalnim executorom. [Docker i Kubernetes executori](/admin-guide/executors#limitations) ne proveravaju ključeve hostova. Ključevi hostova git servera su zasebno podešavanje: pogledajte `ssh.strict_host_key_checking` i `ssh.known_hosts_file` u [referenci konfiguracije](/reference/configuration#git).

### Uključivanje provere {#turn-host-key-checking-on}

Postavite dve promenljive okruženja za Ansible proces:

| Promenljiva | Vrednost | Zašto |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore je postavlja na `False`, pa Ansible tada nalaže ssh-u da prihvati bilo koji ključ. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | Zvanične Docker slike isključuju proveru i u sistemskoj ssh konfiguraciji. Ova opcija je nadjačava. |

Potrebne su obe: sa samo jednom od njih zadatak se i dalje povezuje sa hostom čiji je ključ nepoznat.

Postavite ih na jednom od dva mesta:

- **Za sve projekte**: u `env_vars` konfiguracione datoteke servera i svakog runnera.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  Isto to kao promenljiva okruženja servera ili runnera:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Za jedan šablon**: u **Environment** [grupe promenljivih](/user-guide/environment) šablona.

:::warning
Grupa promenljivih nadjačava `env_vars` (pogledajte [kako se gradi okruženje](/reference/task-environment#how-the-environment-is-built)). Svako ko može da menja grupu promenljivih projekta može ponovo da isključi proveru za šablone koji je koriste.
:::

### Podešavanje known_hosts {#set-up-known-hosts}

ssh traži ključ hosta u sistemskoj datoteci `/etc/ssh/ssh_known_hosts`. Datoteka mora da postoji na Semaphore serveru i na svakom runneru koji izvršava Ansible zadatke: u postavci visoke dostupnosti, na svakom čvoru.

1. Prikupite ključeve hostova:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Koristite adresu sa kojom se Ansible povezuje: vrednost `ansible_host` ili, kada `ansible_host` nije postavljen, ime hosta u inventaru. Hostu koji je u inventaru naveden IP adresom potreban je unos za IP adresu. Za host sa nestandardnim SSH portom dodajte `-p <port>`; unos se tada zapisuje kao `[host]:port`.

2. Proverite ključeve. `ssh-keyscan` uzima ključ koji mreža vrati, zato uporedite otiske prikupljenih ključeva:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   sa otiskom ispisanim na samom hostu, preko kanala kojem verujete (na primer preko njegove konzole):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Instalirajte datoteku.

   - **Instalacija iz paketa ili binarne datoteke**: kopirajte je u `/etc/ssh/ssh_known_hosts`, sa vlasnikom `root` i dozvolama `644`. Korisnik pod kojim Semaphore radi može da je čita, ali ne i da je menja, pa zadatak ne može da doda sopstveni ključ.
   - **Docker**: montirajte je u kontejner samo za čitanje.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Pokrenite zadatak i proverite rezultat:

   | Ključ hosta | Rezultat |
   | --- | --- |
   | Nalazi se u datoteci i poklapa se | Zadatak se izvršava kao i ranije. |
   | Nije u datoteci | Host je `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | Razlikuje se od onog u datoteci | Host je `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Održavanje known_hosts {#keep-known-hosts-up-to-date}

- **Novi host**: prikupite i proverite njegov ključ kao što je gore opisano i dodajte red u datoteku.
- **Ponovo instaliran host ili zamenjen ključ**: uklonite stari unos komandom `ssh-keygen -R web1.example.com -f known_hosts`, a zatim dodajte novi ključ.
- **Mnogo hostova ili kratkotrajni hostovi**: potpišite ključeve hostova SSH sertifikacionim telom i verujte mu u jednom redu umesto da navodite svaki host: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Ažurirajte datoteku na serveru i na svakom runneru.

### Druga datoteka ili poverenje pri prvom povezivanju {#another-known-hosts-file}

Da biste ključeve čuvali u drugoj datoteci, dodajte njenu putanju u ssh opcije:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Da bi ssh zapamtio ključ hosta pri prvom povezivanju i odbio ga samo ako se kasnije promeni, koristite `accept-new` sa datotekom u koju Semaphore korisnik može da piše i koja preživljava ponovno pokretanje (u Docker-u, datoteka na volumenu):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

U ovom režimu prvo povezivanje sa hostom se ne proverava, a server i svaki runner vode sopstvenu datoteku.

:::note
U projektu koji koristi [konfiguraciju hostova](/user-guide/host-config), Semaphore prosleđuje Ansible-u sopstvene `--ssh-common-args`, i oni zamenjuju `ANSIBLE_SSH_COMMON_ARGS`. Postavka sa `/etc/ssh/ssh_known_hosts` nastavlja da radi: ssh se tada vraća na podrazumevano ponašanje, koje takođe odbija host sa nepoznatim ključem. Za drugu datoteku ili `accept-new`, postavite iste opcije i u `ANSIBLE_SSH_EXTRA_ARGS`.
:::
