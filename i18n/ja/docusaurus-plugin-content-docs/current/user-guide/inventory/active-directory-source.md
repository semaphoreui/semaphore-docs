---
title: Active Directory からホストをインポートする
description: Active Directory ドメインのコンピューターアカウントから、管理インベントリにホストとグループを手動またはスケジュールで取り込みます。
sidebar_custom_props:
  edition: enterprise
---

# Active Directory からホストをインポートする <Enterprise />

Active Directory を[管理インベントリ](/user-guide/inventory#managed-inventory)のソースとして追加します。Semaphore はドメインのコンピューターアカウントを読み取り、インベントリのホストとグループをそれに合わせて保ちます。同期、スケジュール、インポートされたホストの動作は [Git からホストをインポートする](/user-guide/inventory/sources)と同じです。

## 始める前に {#before-you-begin}

- 管理インベントリ。
- TLS 証明書を持つドメインコントローラー。Semaphore は LDAPS または StartTLS で接続します。
- コンピューターアカウントを読み取れる通常のサービスアカウント。Protected Users グループのアカウントと gMSA アカウントは使えません。
- アカウントのパスワードを、**Login with password** タイプのキーとして Key Store に保存します。ユーザー名は `svc@corp.example.com` または `CORP\svc` の形式で書きます。

## ソースを追加する {#add-a-source}

1. 管理インベントリを開き、**Sources** タブを選びます。
2. **New source** をクリックし、メニューで **Active Directory** を選びます。
3. **Name** を入力し、次の項目を入力します。
   - **ドメインコントローラー**: 1 つ以上の名前。例: `dc01.corp.example.com`。必要ならポートを付けます: `dc01.corp.example.com:636`。
   - **アカウント**: サービスアカウントのキー。
   - **フォルダー**: 読み取るフォルダー。例: `OU=Servers,DC=corp,DC=example,DC=com`。空の場合はドメイン全体です。
   - **Windows サーバーへの接続**: WinRM (5985)、SSH、または**設定しない**。
4. **Check connection** をクリックすると、ソースが取り込むホストとグループの数を確認できます。何も保存されません。
5. **Sync** をクリックします。

**詳細設定**の項目:

- **暗号化**: LDAPS (636) または StartTLS (389)。
- **CA 証明書 (PEM)**: コントローラーの証明書に署名した証明書。空の場合はシステムの証明書を使います。
- **無効なコンピューターを含める**: 既定ではオフです。
- **フィルター**: LDAP フィルター。既定は `(objectCategory=computer)` です。
- **ホスト名属性**: 既定は `dNSHostName` です。
- **追加の属性**: ホスト変数にコピーする追加のフィールド。

## インベントリに表示されるもの {#what-appears}

- ホスト名は、コンピューターの DNS 名を小文字にしたものです。
- フォルダーのパスごとにグループができます。グループ名は、フォルダー名を `_` でつないで小文字にしたものです。例: `servers_web`。ホストは自分のフォルダーのグループに入ります。内側のフォルダーのグループは、外側のフォルダーのグループの中に入ります。
- 各ホストには変数 `ad_distinguished_name`、`ad_operating_system`、`ad_operating_system_version` が付きます。追加の属性は `ad_<名前>` として追加されます。
- Windows ホストには、選択に応じて接続変数が付きます。
  - WinRM: `ansible_connection: winrm`、`ansible_port: 5985`、`ansible_winrm_transport: ntlm`。
  - SSH: `ansible_connection: ssh` と `ansible_shell_type: cmd`。
  - **設定しない**: 接続変数は付きません。
- ソースはサーバーへのサインインに使うアカウントを設定しません。Ansible はインベントリの **User Credentials** からユーザー名とパスワードを取得します。WinRM の場合は、そこで **Login with password** タイプのキーを選びます。

## 補足 {#notes}

- ドメインコントローラーは、リストの順に試されます。前のものが応答しないと、次のものが使われます。
- 同期が「folder … had N computers and now has none」で失敗した場合、Semaphore は以前見えていたコンピューターを見つけられませんでした。そのフォルダーに対するアカウントの権限を確認するか、フォルダーをソースから外してください。インベントリは変わりません。コンピューターが本当になくなった場合は、ソースを削除してください。そのホストも一緒に削除されます。
- ドメインがユーザー名またはパスワードを拒否すると、アカウントがロックされないように、このソースのスケジュール同期は停止します。キーを修正してから **Sync** をクリックしてください。その後、スケジュールは再開します。

## トラブルシューティング {#troubleshooting}

同期のエラーは症状を示します。ドメインコントローラーの応答の全文はサーバーのログにあります。

| エラー | 対処 |
| --- | --- |
| `the account is not allowed to sign in` | アカウントに制限があります（Protected Users グループ、ログオン時間、許可されたコンピューターの一覧）。通常のサービスアカウントを使ってください。 |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | ドメインでアカウントを直してください。 |
| `the certificate is not trusted` | ドメインの証明機関のルート証明書を **CA certificate (PEM)** に貼り付けます。ドメインに参加しているマシンで `certutil -ca.cert root.cer` で保存し、`certutil -encode root.cer root.pem` で PEM に変換します。 |
| `the certificate is issued for …`, `the certificate has no IP address` | **Domain controllers** には、ドメイン名や IP アドレスではなく、ドメインコントローラーの完全な名前を入力してください。 |
| `the certificate has expired or is not valid yet` | ドメインコントローラーの証明書と Semaphore サーバーの時計を確認してください。 |
| `the domain controller does not accept TLS` | ドメインコントローラーに証明書がありません。インストールしてください。ソースは TLS でのみ動作します。 |
| `folder …: not found` | フォルダーのパスを確認してください。 |
| `no computers found` | フォルダー、フィルター、アカウントの権限を確認してください。コンピューターが本当になくなった場合は、ソースを削除してください。そのホストも一緒に削除されます。 |
| `folders … and … give one group …` | 2 つのフォルダーが同じグループ名になります（例: `Web Servers` と `Web_Servers`）。ドメインでどちらかの名前を変えるか、名前が重ならないフォルダーだけをソースに指定してください。 |
