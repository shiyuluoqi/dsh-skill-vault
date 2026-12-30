# 技能库（dsh-skill-vault）

一个 DeepSeek Harness（DSH）插件：把可复用的任务说明收进一个可扩展的子技能集合，在左侧栏提供直接任务对话，并把每次任务的成果统一保存到指定文件夹。

本插件**不内置任何技能**，技能内容由使用者自行添加。

## 功能

- **左侧栏“技能库”入口**：打开直接任务页，列出技能库中的全部子技能；每项默认只显示一行摘要，点击选中，点右侧“详情”按钮展开完整说明、适用场景与“复制指令”。
- **底部固定输入区**：填写产出文件夹与任务内容，点“发送并开始”后插件会：
  1. 在产出文件夹下新建 `<子技能>-<YYYYMMDD-HHmmss>` 子目录，并写入 `任务说明.md`；
  2. 创建一个“技能库”预设对话（自动归属匹配的工作区，找不到时按工作目录创建）；
  3. 自动发送 `/子技能名` + 任务内容 + “所有成果保存到本次产出文件夹”的任务约定，并跳转到该对话开始执行。
- **产出文件夹右侧按钮**：“打开文件夹”（系统文件管理器打开，不存在会先创建）与“选择文件夹”（DSH 原生目录选择器，选中后填回并记住）。
- **浏览与调用**：左侧栏或 插件 → 技能库；也可在任意支持技能的对话里发送 `/子技能名` 或让模型用 `skill` 工具加载。
- **持续添加**：把子技能放进技能库目录即自动发现并刷新目录（无需重启/重装）；同名时用户技能库目录中的版本覆盖内置版本。
- 附带名为“技能库”的 Agent 预设（复用标准预设的工具集）。

## 安装

在 DSH 的 **插件 → 添加插件** 里填入本仓库地址，或直接安装发布包：

```text
https://github.com/shiyuluoqi/dsh-skill-vault
```

安装后启用“技能库”bundle/插件行，并刷新页面。需要 DSH 版本提供客户端 `slots`、`uiWorkspace` 与 Host `sessionController`、`webServer` 服务；本插件在 DSH 0.4.0-rc.2 Desktop 上验证，其他版本未验证。

## 使用

1. 打开左侧栏 **技能库**。
2. 在子技能列表点击一行选中它；需要看说明时点这一行右侧的 **详情**（再点 **收起**）。
3. 在页面最下方的固定输入区填写：
   - **产出文件夹**：绝对路径；可手动输入，也可用 **选择文件夹** / **打开文件夹**；
   - **任务内容**：要完成的事情。
4. 点 **发送并开始**（或 Ctrl+Enter）。插件会在产出文件夹下创建本次子目录、新建“技能库”对话并自动开始执行；成果保存在该子目录。

> “成果保存到指定文件夹”通过任务约定写入对话，要求模型把新建/修改的文件、表格、报告、图片、脚本等放入本次产出目录；它不是文件系统强制隔离，若某个技能必须写到别处，会要求在产出目录留一份副本。

## 添加子技能

默认用户技能库目录：`%DSH_HOME%\skill-vault\skills`（未设置 `DSH_HOME` 时为 `%USERPROFILE%\.dsh\skill-vault\skills`）。插件启动时会自动创建该目录。

- 目录型：`<kebab-case-name>/SKILL.md`
- 单文件型：`<kebab-case-name>.md`

`SKILL.md` 以 YAML frontmatter 开头，至少包含 `name`（kebab-case）与 `description`；可选 `whenToUse`、`user-invocable`、`disable-model-invocation`。保存后插件会监视目录并刷新技能目录；与内置技能同名时，技能库目录版本优先。

示例：

```markdown
---
name: my-skill
description: 一句话说明这个技能做什么、什么时候使用。
whenToUse: 用户提出……时加载本技能。
---

# 技能标题

这里写具体步骤、口径、脚本路径和验收要求。
```

技能也可以带 `references/`、`scripts/`、`assets/` 资源子目录；技能发现只看 `<name>/SKILL.md` 或根层 `<name>.md`。

## 配置

在 DSH profile 的 `cordis.patch.yml` 中覆盖 `skill-vault` 行：

```yaml
- id: skill-vault
  config:
    skillsDir: 'D:\my-skills'          # 用户技能库目录
    bundledSkillsDir: ''               # 可选：随包/随目录放置的内置技能根目录
    workspaceDir: 'D:\my-workspace'    # 新建“技能库”对话的默认工作区/工作目录
    outputRoot: 'D:\my-outputs'        # 默认产出总目录（页面里可临时修改）
    dshHome: ''                        # 覆盖 DSH_HOME 推导
```

未配置 `workspaceDir` 时使用 DSH 默认工作目录（再退回进程当前目录）；未配置 `outputRoot` 时默认 `<workspaceDir>\skill-vault-output`。

## 数据与接口

- `GET /api/skill-vault/skills`：返回技能库目录、子技能元数据与默认配置（只读 Markdown 的 frontmatter，不读取正文）。
- `POST /api/skill-vault/run`：校验子技能与任务，创建产出子目录和 `任务说明.md`，创建“技能库”对话并发送任务。
- `POST /api/skill-vault/open-folder`：用系统文件管理器打开指定文件夹（不存在会先创建）。
- 三个接口均要求 DSH 正常登录会话（同源 `auth: required`）；不联网、不上传数据；不会自动执行任何技能，技能只会在用户发送任务后由对应对话中的模型按说明执行。
- 运行需要 Host 的 `sessionController`、`webServer`、`workspaceRegistry` 服务以及客户端 `uiWorkspace` 服务；缺失时对应功能不可用。

## 许可

MIT
