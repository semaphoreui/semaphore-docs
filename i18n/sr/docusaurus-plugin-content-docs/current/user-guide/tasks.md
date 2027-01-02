# Zadaci

Zadatak (Task) je jedno izvršavanje [šablona zadatka](./task-templates) (Task Template): jedno pokretanje Ansible playbook-a, Terraform/OpenTofu/Terragrunt konfiguracije ili Bash, PowerShell ili Python skripte. Svaki zadatak čuva sopstveni log, status i detalje, tako da uvek možete videti šta je pokrenuto, kada, ko je to uradio i sa kojom revizijom repozitorijuma.

## Pokretanje zadatka {#starting-a-task}

Potrebna vam je uloga **Izvršilac zadataka** (Task Runner) ili viša u projektu (pogledajte [Timovi](./team)). Zadatak pokrećete na jednom od dva mesta:

- U odeljku **Šabloni zadataka** (Task Templates) kliknite na dugme **play** u redu šablona.
- Na stranici šablona kliknite na dugme u gornjem desnom uglu. Njegova oznaka zavisi od tipa šablona: **Pokreni** (Run), **Build** ili **Deploy**.

Oba otvaraju dijalog **Novi zadatak** (New Task). Njegov sadržaj zavisi od aplikacije i opcija uključenih u šablonu.

<div class="DialogScreenshot">
![Dijalog Novi zadatak za Ansible šablon](/assets/task-new-ansible.webp)
</div>

| Polje | Prikazuje se za | Opis |
|---|---|---|
| **Poruka** (Message) | sve šablone | Opciona napomena koja se čuva uz zadatak i prikazuje u istoriji i obaveštenjima. |
| **Verzija build-a** (Build Version) | deploy šablone | Koji build se isporučuje. Podrazumevano je izabran poslednji uspešan build. Pogledajte [Build i deploy šabloni](./task-templates/build-deploy). |
| Anketne promenljive | šablone sa [anketnim promenljivama](./task-templates/survey-vars) | Jedno polje po promenljivoj; obavezne promenljive moraju biti popunjene. |
| **Probno pokretanje** (Dry Run) `--check`, **Diff** `--diff` | Ansible | Pokreće playbook u režimu provere ili prikazuje izmene fajlova. Ostali Ansible upiti (Limit, Tags, Skip tags, Debug) pojavljuju se kada su uključeni u šablonu, pogledajte [Upiti](./task-templates/prompts). |
| **Plan**, **Destroy**, **Auto Approve**, **Upgrade**, **Reconfigure** | Terraform, OpenTofu, Terragrunt | Pokreće samo `plan`, dodaje `-destroy`, `-auto-approve`, `-upgrade` ili `-reconfigure`. Pogledajte [Terraform/OpenTofu](./apps/terraform). |
| **Grana** (Branch), **Inventar** (Inventory), **CLI argumenti** (CLI args) | bilo koju aplikaciju | Zamenjuju vrednosti šablona za ovo pokretanje. Svaka zamena mora biti dozvoljena u podešavanjima šablona. |

<div class="DialogScreenshot">
![Dijalog Novi zadatak za Terraform šablon](/assets/task-new-terraform.webp)
</div>

Kliknite na **Pokreni** (Run) (ili **Build** / **Deploy**) da biste zadatak stavili u red.

### Red i paralelno izvršavanje {#queue-and-parallel-execution}

Zadaci istog šablona izvršavaju se jedan za drugim, osim ako je u šablonu uključena opcija **Dozvoli paralelne zadatke** (Allow parallel tasks). Projekat takođe može ograničiti ukupan broj pokrenutih zadataka opcijom **Maksimalan broj paralelnih zadataka** (Max number of parallel tasks) u [podešavanjima projekta](./projects/settings). Zadatak koji mora da čeka ostaje u statusu `waiting` i automatski se pokreće kada se oslobodi mesto.

## Prozor zadatka {#task-window}

Klik na zadatak bilo gde u korisničkom interfejsu otvara prozor zadatka. Zaglavlje prikazuje šablon, broj zadatka, poruku commit-a revizije repozitorijuma, oznaku statusa, ko je i kada pokrenuo zadatak, kao i trajanje. Ikona sa strelicama proširuje prozor na ceo ekran. Prevucite levu ili desnu ivicu prozora da biste promenili njegovu širinu: prozor ostaje centriran, a pregledač pamti širinu. Dvoklik na ivicu vraća podrazumevanu širinu.

![Log zadatka](/assets/task-log.webp)

| Kartica | Sadržaj |
|---|---|
| **Log** | Izlaz zadatka uživo sa vremenskim oznakama. Log se prenosi dok se zadatak izvršava. **Sirovi log** (Raw log) otvara neobrađeni izlaz u novoj kartici pregledača. |
| **Detalji** (Details) | Informacije o šablonu (aplikacija, šablon), informacije o commit-u (poruka i heš) i informacije o izvršavanju: poruka, vreme kreiranja, početka i završetka, trajanje i, kada su postavljeni, runner, grana, limit i promenljive korišćene za pokretanje. |
| **Rezime** (Summary) (Pro) | Za Ansible zadatke: koliko je hostova završilo uspešno, a koliko neuspešno, sa tabelom neuspelih taskova po serveru. **All servers** navodi svaki host zadatka sa njegovim brojačima, pogledajte [Hosts zadatka](/user-guide/hosts#how-it-works). |

<div class="DialogScreenshot" style={{maxWidth: 1000}}>
![Detalji zadatka](/assets/task-details.webp)
</div>

<div class="DialogScreenshot" style={{maxWidth: 1000}}>
![Rezime zadatka](/assets/task-summary.webp)
</div>

## Statusi zadatka {#task-statuses}

| Status | Značenje |
|---|---|
| `waiting` | Zadatak je u redu: izvršava se drugi zadatak istog šablona, dostignuto je ograničenje projekta ili još nema dostupnog runner-a. |
| `starting` | Runner je preuzeo zadatak i priprema repozitorijum i okruženje. |
| `waiting_confirmation` | Alat je postavio pitanje i čeka korisnika, na primer `terraform apply` bez opcije **Auto Approve** ili skripta koja čita unos. Koristite **Potvrdi** (Confirm) ili **Odbij** (Reject) u prozoru zadatka. |
| `confirmed` | Korisnik je potvrdio pitanje; zadatak se nastavlja. |
| `rejected` | Korisnik je odbio pitanje; zadatak se završava. |
| `running` | Playbook ili skripta se izvršava. |
| `stopping` | Zatraženo je zaustavljanje i proces se prekida. |
| `stopped` | Korisnik je zaustavio zadatak. |
| `success` | Završen sa izlaznim kodom 0. |
| `error` | Završen sa izlaznim kodom različitim od nule ili nije uspeo da se pokrene. U korisničkom interfejsu se prikazuje kao **Neuspešno** (Failed). |

## Zaustavljanje zadataka {#stopping-tasks}

Otvorite prozor pokrenutog zadatka i kliknite na **Zaustavi** (Stop). Semaphore šalje signal za prekid i zadatak prelazi u status `stopping` dok se proces završava. Ako proces ne reaguje, dugme se menja u **Prisilno zaustavi** (Force Stop); kliknite na njega da biste odmah ubili proces.

Da biste zaustavili sve pokrenute zadatke i zadatke u redu jednog šablona, otvorite stranicu šablona i koristite **Zaustavi sve** (Stop all). Padajući meni nudi i **Zaustavi** (Stop) i **Prisilno zaustavi** (Force stop).

<div class="DialogScreenshot" style={{maxWidth: 200}}>

![Meni Zaustavi sve](/assets/task-stop-all-menu.webp)

</div>

## Ponovno pokretanje zadatka {#running-a-task-again}

Na kartici **Zadaci** (Tasks) šablona svaki red ima dugme **ponovo pokreni** (rerun). Ono otvara dijalog Novi zadatak sa popunjenom porukom i parametrima tog zadatka.

![Zadaci šablona sa dugmadima za ponovno pokretanje](/assets/template-tasks.webp)

### Samo na hostovima sa greškom {#only-on-the-failed-hosts}

Kada Ansible zadatak nije uspeo na nekim hostovima ili nije mogao da se poveže sa njima, dijalog sadrži polje za potvrdu **Only on the failed hosts** (samo na hostovima sa greškom) sa brojem takvih hostova. Označite ga da biste pokrenuli playbook samo na tim hostovima. Na velikom inventaru to štedi vreme: zadatak koji nije uspeo na 100 od 30.000 hostova ponavlja se na tih 100.

Hostovi se uzimaju iz zadatka koji ponovo pokrećete, a ne iz poslednjeg zadatka šablona. Hostovi koji su samo u delovima playbook-a (plays) do kojih taj zadatak nije stigao nisu među njima, pa ponovo pokrenite ceo zadatak ako se playbook zaustavio pre poslednjeg dela. Kartica **Detalji** (Details) novog zadatka pokazuje koji zadatak se ponavlja.

## Gde su zadaci navedeni {#where-tasks-are-listed}

- **Kontrolna tabla → Istorija** (Dashboard → History): svi zadaci projekta, pogledajte [Istorija](./projects/history).
- **Stranica šablona → Zadaci** (Tasks): zadaci jednog šablona.
- **Šabloni zadataka** (Task Templates): proširite red strelicom sa leve strane da biste videli najnovije zadatke šablona bez napuštanja liste.

## Promenljive okruženja {#environment-variables}

Svaki zadatak, bez obzira na aplikaciju (Ansible, Terraform, Bash, PowerShell ili Python), dobija promenljive koje ga identifikuju u Semaphore-u:

| Promenljiva | Vrednost |
| --- | --- |
| `SEMAPHORE_TASK_ID` | ID zadatka |
| `SEMAPHORE_PROJECT_ID` | ID projekta kojem zadatak pripada |
| `SEMAPHORE_WORKFLOW_ID` | ID workflow-a, kada je zadatak čvor pokretanja [workflow-a](./workflows#environment-variables) |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ID pokretanja workflow-a kojem zadatak pripada |
| `SEMAPHORE_WORKFLOW_VERSION` | Verzija pokretanja workflow-a kojem zadatak pripada, ako postoji |
| `SEMAPHORE_WORKFLOW_URL` | Veza ka stranici pokretanja workflow-a (zahteva `web_host` u konfiguraciji servera) |
| `SEMAPHORE_OUTPUTS_FILE` | Putanja datoteke u koju zadatak workflow-a upisuje svoje [izlaze](./workflows#producing-outputs) |

Workflow promenljive nisu prisutne ako zadatak nije pokrenut iz workflow-a.

Potpuna lista, uključujući promenljive koje se postavljaju samo za jednu aplikaciju i pomoćne promenljive za git i SSH, nalazi se u referenci: [Promenljive okruženja zadatka](/reference/task-environment).

Druge promenljive se postavljaju u određenim slučajevima:

- `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION`
  i grupa promenljivih `SEMAPHORE_TASK_DETAILS_*` za [build i deploy šablone](./task-templates/build-deploy).
- `SEMAPHORE_JWT` kada šablon [izdaje JWT](./task-templates/jwt).

Primer za Bash:

```bash
echo "Task $SEMAPHORE_TASK_ID of project $SEMAPHORE_PROJECT_ID"
if [ -n "$SEMAPHORE_WORKFLOW_RUN_ID" ]; then
  echo "Started by workflow run: $SEMAPHORE_WORKFLOW_URL"
fi
```

## Čuvanje logova {#log-retention}

Zadaci i logovi se podrazumevano čuvaju zauvek. Koristite `max_tasks_per_template` da biste zadržali samo najnovije zadatke svakog šablona, pogledajte [Istorija](./projects/history#task-retention).
