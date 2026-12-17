---
title: 从 Active Directory 导入主机
description: 用 Active Directory 域的计算机账户中的主机和组填充托管清单，可手动同步，也可按计划同步。
sidebar_custom_props:
  edition: enterprise
---

# 从 Active Directory 导入主机 <Enterprise />

将 Active Directory 添加为[托管清单](/user-guide/inventory#managed-inventory)的源。Semaphore 读取域中的计算机账户，并使清单的主机和组与之保持一致。同步、计划和已导入主机的工作方式与[从 Git 导入主机](/user-guide/inventory/sources)中所述相同。

## 开始之前 {#before-you-begin}

- 一个托管清单。
- 带有 TLS 证书的域控制器。Semaphore 通过 LDAPS 或 StartTLS 连接。
- 一个可以读取计算机账户的普通服务账户。属于 Protected Users 组的账户和 gMSA 账户不可用。
- 账户密码以 **Login with password** 类型的密钥保存在 Key Store 中。用户名写成 `svc@corp.example.com` 或 `CORP\svc`。

## 添加源 {#add-a-source}

1. 打开托管清单，选择 **Sources** 选项卡。
2. 点击 **New source**，在菜单中选择 **Active Directory**。
3. 填写 **Name**，然后填写：
   - **域控制器**：一个或多个名称，例如 `dc01.corp.example.com`。需要时加上端口：`dc01.corp.example.com:636`。
   - **账户**：包含服务账户的密钥。
   - **文件夹**：要读取的文件夹，例如 `OU=Servers,DC=corp,DC=example,DC=com`。留空表示整个域。
   - **连接 Windows 服务器的方式**：WinRM (5985)、SSH 或**不设置**。
4. 点击 **Check connection**，查看此来源会带来多少主机和组。不会保存任何内容。
5. 点击 **Sync**。

在**高级**中：

- **加密**：LDAPS (636) 或 StartTLS (389)。
- **CA 证书 (PEM)**：签发控制器证书的证书。留空表示使用系统证书。
- **包含已禁用的计算机**：默认关闭。
- **筛选器**：LDAP 筛选器。默认是 `(objectCategory=computer)`。
- **主机名属性**：默认是 `dNSHostName`。
- **附加属性**：要复制到主机变量的更多字段。

## 清单中会出现什么 {#what-appears}

- 主机名是计算机的 DNS 名称，小写。
- 每个文件夹路径对应一个组。组名是用 `_` 连接的文件夹名，小写，例如 `servers_web`。主机属于自己所在文件夹的组。内层文件夹的组位于外层文件夹的组之内。
- 每个主机都有变量 `ad_distinguished_name`、`ad_operating_system` 和 `ad_operating_system_version`。每个附加属性会添加为 `ad_<名称>`。
- Windows 主机会按您的选择获得连接变量：
  - WinRM：`ansible_connection: winrm`、`ansible_port: 5985` 和 `ansible_winrm_transport: ntlm`。
  - SSH：`ansible_connection: ssh` 和 `ansible_shell_type: cmd`。
  - **不设置**：没有连接变量。
- 来源不设置登录服务器的账户。Ansible 从清单的 **User Credentials** 获取用户名和密码。使用 WinRM 时，请在那里选择 **Login with password** 类型的密钥。

## 说明 {#notes}

- 域控制器按列表顺序尝试。前一个没有响应时，使用下一个。
- 如果同步失败并提示 “folder … had N computers and now has none”，说明 Semaphore 没有看到之前能看到的计算机。请检查账户对该文件夹的权限，或从源中删除该文件夹。清单保持原样。如果这些计算机确实已经不存在，请删除此来源：它的主机会一并删除。
- 如果域拒绝了用户名或密码，该来源的定时同步会停止，以免账户被锁定。修正密钥后点击 **Sync**，之后定时同步会继续。

## 故障排查 {#troubleshooting}

同步错误只说明症状。域控制器的完整应答在服务器日志中。

| 错误 | 处理方法 |
| --- | --- |
| `the account is not allowed to sign in` | 账户受到限制：Protected Users 组、登录时间或允许的计算机列表。请使用普通的服务账户。 |
| `the account is disabled`, `the account is locked out`, `the account has expired`, `the password of the account has expired`, `the account must change its password` | 请在域中修正该账户。 |
| `the certificate is not trusted` | 将域证书颁发机构的根证书粘贴到 **CA certificate (PEM)**。在域内的机器上，`certutil -ca.cert root.cer` 可以保存它，`certutil -encode root.cer root.pem` 将它转换为 PEM。 |
| `the certificate is issued for …`, `the certificate has no IP address` | 在 **Domain controllers** 中填写域控制器的完整名称，而不是域名或 IP 地址。 |
| `the certificate has expired or is not valid yet` | 检查域控制器的证书和 Semaphore 服务器的时钟。 |
| `the domain controller does not accept TLS` | 域控制器没有证书。请安装证书：此来源只能通过 TLS 工作。 |
| `folder …: not found` | 检查文件夹的路径。 |
| `no computers found` | 检查文件夹、筛选器和账户的权限。如果这些计算机确实已经不存在，请删除此来源：它的主机会一并删除。 |
| `folders … and … give one group …` | 两个文件夹得到相同的组名，例如 `Web Servers` 和 `Web_Servers`。请在域中重命名其中一个，或者在来源中只填写名称不冲突的文件夹。 |
