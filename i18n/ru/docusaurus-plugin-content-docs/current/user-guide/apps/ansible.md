
# Ansible

С помощью Semaphore UI вы можете запускать playbook’и Ansible. Для этого нужно создать шаблон **Ansible Playbook**.

1. Перейдите в раздел **Task Templates**, нажмите **New Template**, а затем **Ansible Playbook**.

![](/assets/ansible_1.png)

2. Настройте шаблон.

Шаблон позволяет задать следующие параметры:

* Репозиторий
* Путь к файлу playbook
* Рабочий каталог (необязательно)
* Инвентарь
* Группы переменных
* Vault’ы
* Дополнительные аргументы CLI (tags, skip-tags, limit, уровень подробности)
* Переменные окружения

![](/assets/ansible_2.png)

## Рабочий каталог {#working-directory}

Используйте **Working directory**, чтобы запускать команды Ansible из подкаталога репозитория шаблона. Укажите путь относительно корня репозитория. Например, если `ansible.cfg` хранится в `<repository>/automation`, введите `automation`. Абсолютные пути и пути за пределами репозитория отклоняются. Если параметр не задан, Semaphore использует корень репозитория.

Рабочий каталог влияет на поведение Ansible, зависящее от текущего каталога процесса. [Порядок поиска файла конфигурации][ansible-config-search] Ansible включает `ansible.cfg` в текущем каталоге. Рабочий каталог также влияет на разрешение относительных путей в дополнительных аргументах CLI; примеры — [`--extra-vars @vars.yml`][ansible-extra-vars-file] и [`--private-key key.pem`][ansible-private-key]. Пути к playbook и файловому инвентарю остаются относительными к корням их репозиториев.

Изменение рабочего каталога само по себе не добавляет подкаталоги `roles/` или `collections/` этого каталога в пути поиска Ansible. [Поиск ролей относительно playbook][ansible-role-search] и [коллекции рядом с playbook][ansible-playbook-collections] по-прежнему определяются расположением playbook. Тем не менее рабочий каталог может косвенно влиять на их обнаружение, если выбранный `ansible.cfg` задаёт `roles_path` или `collections_path`.

[ansible-config-search]: https://docs.ansible.com/ansible/latest/reference_appendices/config.html#the-configuration-file
[ansible-extra-vars-file]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_variables.html#vars-from-a-json-or-yaml-file
[ansible-private-key]: https://docs.ansible.com/ansible/latest/cli/ansible-playbook.html#cmdoption-ansible-playbook-private-key
[ansible-role-search]: https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_reuse_roles.html#storing-and-finding-roles
[ansible-playbook-collections]: https://docs.ansible.com/ansible/latest/collections_guide/collections_installing.html#installing-collections-adjacent-to-playbooks

## Типы шаблонов {#template-types}

Шаблон ansible-playbook может быть одного из следующих типов:

* [Task](#task)
* [Build](#build)
* [Deploy](#deploy)

### Task {#task}

Просто запускает указанные playbook’и с указанными параметрами.

Если вы собираетесь запускать шаблон через API с использованием функции *limit*, обязательно включите опцию *Ansible prompts: Limit*. Иначе limit, переданный в вызове API, будет проигнорирован. Для задачи, запущенной через API, это не приведёт к интерактивному запросу — задача выполнится без участия пользователя.

### Build {#build}

Этот тип шаблона следует использовать для создания [артефактов](https://en.wikipedia.org/wiki/Artifact\_\(software\_development\)). Начальную версию артефакта можно указать в параметре шаблона. Каждый запуск увеличивает версию артефакта.

![](/assets/template_new_build_ipad1.png)

Semaphore не поддерживает артефакты «из коробки», он предоставляет только версионирование задач. Создание артефакта вы должны реализовать самостоятельно. Как это сделать, читайте в статье [CI/CD](../../admin-guide/cicd).

### Deploy {#deploy}

Этот тип шаблона следует использовать для развёртывания артефактов на целевые серверы. Каждый шаблон `deploy` связан с шаблоном `build`.


Это позволяет развернуть на серверы конкретную версию артефакта.

## Параметры шаблона {#template-options}

### Расписание {#schedule}

Вы можете настроить запуск задачи по расписанию, указав cron-расписание в настройках шаблона. Формат cron-выражений описан в [документации](https://pkg.go.dev/github.com/robfig/cron/v3#hdr-CRON\_Expression\_Format).


#### Запуск задачи при появлении нового коммита в репозитории {#run-a-task-when-a-new-commit-is-added-to-the-repository}

Вы можете использовать cron, чтобы периодически проверять наличие новых коммитов в репозитории и запускать задачу при их появлении.

Например, у вас есть исходный код приложения в git-репозитории. Вы можете добавить его в **Repositories** и запускать задачу Build для новых коммитов.


### Tags, skip-tags и limit {#tags-skip-tags-and-limit}

Шаблоны поддерживают параметры CLI Ansible:

- `--tags`
- `--skip-tags`
- `--limit`

Их можно задать в шаблоне и переопределить при создании задачи. Если вы планируете передавать эти значения через API, убедитесь, что включены соответствующие подсказки.

### Требования Galaxy {#galaxy-requirements}

Перед запуском playbook Semaphore устанавливает роли и коллекции из файлов `requirements.yml`, найденных в каталоге playbook, в корне репозитория, а также в их подкаталогах `roles/` и `collections/`, с помощью `ansible-galaxy install --force`.

Чтобы не выполнять установку при каждом запуске, Semaphore сохраняет контрольную сумму каждого файла требований и повторяет установку только при изменении файла. Этим поведением управляют две опции шаблона в сворачиваемом разделе **Galaxy install options** (под **Ansible prompts**):

- **Skip Galaxy install** — вообще не запускать `ansible-galaxy`. Используйте эту опцию, если требования уже предустановлены в образе раннера.
- **Force Galaxy install** — всегда запускать `ansible-galaxy install --force`, игнорируя сохранённую контрольную сумму. Используйте эту опцию, если файл требований указывает на изменяющуюся цель (например, на ветку, а не на тег) и вы хотите получать последнюю версию при каждом запуске.

Опцию **Skip Galaxy install** можно вывести в форму запуска задачи, включив одноимённый флажок в разделе **Prompts** в нижней части этого блока. Если подсказка включена, значение, выбранное при запуске, переопределяет значение по умолчанию из шаблона.

Чтобы устанавливать коллекции со встроенного в Semaphore сервера Galaxy, включите **Use the Semaphore Galaxy server** <FeatureState feature="galaxy-server" />. Подробнее см. [Сервер Galaxy](/admin-guide/galaxy-server).

#### Дополнительные аргументы Galaxy {#galaxy-extra-args}

Поля **Role install args** и **Collection install args** (в сворачиваемом разделе **Galaxy install options** под **Ansible prompts**; по умолчанию свёрнут, а счётчик рядом с ним показывает, сколько настроек Galaxy изменено) добавляют флаги к `ansible-galaxy role install` и `ansible-galaxy collection install` соответственно. Они настраиваются по отдельности, поскольку эти подкоманды принимают разные флаги: например, `--pre` допустим только для коллекций.

Каждая запись — это один токен argv; значение можно указать либо внутри записи (`--timeout=60`), либо следующей записью (`--timeout`, `60`). Принимаются только следующие флаги:

| Область | Флаги |
|-------|-------|
| Оба | `-c`/`--ignore-certs`, `-f`/`--force`, `--force-with-deps`, `-i`/`--ignore-errors`, `-n`/`--no-deps`, `-s`/`--server <url>`, `--timeout <seconds>`, `-v`…`-vvvv`/`--verbose` |
| Только роли | `-g`/`--keep-scm-meta` |
| Только коллекции | `--pre`, `-U`/`--upgrade`, `--offline`, `--no-cache`, `--clear-response-cache`, `--disable-gpg-verify`, `--keyring <path>`, `--signature <url>`, `--required-valid-signature-count <n>`, `--ignore-signature-status-code(s) <code>` |

Всё остальное отклоняется при сохранении шаблона. В частности, `--token`/`--api-key` не допускаются, поскольку аргументы командной строки видны в списке процессов — задавайте учётные данные Galaxy через переменные окружения (например, `ANSIBLE_GALAXY_SERVER_<NAME>_TOKEN`) в группе переменных. Файл требований (`-r`) задаёт сам Semaphore, а пути установки (`-p`, `--roles-path`, `--collections-path`) сознательно не принимаются, чтобы шаблон не мог записывать файлы за пределами репозитория — вместо этого задавайте `roles_path`/`collections_path` в `ansible.cfg` либо через `ANSIBLE_ROLES_PATH`/`ANSIBLE_COLLECTIONS_PATH`.

### Параллелизм (`--forks` / `-f`) {#parallelism---forks---f}

Управляйте тем, к скольким хостам Ansible подключается параллельно, передав `--forks` или
`-f` в поле **Extra CLI arguments** шаблона. Аргументы должны быть корректным JSON —
используйте массив отдельных токенов:

```json
["--forks", "10"]
```

Краткая форма также поддерживается:

```json
["-f", "10"]
```

Если в шаблоне включена опция **Allow override arguments in task**, задача может
передать собственное значение forks во время запуска. Ansible получает аргументы и шаблона, и
задачи; побеждает последний `--forks` / `-f` в командной строке.

Если аргументы не являются корректным JSON, задача завершается с понятной ошибкой
валидации ещё до начала выполнения.

### Аутентификация {#authentication}

Аутентификация на хостах в playbook выполняется с помощью ссылок на пользователей из хранилища ключей в инвентаре. Пользователь для SSH определяется необязательным полем пользователя в элементе хранилища ключей.

### Несколько паролей Vault {#multiple-vault-passwords}

Вы можете привязать к шаблону несколько паролей Vault из хранилища ключей. Во время выполнения Ansible попытается выполнить расшифровку с использованием предоставленных паролей.

### Уровень подробности {#verbosity-level}

Вы можете настроить уровень подробности вывода Ansible для задачи (например, `-v`, `-vvv`) в форме шаблона или задачи, чтобы упростить диагностику.

## Проверка SSH-ключей хостов {#ssh-host-key-checking}

По умолчанию Semaphore запускает Ansible с выключенной проверкой SSH-ключей хостов: задача подключается к любой машине, которая отвечает по адресу из инвентаря, с любым ключом хоста. Новые хосты работают без подготовки, но задача не защищена от машины, которая выдаёт себя за один из ваших хостов. Чтобы Ansible отказывался подключаться к хосту с неизвестным или изменившимся ключом, включите проверку и дайте Semaphore файл `known_hosts` с ключами ваших хостов.

Раздел относится к задачам, которые выполняются на сервере или на раннере с локальным исполнителем. [Исполнители Docker и Kubernetes](/admin-guide/executors#limitations) ключи хостов не проверяют. Ключи git-серверов настраиваются отдельно: см. `ssh.strict_host_key_checking` и `ssh.known_hosts_file` в [справочнике по конфигурации](/reference/configuration#git).

### Включение проверки {#turn-host-key-checking-on}

Задайте процессу Ansible две переменные окружения:

| Переменная | Значение | Зачем |
| --- | --- | --- |
| `ANSIBLE_HOST_KEY_CHECKING` | `True` | Semaphore задаёт `False`, и тогда Ansible велит ssh принимать любой ключ. |
| `ANSIBLE_SSH_COMMON_ARGS` | `-o StrictHostKeyChecking=yes` | В официальных Docker-образах проверка выключена ещё и в системной конфигурации ssh. Эта опция её перекрывает. |

Нужны обе: только с одной из них задача по-прежнему подключается к хосту с неизвестным ключом.

Задать их можно в одном из двух мест:

- **Для всех проектов**: в `env_vars` конфигурационного файла сервера и каждого раннера.

  ```json
  {
    "env_vars": {
      "ANSIBLE_HOST_KEY_CHECKING": "True",
      "ANSIBLE_SSH_COMMON_ARGS": "-o StrictHostKeyChecking=yes"
    }
  }
  ```

  То же самое переменной окружения сервера или раннера:

  ```bash
  export SEMAPHORE_ENV_VARS='{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
  ```

- **Для одного шаблона**: на вкладке **Environment** [группы переменных](/user-guide/environment) шаблона.

:::warning
Группа переменных переопределяет `env_vars` (см. [как собирается окружение](/reference/task-environment#how-the-environment-is-built)). Любой, кто может редактировать группу переменных проекта, может снова выключить проверку для шаблонов, которые её используют.
:::

### Настройка known_hosts {#set-up-known-hosts}

ssh ищет ключ хоста в общесистемном файле `/etc/ssh/ssh_known_hosts`. Файл должен быть на сервере Semaphore и на каждом раннере, который выполняет задачи Ansible: в конфигурации высокой доступности — на каждом узле.

1. Соберите ключи хостов:

   ```bash
   ssh-keyscan -t ed25519 web1.example.com web2.example.com 10.0.0.15 > known_hosts
   ```

   Указывайте адрес, по которому подключается Ansible: значение `ansible_host` или имя хоста в инвентаре, если `ansible_host` не задан. Хосту, записанному в инвентаре по IP-адресу, нужна запись для IP-адреса. Для хоста с нестандартным SSH-портом добавьте `-p <порт>`; запись тогда получит вид `[host]:port`.

2. Проверьте ключи. `ssh-keyscan` берёт тот ключ, который вернула сеть, поэтому сравните отпечатки собранных ключей:

   ```bash
   ssh-keygen -lf known_hosts
   ```

   с отпечатком, который выведен на самом хосте, по каналу, которому вы доверяете (например, через его консоль):

   ```bash
   ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
   ```

3. Установите файл.

   - **Установка из пакета или бинарного файла**: скопируйте его в `/etc/ssh/ssh_known_hosts`, владелец `root`, права `644`. Пользователь, от которого работает Semaphore, может читать файл, но не может его менять, поэтому задача не добавит в него свой ключ.
   - **Docker**: смонтируйте файл в контейнер только для чтения.

     ```yaml
     services:
       semaphore:
         image: semaphoreui/semaphore:latest
         environment:
           SEMAPHORE_ENV_VARS: '{"ANSIBLE_HOST_KEY_CHECKING":"True","ANSIBLE_SSH_COMMON_ARGS":"-o StrictHostKeyChecking=yes"}'
         volumes:
           - ./known_hosts:/etc/ssh/ssh_known_hosts:ro
     ```

4. Запустите задачу и проверьте результат:

   | Ключ хоста | Результат |
   | --- | --- |
   | Есть в файле и совпадает | Задача выполняется как раньше. |
   | Нет в файле | Хост `UNREACHABLE`: `No ED25519 host key is known for <host> and you have requested strict checking.` |
   | Отличается от записи в файле | Хост `UNREACHABLE`: `WARNING: REMOTE HOST IDENTIFICATION HAS CHANGED!` |

### Поддержка known_hosts в актуальном состоянии {#keep-known-hosts-up-to-date}

- **Новый хост**: соберите и проверьте его ключ, как описано выше, и добавьте строку в файл.
- **Переустановленный хост или сменённый ключ**: удалите старую запись командой `ssh-keygen -R web1.example.com -f known_hosts`, затем добавьте новый ключ.
- **Много хостов или недолговечные хосты**: подпишите ключи хостов центром сертификации SSH и доверьтесь ему одной строкой вместо перечисления каждого хоста: `@cert-authority *.example.com ssh-ed25519 AAAA...`.

Обновляйте файл на сервере и на каждом раннере.

### Другой файл или доверие при первом подключении {#another-known-hosts-file}

Чтобы хранить ключи в другом файле, добавьте путь к нему в опции ssh:

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=yes -o UserKnownHostsFile=/etc/semaphore/known_hosts
```

Чтобы ssh запоминал ключ хоста при первом подключении и отклонял его, только если он позже изменится, используйте `accept-new` с файлом, в который может писать пользователь Semaphore и который переживает перезапуск (в Docker — файл на томе):

```
ANSIBLE_SSH_COMMON_ARGS=-o StrictHostKeyChecking=accept-new -o UserKnownHostsFile=/var/lib/semaphore/known_hosts
```

В этом режиме первое подключение к хосту не проверяется, а сервер и каждый раннер ведут свой файл.

:::note
В проекте, где используется [конфигурация хостов](/user-guide/host-config), Semaphore передаёт Ansible свои `--ssh-common-args`, и они заменяют `ANSIBLE_SSH_COMMON_ARGS`. Настройка с `/etc/ssh/ssh_known_hosts` продолжает работать: ssh тогда возвращается к поведению по умолчанию, при котором хост с неизвестным ключом тоже отклоняется. Для другого файла или `accept-new` задайте те же опции ещё и в `ANSIBLE_SSH_EXTRA_ARGS`.
:::
