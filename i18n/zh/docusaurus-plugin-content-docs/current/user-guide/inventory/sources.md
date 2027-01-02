---
title: 从 Git 导入主机
description: 从 Git 仓库中的 Ansible 清单文件向托管清单导入主机、组和变量，并使其与该文件保持一致。
---

# 从 Git 导入主机

如果您的主机已经在 Ansible 清单文件中描述，请将该文件添加为[托管清单](/user-guide/inventory#managed-inventory)的源。Semaphore 会读取该文件，并使清单中的主机、组和变量与其保持一致，无需手动复制。

要从 Active Directory 读取主机，请参阅[从 Active Directory 导入主机](/user-guide/inventory/active-directory-source)。从 NetBox 读取请参阅[从 NetBox 导入主机](/user-guide/inventory/netbox-source)。

## 开始之前 {#before-you-begin}

- 一个托管清单，以及项目中包含清单文件的仓库。将使用该仓库的分支和访问密钥。
- Semaphore 服务器上已安装 Ansible。官方 Docker 镜像已包含它。
- 服务器可以访问该仓库。

## 添加源 {#add-a-source}

1. 打开托管清单，选择 **Sources** 选项卡。
2. 点击 **New source**。
3. 填写 **Name**、**Repository** 和 **Path**。路径是仓库中的清单文件，例如 `inventory/prod.yml`，也可以是包含清单文件的目录。
4. 点击 **Sync**。

源的卡片先显示 **Syncing…**，然后显示 **Success** 或 **Failed**。同步成功后，卡片显示添加、更改和删除的主机和组的数量。同步失败后，卡片显示错误，清单保持原样。

## Sync 做什么 {#what-sync-does}

- 使主机、组、组成员和变量与文件一致，并删除文件中已不存在的内容。修改文件后请再次运行。
- 不会触及手动创建的主机和组，也不会触及其他源的主机和组。如果文件中有一个手动主机或组已使用的名称，该源会接管它，其变量来自文件。由其他源拥有的名称会被跳过。
- `all` 组的变量显示在 **Variables** 选项卡中，位于带有源名称的只读区块里。 如果只有这些变量发生变化，卡片会显示 **variables changed**。

## 按计划同步 {#schedule}

要在不点击 **Sync** 的情况下让清单保持最新，请编辑来源，打开 **Sync on a schedule**，并以分钟为单位设置 **Interval**。

- 上一次同步结束后经过该间隔，下一次同步会在一分钟内开始。手动同步会重新开始计时。
- 失败的同步不会更改任何内容，并会在间隔之后重试。
- 更改了清单的计划同步会以系统为操作者写入审计日志。
- 要暂停计划，请取消勾选该复选框。间隔会保留。

## 在任务之前同步 {#sync-before-a-task}

要确保任务基于最新的主机运行，请从[工作流](/user-guide/workflows#sync-inventory-nodes)启动它，并在任务之前放置一个 **Sync inventory** 节点。只有在清单的每个源都同步完成后，任务才会启动。如果某个源失败，任务不会启动。

## 已导入的主机和组 {#imported}

在已导入主机或组的名称下方，可以看到其源的名称。手动创建的没有标注，您可以按 **Source** 筛选列表。

不能重命名或删除已导入的主机或组，也不能更改其变量。请修改文件并点击 **Sync**。您仍然可以启用或停用已导入的主机、编辑其描述，并将其添加到手动组。

如果在您编辑手动主机时同步接管了它，保存会被拒绝，并提示“owner changed, reload and retry”。请重新加载页面。

## 限制 {#limits}

- 只读取静态 YAML 和 INI 文件。清单脚本和插件配置文件不会被运行。
- 如果目录中有任何文件无法作为清单读取，同步会失败，并且不会更改任何内容。
- 完全由 Ansible Vault 加密的文件会导致同步失败。使用 `!vault` 内联加密的值可以正常使用。
- Semaphore 不接受的名称（例如带冒号的主机名）会被跳过。卡片会显示数量和名称。
- 包含指向仓库外部的符号链接的仓库不能作为源。
- 删除源时，其主机和组也会一并删除。手动主机会保留。
