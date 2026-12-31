---
title: 任务环境变量
description: Semaphore 在任务进程（Ansible、Terraform、Bash、Python、PowerShell）中设置的所有环境变量，以及每个变量出现的条件。
---

# 任务环境变量

本页列出 Semaphore 为任务启动进程时放入其环境中的变量，这些进程包括 `ansible-playbook`、
`terraform` / `tofu` / `terragrunt`，以及 Bash、Python 或 PowerShell 解释器。
无论任务在服务器上运行还是在远程运行器上运行，本页内容都同样适用：
远程运行器会根据自身的进程和自身的配置文件构建相同的环境。
运行器的 Docker 和 Kubernetes 执行器有所不同，[单独列出](#container-executors)。

## 环境的构建方式 {#how-the-environment-is-built}

任务进程**不会**继承 Semaphore 服务器或运行器的环境。
Semaphore 按以下顺序组装环境；名称重复时，以最后一个值为准：

1. 服务器或运行器进程的 `PATH`，
   [`forwarded_env_vars`](/reference/configuration#tasks) 中列出并从该进程复制的变量，
   以及 [`env_vars`](/reference/configuration#tasks) 的值。参阅
   [应用环境](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc)。
2. `HOME`、`PWD`，以及用于 Ansible 的 [Ansible 默认值](#ansible)。
3. 任务的变量：模板[变量组](/user-guide/environment)的 **Environment**，
   变量组中类型为*环境变量*的机密，`SEMAPHORE_JWT`，
   目标为*环境变量*的[调查变量](/user-guide/task-templates/survey-vars#pass-variable-as-target)，
   然后是下文中各应用专属的变量和凭据变量。
4. 标识任务、工作流和模板类型的 `SEMAPHORE_*` 变量。

因此，变量组中的条目会覆盖 `env_vars`、`HOME`、`PWD` 和 Ansible 默认值
（重新开启 [SSH 主机密钥检查](/user-guide/apps/ansible#ssh-host-key-checking)就是利用这一点），
但不会覆盖 Semaphore 在它之后添加的变量。

## 所有任务 {#every-task}

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `PATH` | 服务器或运行器进程的 `PATH`。 | 始终 |
| `HOME` | 取决于 [`home_dir_mode`](/reference/configuration#paths-and-storage)：为 `template_dir`（默认）和 `user_home` 时，是服务器或运行器进程的 `HOME`；为 `project_home` 时，是项目目录 `<tmp_path>/project_<project id>`。 | 始终 |
| `PWD` | 进程的工作目录：仓库的检出目录。对于 Terraform、OpenTofu 和 Terragrunt，是模板在检出目录中指向的目录；对于 Ansible，如果模板设置了工作目录，则为该目录。 | 始终 |
| `SEMAPHORE_PROJECT_ID` | 项目的 ID。 | 始终 |
| `SEMAPHORE_TASK_ID` | 任务的 ID。 | 始终 |
| *变量组 → Environment* | **Environment** 选项卡中的每个键及其值。 | 模板设有变量组 |
| *变量组 → Secrets* | 每个类型为*环境变量*的机密，以其名称作为变量名。类型为*变量*的机密则作为额外变量或参数传递。 | 模板设有变量组 |
| *调查变量* | 以调查变量的名称作为变量名；多选值为 JSON 数组。 | 调查变量的目标为*环境变量* |
| `SEMAPHORE_JWT` | 由服务器签名的令牌；参阅 [JWT](/user-guide/task-templates/jwt)。 | 模板启用了 JWT 签发 |
| `SSH_AUTH_SOCK` | 持有清单 SSH 密钥的 SSH agent 的套接字。 | 清单使用 SSH 类型的访问密钥 |
| `GIT_TERMINAL_PROMPT` | `0`：git 会直接失败，而不是在终端上询问凭据。 | 项目设有[主机配置](/user-guide/host-config)映射 |
| `GIT_SSH_COMMAND` | 带有主机密钥选项和 `-F <generated config>` 的 `ssh`，使 git 用映射的凭据访问被映射的主机。 | 项目设有主机配置映射，并且已生成配置 |
| `GIT_CONFIG_PARAMETERS` | 针对被映射的 HTTP 主机的 `url.<with credential>.insteadOf=<url>` 重写规则。 | 项目设有会重写 URL 的主机配置映射 |

## 工作流 <FeatureState feature="workflows" /> {#workflows}

由工作流运行启动的任务还会收到：

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `SEMAPHORE_WORKFLOW_RUN_ID` | 工作流运行的 ID。 | 任务属于某次工作流运行 |
| `SEMAPHORE_WORKFLOW_ID` | 工作流的 ID。 | 任务属于某次工作流运行 |
| `SEMAPHORE_WORKFLOW_VERSION` | 工作流运行的版本。 | 该运行带有版本 |
| `SEMAPHORE_WORKFLOW_URL` | `<web_host>/project/<project id>/workflows/<workflow id>/runs/<run id>`。 | 已设置 `web_host` |
| `SEMAPHORE_OUTPUTS_FILE` | 任务写入其[输出](/user-guide/workflows#producing-outputs)的文件的路径。 | 任务属于某次工作流运行；Docker 和 Kubernetes 执行器不设置它 |
| `ANSIBLE_CALLBACK_PLUGINS` | 任务原本会得到的值（来自变量组或 `env_vars`，否则为 Ansible 的默认路径；在 `template_dir` 模式下还包含每个模板各自的 `.ansible`），再加上将 `set_stats` 转换为输出的回调插件所在的目录。 | 属于某次工作流运行的 Ansible 任务 |

## 构建与部署模板 {#build-and-deploy-templates}

当模板类型为 **Build** 或 **Deploy** 时设置，适用于所有应用：

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `SEMAPHORE_TASK_TYPE` | `build` 或 `deploy`。 | 模板类型不是 Task |
| `SEMAPHORE_TASK_INCOMING_VERSION` | 触发此任务的构建任务所生成的版本。 | 任务带有传入版本 |
| `SEMAPHORE_TASK_TARGET_VERSION` | 本次构建生成的版本。 | 构建模板 |

## Bash、Python 和 PowerShell 的任务详情 {#task-details}

Shell 类应用以 `SEMAPHORE_TASK_DETAILS_*` 变量的形式接收任务详情。
Ansible 则通过额外变量 `semaphore_vars.task_details` 获得相同的值（参阅
[构建与部署模板](/user-guide/task-templates/build-deploy#the-semaphore_vars-variable)）；
Terraform、OpenTofu 和 Terragrunt 两者都得不到。

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `SEMAPHORE_TASK_DETAILS_ID` | 任务的 ID。 | 始终 |
| `SEMAPHORE_TASK_DETAILS_MESSAGE` | 启动任务时输入的消息。 | 任务带有消息 |
| `SEMAPHORE_TASK_DETAILS_USERNAME` | 启动任务的用户的登录名。 | 任务由用户启动（而不是由计划任务或集成启动） |
| `SEMAPHORE_TASK_DETAILS_URL` | `<web_host>/project/<project id>/history?t=<task id>`。 | 已设置 `web_host` |
| `SEMAPHORE_TASK_DETAILS_COMMIT_HASH` | 为任务检出的提交的哈希值。 | 仓库检出带有提交 |
| `SEMAPHORE_TASK_DETAILS_COMMIT_MESSAGE` | 该提交的提交信息。 | 仓库检出带有提交 |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_ID` | 清单的 ID；模板没有清单时为 `0`。 | 始终 |
| `SEMAPHORE_TASK_DETAILS_INVENTORY_NAME` | 清单的名称。 | 模板设有清单 |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_ID` | 仓库的 ID。 | 始终 |
| `SEMAPHORE_TASK_DETAILS_REPOSITORY_NAME` | 仓库的名称。 | 始终 |
| `SEMAPHORE_TASK_DETAILS_TYPE` | `build` 或 `deploy`。 | 模板类型不是 Task |
| `SEMAPHORE_TASK_DETAILS_INCOMING_VERSION` | 与 `SEMAPHORE_TASK_INCOMING_VERSION` 相同。 | 任务带有传入版本 |
| `SEMAPHORE_TASK_DETAILS_TARGET_VERSION` | 与 `SEMAPHORE_TASK_TARGET_VERSION` 相同。 | 构建模板 |

这些值在设置之前会按 shell 规则加引号。仅由字母、数字和
`@ % + = : , . / -` 组成的值原样传入；其他任何值都会用单引号括起来，因此消息
`hello world` 传入时为 `'hello world'`，带有 `?` 的 URL 同样会带引号。
不可打印字符会被移除。如果你的脚本要比较该值而不是直接输出它，请先去掉引号。

`SEMAPHORE_TASK_TYPE`、`SEMAPHORE_TASK_INCOMING_VERSION` 和 `SEMAPHORE_TASK_TARGET_VERSION`
对所有应用都存在；它们的 `SEMAPHORE_TASK_DETAILS_*` 副本仅对 Shell 类应用存在。

## Terraform、OpenTofu 和 Terragrunt {#terraform}

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `TF_HTTP_ADDRESS` | `<web_host>/api/terraform/<alias>`：任务的状态在 Semaphore [HTTP 后端](/user-guide/apps/terraform/states)中的地址。别名为每个任务单独生成。 | 对这些应用始终存在 |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | 同一地址，用于锁定和解锁状态。 | 已启用 **覆盖后端设置** |

需要由 Terraform 作为输入变量读取的变量组机密和调查变量，其名称必须带有
`TF_VAR_` 前缀；参阅[变量组](/user-guide/environment#using-variable-groups---terraformopentofu)。

## Ansible {#ansible}

| 变量 | 值 | 出现条件 |
| --- | --- | --- |
| `PYTHONUNBUFFERED` | `1`，使输出一经写出就进入任务日志。 | 始终 |
| `ANSIBLE_FORCE_COLOR` | `True`，使日志在没有终端的情况下也保留颜色。 | 始终 |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`。如何开启检查，请参阅 [SSH 主机密钥检查](/user-guide/apps/ansible#ssh-host-key-checking)。 | 始终 |
| `ANSIBLE_HOME` | `<tmp_path>/project_<project id>/repository_<repository id>_template_<template id>_home/.ansible`，使并行任务不共用 `.ansible/`。 | `home_dir_mode` 为 `template_dir`（默认） |
| `ANSIBLE_CALLBACK_PLUGINS` | 参阅[工作流](#workflows)。 | 工作流运行中的 Ansible 任务 |

`ansible-galaxy` 安装仓库的依赖时，变量组中的变量也会导出给它。

## 容器执行器 <FeatureState feature="docker-executor" /> {#container-executors}

运行器的 Docker 和 Kubernetes 执行器在容器内启动应用，
容器看不到运行器的 `PATH`、`env_vars` 或 `forwarded_env_vars`。
容器会收到：

| 变量 | 值 |
| --- | --- |
| `HOME` | 容器的工作区挂载点。 |
| `ANSIBLE_FORCE_COLOR`, `PY_COLORS` | `True` 和 `1`：在没有终端的情况下输出彩色内容。 |
| `ANSIBLE_LOCAL_TEMP` | `<workspace>/.ansible/tmp`，用于 Ansible 任务。 |
| `ANSIBLE_HOST_KEY_CHECKING` | `False`，用于会安装 SSH 密钥的 Ansible 任务。 |
| `SEMAPHORE_PROJECT_ID`, `SEMAPHORE_TASK_ID`, `SEMAPHORE_WORKFLOW_*` | 与[所有任务](#every-task)和[工作流](#workflows)相同。 |
| `SEMAPHORE_TASK_TYPE`, `SEMAPHORE_TASK_INCOMING_VERSION`, `SEMAPHORE_TASK_TARGET_VERSION` | 与[构建与部署模板](#build-and-deploy-templates)相同。 |
| `SEMAPHORE_TASK_DETAILS_*` | 与 [Shell 类应用](#task-details)相同。 |
| `SEMAPHORE_JWT` | 与所有任务相同。 |
| `TF_HTTP_ADDRESS` | 与 [Terraform](#terraform) 相同。 |
| `TF_HTTP_LOCK_ADDRESS`, `TF_HTTP_UNLOCK_ADDRESS` | 与 [Terraform](#terraform) 相同。 |
| *变量组 → Environment*, *变量组 → Secrets* | 与所有任务相同。 |

不会设置 `SEMAPHORE_OUTPUTS_FILE`：这些执行器目前还不产生工作流输出。

## 相关页面 {#related-pages}

- [任务](/user-guide/tasks#environment-variables)：大多数脚本需要的变量，并附有示例。
- [构建与部署模板](/user-guide/task-templates/build-deploy)：版本和 `semaphore_vars`。
- [工作流](/user-guide/workflows#environment-variables)：输出和工作流变量。
- [JWT](/user-guide/task-templates/jwt)：用 `SEMAPHORE_JWT` 换取机密。
- [变量组](/user-guide/environment)和[调查变量](/user-guide/task-templates/survey-vars)：你自己定义的变量。
- [环境变量](/admin-guide/configuration/env-vars#application-environment-for-apps-ansible-terraform-etc)：`env_vars` 和 `forwarded_env_vars`。
