---
title: 参考
description: 给出精确取值而非解释——配置选项、命令行和 REST API。
---

# 参考

本章面向你已经明确知道要什么、只需要精确的名称、类型或默认值的时刻。它尽量少作解释，
解释由各类指南负责。

这里有些页面**由 Semaphore 源码生成**，因此描述的是你正在运行的版本，
而不是某人当初写表格时的版本。它们的译文叠加在生成的英文页面之上：
新的选项或参数会同时出现在所有语言中，其说明在翻译完成之前保持英文。

## 本章内容 {#in-this-section}

| 页面 | 涵盖内容 |
|---|---|
| [配置选项](/reference/configuration) | `config.json` 的每一个键，及其环境变量、类型和默认值。自动生成。 |
| [审计事件](/reference/audit-events) | 审计事件格式，以及所有可用和计划中的事件。 |
| [任务环境变量](/reference/task-environment) | Semaphore 在任务进程中设置的所有变量（按应用），以及每个变量出现的条件。 |
| [CLI](/reference/cli) | `semaphore` 命令：每个命令组的作用、配置文件的查找方式，以及自动生成的全部命令和参数列表。 |
| [API](/reference/api) | 使用令牌认证并调用 REST 端点。 |

## 相关页面 {#related-pages}

指南会说明何时以及为何使用这里列出的内容：

- [配置](/admin-guide/configuration) — 如何提供这些选项，以及哪些选项最先需要关注。
- [管理员指南](/admin-guide) — 安装、加固和运维服务器。
- [用户指南](/user-guide) — 在项目内部开展工作。
