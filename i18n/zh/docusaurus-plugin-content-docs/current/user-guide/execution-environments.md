---
title: 执行环境
description: 只需定义一次容器镜像及其拉取策略和镜像仓库凭据，即可在 Docker 和 Kubernetes 运行器上用它运行任务模板。
---

# 执行环境 <FeatureState feature="execution-environments" />

执行环境是一个容器镜像，其中包含任务所需的工具：特定版本的 Ansible、集合、Terraform 二进制文件、系统软件包。你在项目中将镜像连同其拉取策略和镜像仓库凭据定义一次，然后在任意模板中选择它。

执行环境适用于使用 [Docker 或 Kubernetes 执行器](/admin-guide/executors)的运行器。带有执行环境的任务绝不会在服务器或使用 local 执行器的运行器上运行：如果没有合适的运行器，任务会失败，并提示缺少什么。

## 创建执行环境 {#create-an-environment}

在项目菜单中打开 **Execution Environments**，然后点击 **New Environment**。所需权限与[密钥库](/user-guide/key-store)相同。

| 字段 | 说明 |
|---|---|
| **Name** | 在项目中唯一。 |
| **Image** | 完整的镜像引用，例如 `quay.io/ansible/awx-ee:24.6.1`。建议使用版本标签或摘要而不是 `latest`，以便运行结果可复现。 |
| **Pull policy** | **Always**、**If not present**、**Never** 或 **As set on the runner**。在 Docker 上，运行器配置中的 `always` 或 `never` 优先于执行环境。 |
| **Registry credential** | 用于私有镜像的 **Login with password** 类型的密钥。公共镜像留空即可。 |

## 选择模板的执行环境 {#choose-the-environment-of-a-template}

[任务模板](/user-guide/task-templates)的 **Execution environment** 字段提供以下选项：

- **Default**：在[项目设置](/user-guide/projects/settings)中设为 **Default execution environment** 的环境（如果已设置）。AI 智能体模板不使用默认环境，因为智能体需要镜像中有自己的命令。
- **Do not use**：即使项目设置了默认环境，任务也按运行器的配置运行。
- 项目中的某个执行环境。

任务在创建时会记录名称、镜像和拉取策略，因此编辑执行环境不会改变已有的任务。当有模板正在使用某个执行环境，或它是项目的默认环境时，无法将其删除。

## 私有镜像仓库 {#private-registries}

凭据在服务器上解密，并且只随该环境的任务发送给运行器。在 Docker 上，它用于拉取本身。在 Kubernetes 上，运行器会创建一个临时的拉取 Secret，并在任务结束后删除。密码不会写入任务日志。

:::warning
Docker 主机上已有的镜像会被所有使用 **If not present** 的执行环境直接使用，不检查凭据，其他项目中的执行环境也是如此。在多个项目共享的运行器上，请在运行器的配置中将拉取策略设为 `always`。
:::

## 从 Executor image 字段升级 {#upgrade-from-the-executor-image-field}

早期版本将镜像保存在模板的 **Executor image** 字段中。升级会为项目中每个唯一的镜像创建一个执行环境，并将模板关联到它；该字段会从界面和 API 中移除。以前，在服务器或 local 运行器上运行的带镜像的模板会忽略该字段；现在其任务会失败。升级时的服务器日志会列出每个被转换的模板：对于需要继续在主机上运行的模板，请选择 **Do not use**。

开源版无法在容器中运行任务。从 Pro 迁移到开源版后，带有执行环境的任务会失败，而不会在主机上运行：请在相应模板中选择 **Do not use**，并在项目设置中清空 **Default execution environment**。
