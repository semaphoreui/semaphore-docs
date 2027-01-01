# スケジュール

Semaphore のスケジュール機能を使うと、テンプレート（例: playbook の実行）を事前に定義した間隔で自動的に実行できます。この機能により、定期的なバックアップ、コンプライアンスチェック、システム更新など、日常的な自動化タスクを実現できます。

変更を有効にするには、変更後に Semaphore サービスを再起動してください。

[//]: # (## Setup and configuration)

## タイムゾーンの設定 {#timezone-configuration}

デフォルトでは、スケジュール機能は UTC タイムゾーンで動作します。ただし、ローカルのタイムゾーンや特定の要件に合わせてカスタマイズできます。

タイムゾーンは、設定ファイルを更新するか、環境変数を設定することで変更できます。

1. **設定ファイルを使用する場合**:  
    Semaphore の設定ファイルで `timezone` フィールドを追加または更新します。
    ```json
    {
      "schedule": {
        "timezone": "America/New_York"
      }
    }
    ```

2. **環境変数を使用する場合**:  
    `SEMAPHORE_SCHEDULE_TIMEZONE` 環境変数を設定します。
    ```bash
    export SEMAPHORE_SCHEDULE_TIMEZONE="America/New_York"
    ```

有効なタイムゾーン値の一覧については、[IANA タイムゾーンデータベース](https://www.iana.org/time-zones)を参照してください。

### スケジュール機能へのアクセス {#accessing-the-schedule-feature}

1. Semaphore の Web インターフェースにログインします
2. メインナビゲーションメニューの「スケジュール」タブに移動します
3. 右上の「新しいスケジュール」ボタンをクリックして、新しいスケジュールを作成します

![](/assets/schedule01.png)

### 新しいスケジュールの作成 {#creating-a-new-schedule}

新しいスケジュールを作成する際は、次のオプションを設定する必要があります。

| フィールド | 説明 |
|-------|-------------|
| 名前 | スケジュールされたタスクを表すわかりやすい名前 |
| テンプレート | 実行する特定のタスクテンプレート |
| タイミング | より柔軟に設定できる cron 形式、または一般的な間隔向けの組み込みオプションのいずれか |

![](/assets/schedule02.png) ![](/assets/schedule03.png)

### アラート {#alerts}

スケジュールはテンプレートのアラートを使うことも、別のプロジェクトアラートのセットを使うこともできるため、スケジュールで開始したタスクを手動実行とは別の場所に通知できます。[スケジュールのアラート](./alerts#schedule-alerts) を参照してください。

### cron 形式の構文 {#cron-format-syntax}

スケジュールでは、5 つのフィールドからなる標準の cron 構文を使用します。

```
┌─────── minute (0-59)
│ ┌────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌───── month (1-12)
│ │ │ │ ┌───── day of week (0-6) (Sunday=0)
│ │ │ │ │
│ │ │ │ │
* * * * *
```

例:
- `*/15 * * * *` - 15 分ごとに実行
- `0 2 * * *` - 毎日午前 2:00 に実行
- `0 0 * * 0` - 毎週日曜日の午前 0 時に実行
- `0 9 1 * *` - 毎月 1 日の午前 9:00 に実行

非常に便利な cron 式ジェネレーター: [https://crontab.guru/](https://crontab.guru/)

## ユースケース {#use-cases}

### システムメンテナンス {#system-maintenance}

```yaml
# Example playbook for system updates
---
- hosts: all
  become: yes
  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes

    - name: Upgrade all packages
      apt:
        upgrade: yes

    - name: Remove dependencies that are no longer required
      apt:
        autoremove: yes
```

この playbook を業務時間外に週 1 回実行するようスケジュールすると、システムを常に最新の状態に保てます。

### バックアップ操作 {#backup-operations}

さまざまな頻度でデータベースバックアップのスケジュールを作成します。
- 1 週間保持する日次バックアップ
- 1 か月保持する週次バックアップ
- 1 年保持する月次バックアップ

### コンプライアンスチェック {#compliance-checks}

システムがセキュリティ要件を満たしていることを確認するため、定期的なコンプライアンススキャンをスケジュールします。

```yaml
# Example compliance check playbook
---
- hosts: all
  tasks:
    - name: Run compliance checks
      script: /path/to/compliance_script.sh

    - name: Collect compliance reports
      fetch:
        src: /var/log/compliance-report.log
        dest: reports/{{ inventory_hostname }}/
        flat: yes
```

### 環境のプロビジョニングとクリーンアップ {#environment-provisioning-and-cleanup}

開発環境やテスト環境向けです。朝にクラウド環境の作成を、夕方に破棄をスケジュールすることで、コストを最適化できます。

## ベストプラクティス {#best-practices}

* 機能とタイミングの両方がわかる説明的な名前をスケジュールに付ける（例: "Weekly-Backup-Sunday-2AM"）
* リソースを大量に消費するタスクを同時に多数スケジュールしない
* 長時間実行されるスケジュールタスクが他のスケジュールに与える影響を考慮する
* 長い間隔の本番スケジュールを設定する前に、短い間隔でスケジュールをテストする
* スケジュールされたタスクの目的と期待される結果を文書化する
* スケジュール実行が実際に行われていることを監視する（下記参照）

### 実行漏れの検出 {#detect-missed-runs}

[アラート](./alerts#schedule-alerts) は実行されたタスクについて通知します。Semaphore サーバーが停止している場合や、スケジュールが誤って無効化された場合など、一度も開始されなかった実行は通知できません。これを検出するには、スケジュール間隔ごとに 1 回の ping を期待し、ping が遅れたときに通知するハートビート（デッドマンスイッチ）モニターへの呼び出しで playbook を終えます。[Healthchecks ping API](https://healthchecks.io/docs/http_api/) に対応したサービスであれば、Healthchecks.io、セルフホストの Healthchecks インスタンス、[Heartbell](https://heartbell.dev/) などが使えます。

```yaml
- name: Nightly backup
  hosts: db_servers
  any_errors_fatal: true   # stop before the ping if any host fails
  tasks:
    - name: Run the backup
      ansible.builtin.command: /usr/local/bin/backup.sh

- name: Report the run to the heartbeat monitor
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Ping the check
      ansible.builtin.uri:
        url: "{{ heartbeat_url }}"
        method: POST
        timeout: 10
      register: ping
      retries: 3
      delay: 5
      until: ping is succeeded
      no_log: true   # keep the ping URL out of the task log
```

`heartbeat_url`（例: `https://hc-ping.com/<uuid>`）は、平文の追加変数ではなく、テンプレートの[変数グループ](./environment)にシークレットとして保存してください。URL を知っている人は誰でも check に ping を送り、実行漏れを隠せてしまいます。インベントリグループが空でないことを確認してください。空の場合、最初の play はスキップされ、ping はそのまま送信されます。モニターの期間はスケジュールの cron 式に合わせて設定します。

---

## タスクのパラメーター {#task-parameters}

スケジュールからタスクにパラメーターを渡すことができます。テンプレートで必要なフィールドのプロンプトを有効にし、スケジュール設定でパラメーターの値を定義すると、各実行で目的の上書き値（例: ブランチ、変数、フラグ）が渡されます。
