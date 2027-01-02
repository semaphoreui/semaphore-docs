---
title: Galaxy 服务器
description: 将 Ansible 集合保存在 Semaphore 中，使任务在公共 Galaxy 服务器不可用时仍能安装，并上传你自己的集合。
sidebar_custom_props:
  edition: pro
---

# Galaxy 服务器 <FeatureState feature="galaxy-server" />

Semaphore 内置了用于 Ansible 集合的 Galaxy 服务器。它将请求转发到公共 Galaxy 服务器，保存每个已下载集合的副本，并在公共服务器不可用时提供该副本。管理员还可以上传自己的集合。

## 工作原理 {#how-it-works}

当模板使用 Galaxy 服务器时，Semaphore 按以下顺序查找集合：

1. **已上传的版本。** 如果管理员上传了该集合，则只有已上传的版本可用。
2. **上游服务器**，默认为 `https://galaxy.ansible.com`。Semaphore 会保存任务下载的每个版本。
3. **已缓存的版本**，在上游服务器无响应时使用。

已上传的集合会隐藏同名的所有公共版本。任何人都无法通过在公共服务器上以相同名称发布更高版本来替换你的内部集合。

归档文件存储在 Semaphore 数据库中。高可用部署的所有节点都提供相同的集合，数据库及其备份会随归档文件的大小而增长。

## 启用服务器 {#turn-on}

Galaxy 服务器默认处于关闭状态。请在配置文件中启用它，然后重启 Semaphore：

```json
{
  "galaxy": {
    "enabled": true
  }
}
```

对应的环境变量是 `SEMAPHORE_GALAXY_ENABLED`。在高可用部署中，请在每个节点上设置。

服务器关闭时，**Galaxy server** 页面仅显示启用方法，使用该服务器的模板的任务会失败。之前上传的集合会保留。

## 在模板中使用 {#use-in-a-template}

1. 打开一个 Ansible 模板，点击编辑按钮。
2. 在 **Ansible options** 下选择 **Use the Semaphore Galaxy server**，然后保存模板。

![已选择 Use the Semaphore Galaxy server 选项的 Ansible 模板表单](/assets/galaxy-server-template.webp)

此模板的任务现在从 Semaphore 安装 `requirements.yml` 中的集合。该选项会替换 `ansible.cfg` 中的 Galaxy 服务器。

## 上传集合 {#upload}

1. 构建归档文件：

   ```bash
   ansible-galaxy collection build
   ```

2. 打开左下角的管理员菜单，选择 **Galaxy server**。
3. 点击 **Upload collection** 并选择 `.tar.gz` 文件。归档文件最大为 100 MB。

![包含已上传集合和已缓存集合的 Galaxy server 页面](/assets/galaxy-server-page.webp)

**Source** 显示版本的来源：**Uploaded** 由管理员上传，**Cached** 从上游服务器复制。要替换已上传的版本，请先将其删除。

只有当依赖文件或服务器的选择发生变化时，Semaphore 才会重新安装。上传新版本后，请修改 `requirements.yml` 中的版本。

## 删除版本 {#delete}

点击行末的删除按钮并确认。任务将无法再从 Semaphore 安装该版本；但如果是公共版本，Semaphore 会在任务需要时重新下载。当某个集合不再有已上传的版本时，Semaphore 会在上游服务器上查找它。

## 更改上游服务器 {#upstream}

要从其他 Galaxy 服务器（例如你自己网络中的服务器）获取集合，请在配置文件中设置其地址：

```json
{
  "galaxy": {
    "enabled": true,
    "upstream_url": "https://hub.example.com"
  }
}
```

对应的环境变量是 `SEMAPHORE_GALAXY_UPSTREAM_URL`。该服务器必须支持 Galaxy v3 API，并允许无需登录即可下载。

## 限制缓存 {#cache}

已缓存的版本在数据库中最多占用 5 GB。当新版本放不下时，Semaphore 会删除最久未使用的版本。要更改上限，请在配置文件中以字节为单位进行设置，例如 10 GB：

```json
{
  "galaxy": {
    "enabled": true,
    "cache_max_bytes": 10737418240
  }
}
```

对应的环境变量是 `SEMAPHORE_GALAXY_CACHE_MAX_BYTES`。**Galaxy server** 页面会显示上限的已用量。

上传的集合不计入上限，也永远不会被删除。最近两小时内使用过的版本同样不会被删除。如果空间不足，任务仍会获得该集合，但 Semaphore 不会保留副本。请选择一个足以容纳公共服务器不可用期间任务所需全部版本的上限。

## 限制 {#limits}

- 仅提供集合。角色仍从其常用服务器安装。
- 带有自己的 `source` 或 Git 地址的依赖仍从该处安装。
- 如果 **Collection install args** 包含 `--server`，任务会失败。
- [Docker 和 Kubernetes 执行器](/admin-guide/executors)不会安装 `requirements.yml`。
- 启用该选项前请先更新远程运行器：旧版本会忽略它。
- 运行器连接到 `web_host` 中的地址。请使用 HTTPS，因为通过 HTTP 发送的任务令牌未加密。如使用私有证书颁发机构，请设置 `runner.connection.server_ca_cert_file`。`runner.connection.skip_tls_verify` 不适用于集合。
- 不提供集合签名。

## 下一步 {#whats-next}

- [Galaxy 依赖](/user-guide/apps/ansible#galaxy-requirements) — Semaphore 如何安装角色和集合。
- [配置选项](/reference/configuration#tasks) — 上游服务器选项。
- [审计事件](/reference/audit-events#system-and-audit) — 上传和删除集合的事件。
