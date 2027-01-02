---
title: 从 NetBox 导入主机
description: 用 NetBox 中的设备和虚拟机填充托管清单,按站点、角色等字段生成组,可手动或按计划执行。
sidebar_custom_props:
  edition: enterprise
---

# 从 NetBox 导入主机 <Enterprise />

将 NetBox 添加为[托管清单](/user-guide/inventory#managed-inventory)的来源。Semaphore 读取 NetBox 的设备和虚拟机,并使清单的主机和组与之保持一致。同步、计划和导入的主机的工作方式见[从 Git 导入主机](/user-guide/inventory/sources)。

## 开始之前 {#before-you-begin}

- 一个托管清单。
- NetBox 的地址,例如 `https://netbox.example.com`。
- 具有读取权限的 API 令牌。只读令牌即可。
- 令牌保存在 Key Store 中,类型为**字符串**的密钥。

## 添加来源 {#add-a-source}

1. 打开托管清单,选择 **Sources** 选项卡。
2. 点击 **New source**,在菜单中选择 **NetBox**。
3. 填写 **Name**,然后填写:
   - **NetBox 地址**: NetBox 的地址。
   - **令牌**: 保存令牌的密钥。
   - **获取内容**: **设备和虚拟机**, **仅设备**, 或 **仅虚拟机**.
   - **筛选**: 缩小主机范围的条件,例如 `status` = `active`。使用 NetBox API 的参数。
   - **分组依据**: 用来生成组的字段,例如 `site` 和 `role`。
4. 点击 **Check connection**,查看来源将带来多少主机和组。不会保存任何内容。
5. 点击 **Sync**。

在**高级**中,可以关闭**验证证书**,选择**连接地址**(主地址或带外地址),从其他字段获取**主机名**,用记录的字段添加**自定义变量**,并打开**不带前缀的组名**,得到 `router` 而不是 `role_router`。如果 NetBox 的证书由内部证书颁发机构签发,请把该机构的证书粘贴到**CA 证书 (PEM)**。

## 清单中会出现什么 {#what-appears}

- 主机名是记录的名称。没有名称的记录得到 `device_<id>`。名称中的空格、逗号、括号和冒号会变成 `_`。
- 名称相同的记录全部被跳过。它们列在来源的卡片上。
- 主机会得到带有连接地址的 `ansible_host`,以及 `status`、`tags`、`custom_fields` 等变量。
- **分组依据**中有 `site` 时,变量 `site: dc1` 生成组 `site_dc1`。选中**复数名称**后,变量为 `sites: [dc1]`,组为 `sites_dc1`。
- 如果不同站点中存在同名的位置,它们的主机会进入同一个组,该组不会放在站点组之内。区域和站点组也是如此。

## 故障排除 {#troubleshooting}

同步或 **Check connection** 的错误会指出症状。清单保持原样。

| 错误 | 检查什么 |
| --- | --- |
| `NetBox refused the token` | 令牌错误、已过期或已被禁用。 |
| `the token cannot read <part>` | 给令牌读取 NetBox 该部分(例如集群)的权限。 |
| `NetBox has no filter "<name>" for devices` | 检查**筛选**中参数的拼写。同样的文本带 `for virtual machines` 表示该参数只存在于设备。 |
| `no host has the field "<path>"` | 检查**分组依据**、**主机名**或**自定义变量**中的字段路径。 |
| `NetBox answered with <n> of <total> devices` | NetBox 没有返回全部记录。检查 NetBox 的负载和日志,然后重新同步。 |
| `no hosts found` | 检查**筛选**和令牌的权限。来源的主机仍保留在清单中。 |
| `the token of the source must be a string key` | 在**令牌**中选择类型为**字符串**的密钥。 |
