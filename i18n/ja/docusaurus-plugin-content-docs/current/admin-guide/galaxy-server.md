---
title: Galaxy サーバー
description: Ansible コレクションを Semaphore に保管し、公開 Galaxy サーバーの停止中でもタスクがインストールできるようにする方法と、独自のコレクションをアップロードする方法。
sidebar_custom_props:
  edition: pro
---

# Galaxy サーバー <FeatureState feature="galaxy-server" />

Semaphore には Ansible コレクション用の Galaxy サーバーが組み込まれています。リクエストを公開 Galaxy サーバーに転送し、ダウンロードしたコレクションのコピーをすべて保存して、公開サーバーの停止中はそのコピーを提供します。管理者は独自のコレクションをアップロードすることもできます。

## 仕組み {#how-it-works}

テンプレートが Galaxy サーバーを使う場合、Semaphore は次の順序でコレクションを探します。

1. **アップロードされたバージョン。** 管理者がコレクションをアップロードしている場合、利用できるのはアップロードされたバージョンだけです。
2. **上流サーバー**。既定では `https://galaxy.ansible.com` です。Semaphore はタスクがダウンロードしたすべてのバージョンを保存します。
3. **キャッシュされたバージョン**。上流サーバーが応答しない場合に使われます。

アップロードされたコレクションは、同じ名前の公開バージョンをすべて隠します。公開サーバーに同じ名前でより新しいバージョンを公開しても、内部のコレクションを置き換えることはできません。

アーカイブは Semaphore のデータベースに保存されます。高可用性構成のすべてのノードが同じコレクションを提供し、データベースとそのバックアップはアーカイブのサイズ分だけ大きくなります。

## サーバーを有効にする {#turn-on}

Galaxy サーバーは既定で無効です。設定ファイルで有効にし、Semaphore を再起動します。

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

環境変数は `SEMAPHORE_GALAXY_ENABLED` です。高可用性構成では、すべてのノードで設定してください。

サーバーが無効の間、**Galaxy server** ページには有効にする方法だけが表示され、このサーバーを使うテンプレートのタスクは失敗します。以前にアップロードしたコレクションは保持されます。

## テンプレートで使用する {#use-in-a-template}

1. Ansible テンプレートを開き、編集ボタンをクリックします。
2. **Ansible options** で **Use the Semaphore Galaxy server** を選択し、テンプレートを保存します。

![Use the Semaphore Galaxy server オプションを選択した Ansible テンプレートのフォーム](/assets/galaxy-server-template.webp)

以後、このテンプレートのタスクは `requirements.yml` のコレクションを Semaphore からインストールします。このオプションは `ansible.cfg` の Galaxy サーバーを置き換えます。

## コレクションをアップロードする {#upload}

1. アーカイブを作成します。

   ```bash
   ansible-galaxy collection build
   ```

2. 左下の管理メニューを開き、**Galaxy server** を選択します。
3. **Upload collection** をクリックし、`.tar.gz` ファイルを選択します。アーカイブは 100 MB までです。

![アップロードされたコレクションとキャッシュされたコレクションが並ぶ Galaxy server ページ](/assets/galaxy-server-page.webp)

**Source** はバージョンの入手元を示します。**Uploaded** は管理者がアップロードしたもの、**Cached** は上流サーバーからコピーしたものです。アップロードしたバージョンを置き換えるには、先に削除してください。

Semaphore がインストールを再実行するのは、requirements ファイルまたはサーバーの選択が変わったときだけです。新しいバージョンをアップロードしたら、`requirements.yml` のバージョンを変更してください。

## バージョンを削除する {#delete}

行の末尾にある削除ボタンをクリックして確認します。タスクはこのバージョンを Semaphore からインストールできなくなります。ただし公開バージョンの場合は、タスクが必要とするときに Semaphore が再度ダウンロードします。コレクションのアップロード済みバージョンがなくなると、Semaphore は上流サーバーで探します。

## 上流サーバーを変更する {#upstream}

自社ネットワーク内など、別の Galaxy サーバーからコレクションを取得するには、設定ファイルにそのアドレスを指定します。

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

環境変数は `SEMAPHORE_GALAXY_UPSTREAM_URL` です。サーバーは Galaxy v3 API に対応し、サインインなしのダウンロードを許可している必要があります。

## キャッシュを制限する {#cache}

キャッシュされたバージョンがデータベースで使用する容量は最大 5 GB です。新しいバージョンが収まらない場合、Semaphore は最も長く使われていないものから削除します。上限を変更するには、設定ファイルにバイト単位で指定します。たとえば 10 GB の場合は次のとおりです。

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

環境変数は `SEMAPHORE_GALAXY_CACHE_MAX_BYTES` です。**Galaxy server** ページに、上限のうち使用中の容量が表示されます。

アップロードされたコレクションは容量に含まれず、削除されることもありません。過去 2 時間以内に使用されたバージョンも削除されません。空きがない場合でもタスクはコレクションを受け取りますが、Semaphore はコピーを保存しません。公開サーバーの停止中にタスクが必要とするすべてのバージョンが収まる上限を選んでください。

## 制限事項 {#limits}

- 提供されるのはコレクションだけです。ロールは引き続き通常のサーバーからインストールされます。
- 独自の `source` または Git アドレスを指定した要件は、引き続きそこからインストールされます。
- **Collection install args** に `--server` が含まれていると、タスクは失敗します。
- [Docker エグゼキューターと Kubernetes エグゼキューター](/admin-guide/executors) は `requirements.yml` をインストールしません。
- オプションを有効にする前にリモートランナーを更新してください。古いランナーはこのオプションを無視します。
- ランナーは `web_host` のアドレスに接続します。HTTP ではタスクのトークンが暗号化されずに送信されるため、HTTPS を使用してください。プライベート認証局を使う場合は `runner.connection.server_ca_cert_file` を設定します。`runner.connection.skip_tls_verify` はコレクションには適用されません。
- コレクションの署名は提供されません。

## 次のステップ {#whats-next}

- [Galaxy の requirements](/user-guide/apps/ansible#galaxy-requirements) — Semaphore がロールとコレクションをインストールする仕組み。
- [設定オプション](/reference/configuration#tasks) — 上流サーバーのオプション。
- [監査イベント](/reference/audit-events#system-and-audit) — コレクションのアップロードと削除のイベント。
