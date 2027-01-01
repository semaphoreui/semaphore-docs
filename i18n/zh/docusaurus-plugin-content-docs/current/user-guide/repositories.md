import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

# 仓库

仓库（Repository）是存放和管理 Ansible 内容（如 playbook 和 role）的地方。

![仓库列表](/assets/repositories-list.webp)

列表显示名称、带分支的 Git URL，以及用于认证的密钥。

Semaphore 支持以下类型的仓库：
  * 本地文件系统（`/path/to/the/repo`）
  * 本地 Git 仓库（`file://`）
  * 通过 HTTPS（`https://`）、SSH（`ssh://` 或简写形式 `git@host:org/repo.git`）访问的远程 Git 仓库
  * 支持 `git://` 协议，但出于安全原因不推荐使用。

所有任务模板（Task Templates）都需要一个仓库才能运行。

## 认证 {#authentication}
如果你使用的远程仓库需要认证，需要在 Semaphore 的**密钥库（Key Store）**分区中配置密钥。

对于使用 SSH 的远程仓库，你需要在**密钥库**中使用你的 SSH 密钥。

对于使用 HTTPS 的远程仓库，请使用 **密码登录** 类型的密钥，或保存个人访问令牌（PAT）的 **字符串** 类型的密钥。Semaphore 会将 **字符串** 密钥作为用户 `oauth2` 的密码发送，GitHub、GitLab、Azure DevOps 和 Gitea 都接受这种方式。如果服务器要求特定的用户名，例如 [Bitbucket 访问令牌](/user-guide/repositories/bitbucket_access_token)使用的 `x-token-auth`，请使用 **密码登录**。

对于不需要认证的远程仓库，可以创建类型为 `None` 的密钥。

仓库的密钥仅用于该仓库。要访问托管在别处、拥有各自凭据的子模块、`requirements.yml` 角色或其他仓库，请在 [Host config](/user-guide/host-config) 中添加一条映射。

### 配置部署密钥（Deploy Keys） {#deploy-keys}

在企业级自动化环境中，相比于使用个人用户的 SSH 密钥或个人访问令牌（PAT），使用仅限定于单个仓库的专用**部署密钥（Deploy Keys 或 Access Keys）**是推荐的最佳实践。部署密钥具有以下优势：
* **生命周期隔离**：CI/CD 和自动化流水线不依赖于个别员工的账户或个人凭据。
* **最小权限原则**：部署密钥可以严格设置为只读权限，确保 Semaphore 不会向源仓库意外推送更改。
* **限定影响范围**：若需要轮换密钥，仅会影响该特定仓库。

:::tip 在 Semaphore 中直接生成 SSH 密钥
您无需在命令行手动生成 SSH 密钥。在 Semaphore 中，前往 **Key Store** &rarr; **新建密钥** &rarr; 选择 **SSH Key** &rarr; 点击 **Generate**。Semaphore 会自动创建安全的密钥对，并弹出包含可复制**公钥**的对话框。详情请参阅 [Key Store](/user-guide/key-store#built-in-ssh-key-generator)。
:::

复制 Semaphore 中生成的公钥，并将其添加到您的 Git 提供商中：

<Tabs groupId="git-provider">
  <TabItem value="github" label="GitHub" default>

1. GitHub: **Settings** &rarr; **Deploy keys** &rarr; **Add deploy key**.
2. Title: `Semaphore UI Runner`.
3. Key: Public Key.
4. **Allow write access**: Unchecked.

```text
git@github.com:organization/repository.git
```

  </TabItem>
  <TabItem value="gitlab" label="GitLab">

1. GitLab: **Settings** &rarr; **Repository** &rarr; **Deploy keys**.
2. Title: `Semaphore UI Runner`.
3. Key: Public Key.
4. **Grant write permissions**: Unchecked.

```text
git@gitlab.com:organization/project.git
```

  </TabItem>
  <TabItem value="bitbucket" label="Bitbucket">

1. Bitbucket: **Repository settings** &rarr; **Access keys**.
2. Label: `Semaphore UI Runner`.
3. Key: Public Key.
4. Permissions: `Read`.

```text
git@bitbucket.org:workspace/repository.git
```

  </TabItem>
</Tabs>

## 创建新仓库 {#creating-a-new-repository}
1. 确保你已经在密钥库分区中为即将添加的仓库配置好了密钥。

2. 进入 Semaphore 的 Repositories 分区，点击右上角的 **New Repository** 按钮。

3. 配置仓库：
    * 为仓库命名
    * 添加 URL。URL 必须以下列形式之一开头：
        * `/path/to/the/repo`：文件系统上的本地文件夹
        * `https://`：通过 HTTPS 访问的远程 Git 仓库
        * `ssh://`：通过 SSH 访问的远程 Git 仓库
        * `file://`：本地 Git 仓库
        * `git://`：通过 Git 协议访问的远程 Git 仓库
    * 选择你在设置此仓库之前配置好的 **Access Key**。
    * 设置仓库的分支，如果不确定应该填什么，通常是 master 或 main
    * 如果该仓库是所有模板共用的 monorepo，勾选 **Single checkout for all templates**，参见 [Monorepo](#monorepo)

4. 可以点击**测试连接**，在保存之前检查 URL、分支或标签以及密钥。请参阅[测试连接](#test-connection)。

5. 全部配置完成后点击 Save。

## 测试连接 {#test-connection}

新建和编辑仓库表单中的**测试连接**使用表单中填写的值连接远程仓库，并查找分支或标签。不会保存或克隆任何内容，测试失败也不影响保存。

测试在 Semaphore 服务器上运行，最多等待 15 秒。其他机器上的[运行器](/admin-guide/runners)的网络访问可能不同。对于本地路径或 `file://` URL，不显示此按钮。测试失败时，Git 错误会记录在 Semaphore 服务器的日志中。项目中与该地址匹配的 [Host config](/user-guide/host-config) 映射对测试同样生效，与任务一致，因此实际使用的凭据可能与所选密钥不同。

**分支**字段会列出远程仓库的分支和标签。打开该字段时，Semaphore 使用表单中的 URL 和密钥读取它们。也可以直接输入名称，例如只有运行器能访问远程仓库时。

## Monorepo：所有模板共用一次检出 {#monorepo}

:::info 自 v2.20 起
**Single checkout for all templates** 选项自 **Semaphore 2.20** 起可用。更早的版本始终为每个模板单独克隆一次仓库。
:::

默认情况下，Semaphore 为每个模板单独克隆一次仓库，因此每个模板都在自己的副本中工作。对于被许多模板共用的大型仓库，这些副本会占用磁盘空间，而且每个任务都要先克隆或拉取自己的副本。

勾选 **Single checkout for all templates** 可以只克隆一次仓库，并在项目的所有模板之间共享这一次检出。该选项对本地文件夹（`/path/to/the/repo`）不可用，因为本地文件夹从不会被克隆。

<div style={{maxWidth: 450}}>

![启用了 Single checkout for all templates 的仓库表单](/assets/repository-monorepo.webp)

</div>

共享检出的工作方式：

* 任务启动前，Semaphore 先对检出加锁，fetch 并 pull 仓库中配置的分支，然后释放锁。在检出更新期间，其他模板的任务会等待该锁，但任务本身是并行运行的。
* 每个分支仍然拥有自己的检出，因此分支不同的仓库永远不会共用同一个工作树。
* 检出是共享的，但 Ansible 主目录（从 `requirements.yml` 安装的 role 和 collection）对每个模板仍然是独立的。

由于所有模板都在同一分支的同一检出中工作，monorepo 的模板不能拥有自己的 **Branch**，也不能启用允许任务选择分支或提交的 **Branch** 提示。模板表单会禁用这两项并说明原因，API 也会拒绝这样的模板。请确保 playbook 不会向检出中写入内容：被修改的工作树会导致下一次 pull 失败，Semaphore 随后会删除该检出并重新克隆。

## 子目录中的 Playbook {#subdirectories}

企业仓库通常会将自动化资产组织在专用目录、单体仓库（Monorepo）或多环境结构中，而不是将所有 Playbook 存放在仓库根目录下。

```text
my-automation-repo/
├── ansible.cfg
├── collections/
│   └── requirements.yml
├── roles/
│   └── common/
└── playbooks/
    ├── site.yml
    ├── provisioning/
    │   └── aws-vms.yml
    └── maintenance/
        └── patch-nodes.yml
```

创建[任务模板](/user-guide/task-templates)时，**Playbook 文件名**始终**相对于仓库根目录**指定：

* **使用相对路径**：输入 `playbooks/site.yml` 或 `playbooks/provisioning/aws-vms.yml`。
* **不要包含前导斜杠**：请勿使用 `/playbooks/site.yml`。前导斜杠会导致执行器从系统根目录而非仓库克隆目录开始查找文件。
* **Unix 格式正斜杠**：即使在 Windows Runner 节点上运行，也始终使用 `/`。
* **区分大小写**：路径必须与文件夹和文件的大小写完全一致（例如 `playbooks/site.yml`）。

:::info 工作目录与要求
当 Playbook 从子目录（例如 `playbooks/site.yml`）运行时，Semaphore 在解析角色和集合时会同时评估 Playbook 目录（`playbook_dir`）和仓库根目录（`repo_path`）。具体查找顺序请参见下方的[要求](#requirements)。
:::

## 编辑现有仓库 {#editing-an-existing-repository}
1. 进入 Semaphore 的 Repositories 分区。

2. 点击要修改的仓库旁边的铅笔图标，随后会显示该仓库的配置。

## 删除仓库 {#deleting-a-repository}
请确保要删除的仓库没有被任何任务模板使用。
被任务模板使用的仓库无法删除：
1. 进入 Semaphore 的 Repositories 分区。

2. 点击要删除的仓库上的垃圾桶图标。

3. 如果确定要删除该仓库，请在确认弹窗中点击 Yes。

### 依赖保护与使用中防误删 {#dependency-protection}

如果仓库当前分配给了一个或多个任务模板，则无法将其删除。

在尝试删除之前，Semaphore 会检查处于活动状态的模板引用：
1. 在仓库列表中，点击垃圾桶图标会检查该仓库是否被任何项目模板引用。
2. 如果存在依赖项，Semaphore 会显示一个警告对话框，列出引用此仓库的具体任务模板，并提供指向每个模板的直接链接。
3. 如果在仍处于使用状态时通过 API 直接删除，请求将被拒绝并返回 HTTP `400 Bad Request`：

```json
{
  "error": "Repository is in use by one or more templates",
  "inUse": true
}
```

安全删除仓库的步骤：
1. 前往**模板**，将每个依赖该仓库的模板重新分配给其他仓库，或者删除未使用的模板。
2. 返回**仓库**，点击该仓库旁边的垃圾桶图标。
3. 在弹出对话框中确认删除。

:::tip 自动清理检出缓存
成功删除仓库后，Semaphore 会自动清除主机/Runner 文件系统中该仓库的本地检出工作目录，从而释放磁盘空间。
:::

## 依赖要求 {#requirements}
在项目初始化时，Semaphore 会按以下位置和顺序查找并安装 requirements.yml 中的 Ansible role 和 collection。

### Role {#roles}

* `playbook_dir`/roles/requirements.yml
* `playbook_dir`/requirements.yml
* `repo_path`/roles/requirements.yml
* `repo_path`/requirements.yml

### Collection {#collection}

* `playbook_dir`/collections/requirements.yml
* `playbook_dir`/requirements.yml
* `repo_path`/collections/requirements.yml
* `repo_path`/requirements.yml

### 处理逻辑 {#processing-logic}

* 每个文件独立处理
* 如果文件存在，则按其类型（role 或 collection）进行处理
* 如果任何文件的处理出错，安装过程会停止并返回该错误
* 根目录中的同一个 requirements.yml 文件（**`playbook_dir`/requirements.yml** 和 **`repo_path`/requirements.yml**）会被处理两次——一次用于 role，一次用于 collection

无论之前的位置是否存在或是否处理成功，Semaphore 都会尝试处理所有这些位置，除非出现错误。
