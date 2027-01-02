---
title: タスクの環境変数
description: Semaphore がタスクのプロセス (Ansible、Terraform、Bash、Python、PowerShell) に設定するすべての環境変数と、それが設定される条件。
---

# タスクの環境変数

このページでは、Semaphore がタスクのために起動するプロセス (`ansible-playbook`、`terraform` / `tofu` / `terragrunt`、または Bash、Python、PowerShell のインタープリター) の環境に設定する変数を一覧にします。サーバー上で実行されるタスクにも、リモートランナーで実行されるタスクにも同じように当てはまります。リモートランナーは、自身のプロセスと自身の設定ファイルから同じ環境を組み立てます。ランナーの Docker エグゼキューターと Kubernetes エグゼキューターは動作が異なるため、[別に](#container-executors)まとめています。

## 環境が組み立てられる仕組み {#how-the-environment-is-built}

タスクのプロセスは、Semaphore のサーバーやランナーの環境を**引き継ぎません**。Semaphore は次の順序で環境を組み立てます。同じ名前が繰り返された場合は、最後の値が優先されます。

1. サーバーまたはランナーのプロセスの `PATH`、[`forwarded_env_vars`](/reference/configuration#tasks) に名前を挙げてそのプロセスからコピーされる変数、および [`env_vars`](/reference/configuration#tasks) の値。[アプリ用の環境変数](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc)を参照してください。
2. `HOME`、`PWD`、および Ansible の場合は [Ansible のデフォルト値](#ansible)。
3. タスクの変数: テンプレートの[変数グループ](/user-guide/environment)の**環境変数** (Environment)、種類が*環境変数*のシークレット、`SEMAPHORE_JWT`、ターゲットが*環境変数*の[サーベイ変数](/user-guide/task-templates/survey-vars#pass-variable-as-target)、続いて、以下に示すアプリ固有の変数と認証情報の変数。
4. タスク、ワークフロー、テンプレートの種類を識別する `SEMAPHORE_*` 変数。

したがって、変数グループの項目は `env_vars`、`HOME`、`PWD`、Ansible のデフォルト値を上書きします ([SSH ホストキーの検証](/user-guide/apps/ansible#ssh-host-key-checking)を再び有効にするときは、この仕組みを使います)。ただし、Semaphore がそのあとに追加する変数は上書きできません。

## すべてのタスク {#every-task}

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `PATH` | サーバーまたはランナーのプロセスの `PATH`。 | 常に |
| `HOME` | [`home_dir_mode`](/reference/configuration#paths-and-storage) によって決まります。`template_dir` (デフォルト) と `user_home` ではサーバーまたはランナーのプロセスの `HOME`、`project_home` ではプロジェクトのディレクトリ `<tmp_path>/project_<project id>` です。 | 常に |
| `PWD` | プロセスの作業ディレクトリ、つまりリポジトリのチェックアウト先。Terraform、OpenTofu、Terragrunt では、チェックアウト内でテンプレートが指しているディレクトリ。Ansible では、設定されていればテンプレートの作業ディレクトリ。 | 常に |
| `SEMAPHORE_PROJECT_ID` | プロジェクトの ID。 | 常に |
| `SEMAPHORE_TASK_ID` | タスクの ID。 | 常に |
| *変数グループ → 環境変数* | **環境変数** (Environment) タブのすべてのキーとその値。 | テンプレートに変数グループがある |
| *変数グループ → シークレット* | 種類が*環境変数*のすべてのシークレット。それぞれの名前で設定されます。種類が*変数*のシークレットは、代わりに追加変数または引数として渡されます。 | テンプレートに変数グループがある |
| *サーベイ変数* | サーベイ変数の名前で設定されます。複数選択の値は JSON 配列になります。 | ターゲットが*環境変数*のサーベイ変数 |
| `SEMAPHORE_JWT` | サーバーが署名したトークン。[JWT](/user-guide/task-templates/jwt) を参照してください。 | テンプレートで JWT の発行が有効 |
| `SSH_AUTH_SOCK` | インベントリの SSH キーを保持する SSH エージェントのソケット。 | インベントリが SSH タイプのアクセスキーを使用している |
| `GIT_TERMINAL_PROMPT` | `0`: git はターミナルで認証情報を尋ねる代わりに失敗します。 | プロジェクトに[ホスト設定](/user-guide/host-config)のマッピングがある |
| `GIT_SSH_COMMAND` | ホストキーのオプションと `-F <generated config>` を付けた `ssh`。これにより git は、マッピングされたホストにマッピングされた認証情報で接続します。 | プロジェクトにホスト設定のマッピングがあり、設定ファイルが生成された |
| `GIT_CONFIG_PARAMETERS` | マッピングされた HTTP ホスト向けの `url.<with credential>.insteadOf=<url>` による書き換え。 | プロジェクトに URL を書き換えるホスト設定のマッピングがある |

## ワークフロー <FeatureState feature="workflows" /> {#workflows}

ワークフローの実行によって開始されたタスクは、さらに次の変数を受け取ります。

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | ワークフローの実行の ID。 | タスクがワークフローの実行に属している |
| `SEMAPHORE_WORKFLOW_ID` | ワークフローの ID。 | タスクがワークフローの実行に属している |
| `SEMAPHORE_WORKFLOW_VERSION` | ワークフローの実行のバージョン。 | 実行にバージョンがある |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`。 | `web_host` が設定されている |
| `SEMAPHORE_OUTPUTS_FILE` | タスクが[出力](/user-guide/workflows#producing-outputs)を書き込むファイルのパス。 | タスクがワークフローの実行に属している。Docker エグゼキューターと Kubernetes エグゼキューターでは設定されません |
| `ANSIBLE_CALLBACK_PLUGINS` | タスクが本来持つはずだった値 (変数グループまたは `env_vars` の値、なければ Ansible のデフォルトパス。`template_dir` モードではテンプレートごとの `.ansible` を含みます) に、`set_stats` を出力に変換するコールバックプラグインのディレクトリを加えたもの。 | ワークフローの実行に属する Ansible タスク |

## ビルドテンプレートとデプロイテンプレート {#build-and-deploy-templates}

テンプレートの種類が**ビルド**または**デプロイ**の場合に、すべてのアプリで設定されます。

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` または `deploy`。 | テンプレートの種類がタスクではない |
| `SEMAPHORE_TASK_INCOMING_VERSION` | このタスクをトリガーしたビルドタスクが生成したバージョン。 | タスクに受け取るバージョンがある |
| `SEMAPHORE_TASK_TARGET_VERSION` | このビルドが生成するバージョン。 | ビルドテンプレート |

## Bash、Python、PowerShell 向けのタスクの詳細 {#task-details}

シェル系のアプリは、タスクの詳細を `SEMAPHORE_TASK_DETAILS_*` 変数として受け取ります。Ansible は代わりに、同じ値を追加変数 `semaphore_vars.task_details` として受け取ります ([ビルド・デプロイテンプレート](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable)を参照)。Terraform、OpenTofu、Terragrunt はどちらも受け取りません。

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | タスクの ID。 | 常に |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | タスクの開始時に入力されたメッセージ。 | タスクにメッセージがある |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | タスクを開始したユーザーのログイン名。 | タスクがユーザーによって開始された (スケジュールやインテグレーションによる開始ではない) |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`。 | `web_host` が設定されている |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | タスクのためにチェックアウトされたコミットのハッシュ。 | リポジトリのチェックアウトにコミットがある |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | そのコミットのメッセージ。 | リポジトリのチェックアウトにコミットがある |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | インベントリの ID。テンプレートにインベントリがない場合は `0`。 | 常に |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | インベントリの名前。 | テンプレートにインベントリがある |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | リポジトリの ID。 | 常に |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | リポジトリの名前。 | 常に |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` または `deploy`。 | テンプレートの種類がタスクではない |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | `SEMAPHORE_TASK_INCOMING_VERSION` と同じ。 | タスクに受け取るバージョンがある |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | `SEMAPHORE_TASK_TARGET_VERSION` と同じ。 | ビルドテンプレート |

値は、設定される前にシェル向けにクォートされます。英字、数字、および `@ % + = : , . / -` だけで構成される値はそのまま渡されます。それ以外の値はシングルクォートで囲まれるため、メッセージ `hello world` は `'hello world'` として渡され、`?` を含む URL もクォートされた形で渡されます。印字できない文字は取り除かれます。スクリプトで値を出力するのではなく比較する場合は、クォートを取り除いてください。

`SEMAPHORE_TASK_TYPE`、`SEMAPHORE_TASK_INCOMING_VERSION`、`SEMAPHORE_TASK_TARGET_VERSION` はすべてのアプリで設定されますが、それらの `SEMAPHORE_TASK_DETAILS_*` 版はシェル系のアプリでのみ設定されます。

## Terraform、OpenTofu、Terragrunt {#terraform}

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`: Semaphore の [HTTP バックエンド](/user-guide/apps/terraform/states)におけるタスクの state のアドレス。エイリアスはタスクごとに生成されます。 | これらのアプリでは常に |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | 同じアドレス。state のロックとロック解除に使われます。 | **バックエンド設定を上書き** が有効 |

Terraform が入力変数として読み込む必要がある変数グループのシークレットとサーベイ変数は、名前に `TF_VAR_` プレフィックスを付ける必要があります。[変数グループ](/user-guide/environment#using-variable-groups---terraformopentofu)を参照してください。

## Ansible {#ansible}

| 変数 | 値 | 設定される条件 |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`。出力が書き込まれると同時にタスクログに届くようにします。 | 常に |
| `ANSIBLE_FORCE_COLOR` | `True`。ターミナルがなくてもログの色が保たれるようにします。 | 常に |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`。検証を有効にする方法は [SSH ホストキーの検証](/user-guide/apps/ansible#ssh-host-key-checking)を参照してください。 | 常に |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`。並列に実行されるタスクが `.ansible/` を共有しないようにします。 | `home_dir_mode` が `template_dir` (デフォルト) |
| `ANSIBLE_CALLBACK_PLUGINS` | [ワークフロー](#workflows)を参照してください。 | ワークフローの実行に属する Ansible タスク |

変数グループの変数は、`ansible-galaxy` がリポジトリの requirements をインストールする際にもエクスポートされます。

## コンテナーエグゼキューター <FeatureState feature="docker-executor" /> {#container-executors}

ランナーの Docker エグゼキューターと Kubernetes エグゼキューターは、アプリをコンテナー内で起動します。コンテナーからは、ランナーの `PATH`、`env_vars`、`forwarded_env_vars` は見えません。コンテナーは次の変数を受け取ります。

| 変数 | 値 |
| --- | --- |
| `HOME` | コンテナーのワークスペースのマウント先。 |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` と `1`: ターミナルがなくても色付きで出力されます。 |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`。Ansible タスクの場合。 |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`。SSH キーをインストールする Ansible タスクの場合。 |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | [すべてのタスク](#every-task)および[ワークフロー](#workflows)と同じ。 |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | [ビルドテンプレートとデプロイテンプレート](#build-and-deploy-templates)と同じ。 |
| `SEMAPHORE_TASK_DETAILS_*` | [シェル系のアプリ](#task-details)と同じ。 |
| `SEMAPHORE_JWT` | すべてのタスクと同じ。 |
| `TF_HTTP_ADDRESS` | [Terraform](#terraform) と同じ。 |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | [Terraform](#terraform) と同じ。 |
| *変数グループ → 環境変数*, *変数グループ → シークレット* | すべてのタスクと同じ。 |

`SEMAPHORE_OUTPUTS_FILE` は設定されません。これらのエグゼキューターは、まだワークフローの出力を生成しません。

## 関連ページ {#related-pages}

- [タスク](/user-guide/tasks#environment-variables): ほとんどのスクリプトで必要になる変数と、その使用例。
- [ビルド・デプロイテンプレート](/user-guide/task-templates/build-deploy): バージョンと `semaphore_vars`。
- [ワークフロー](/user-guide/workflows#environment-variables): 出力とワークフローの変数。
- [JWT](/user-guide/task-templates/jwt): `SEMAPHORE_JWT` をシークレットと交換する方法。
- [変数グループ](/user-guide/environment)と[サーベイ変数](/user-guide/task-templates/survey-vars): 自分で定義する変数。
- [環境変数](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc): `env_vars` と `forwarded_env_vars`。
