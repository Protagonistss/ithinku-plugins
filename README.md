<h1 align="center">🚀 Claude Code Plugin Repository</h1>

<p align="center">
  <strong>专为 <a href="https://claude.ai/code">Claude Code</a> 打造的插件集成与开发套件</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Development-yellow.svg" alt="Status">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.0.1-green.svg" alt="Version">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg" alt="PRs Welcome">
</p>

<p align="center">
  本仓库提供了一系列自定义命令、智能代理（Agents）和专业技能（Skills），将 Claude 转化为更强大的工程助手。
</p>

---

## 📂 核心架构

使用更清晰的树状结构直观了解项目布局：

```text
ithinku-plugins/
├── plugins/                    # 🛠️ 插件核心目录
│   ├── code-polisher/         # 🔹 代码润色：行为不变的前提下简化最近的改动
│   ├── code-review/           # 🔹 代码审查：安全、性能及质量检查
│   ├── git-tools/             # 🔹 Git 操作：按仓库现有格式提交、管理分支及同步
│   ├── react-coder/           # 🔹 React 专家：最佳实践与组件生成
│   ├── test-generator/        # 🔹 测试生成：单元测试、Mock 及覆盖率
│   ├── ui-design/             # 🔹 UI/UX 设计：可访问性与核心规范
│   └── vue-coder/             # 🔹 Vue 专家：Vue 2/3 组合式 API 支持
├── skills/                     # 🎠 独立技能 (不随插件发布)
├── .claude-plugin/             # 🧩 插件市场元数据 (marketplace.json)
├── scripts/                    # ✅ 一致性校验脚本
└── README.md                   # 📄 项目总控中心
```

---

## 🛠️ 安装指南

您可以根据需要通过 **自定义市场**、**GitHub 远程地址** 或 **本地开发目录** 进行安装。

### 1. 注册为自定义市场安装 (Recommended)
将本仓库注册为自定义市场后，可以直接通过名称安装本仓库内的任意插件：

```bash
# 1. 注册本仓库市场
/plugin marketplace add Protagonistss/ithinku-plugins

# 2. 按名称安装指定插件
/plugin add code-review@ithinku-plugins
/plugin add git-tools@ithinku-plugins
```

### 2. 通过 GitHub 远程地址安装
直接从本仓库的远程地址安装最新版本，无需克隆代码：

```bash
# 格式: /plugin add {GitHub_URL}
# 示例：安装代码审查插件
/plugin add https://github.com/Protagonistss/ithinku-plugins/tree/main/plugins/code-review
```

### 3. 本地开发安装 (Local Development)
如果您已克隆本仓库到本地，可以使用相对路径进行安装：

```bash
# 在本仓库根目录下执行
/plugin add ./plugins/code-review
```

> [!TIP]
> **只用其中一个技能：** 把对应的技能目录复制到项目的 `.claude/skills/` 或个人目录 `~/.claude/skills/` 下即可，不必安装整个插件：
> ```bash
> cp -r plugins/code-review/skills/code-analysis .claude/skills/
> cp -r skills/code-cleanup .claude/skills/
> ```

---

## 🧩 现有插件图谱

| 插件 | 核心功能描述 | 触发方式 |
| :--- | :--- | :--- |
| [**code-review**](./plugins/code-review/README.md) | 审查代码里的缺陷、安全和性能问题并给出报告。先读代码再下结论，只报告能走通的问题，不打分，不修改代码。 | `/code-review:review` \| `@code-reviewer` |
| [**git-tools**](./plugins/git-tools/README.md) | 按仓库现有分支和提交格式处理 Git 操作。用户没明确要求时不提交、不推送、不重写历史。 | `/git-tools:ct` \| `@git-expert` |
| [**test-generator**](./plugins/test-generator/README.md) | 生成单元测试、Mock 和测试数据，分析覆盖率并补用例。框架和写法跟项目已有的测试，只改测试代码，写完要跑。 | `/test-generator:test` \| `/test-generator:mock` \| `/test-generator:coverage` \| `@test-expert` |
| [**code-polisher**](./plugins/code-polisher/README.md) | 在行为不变的前提下简化和整理刚写出来的代码。规范跟项目自己的配置，不顺手改逻辑，不修 bug，不删文件。 | `@code-polisher` |
| [**react-coder**](./plugins/react-coder/README.md) | 专业的 React 代码生成工具，提供组件生成、代码优化和最佳实践建议 | 技能自动触发 |
| [**vue-coder**](./plugins/vue-coder/README.md) | 专业的 Vue 代码生成工具，提供 Vue 2/3 双版本支持，包含组件生成、代码优化和最佳实践建议 | 技能自动触发 |
| [**ui-design**](./plugins/ui-design/README.md) | 做出有完成度的产品界面：统一的间距、字号、颜色和状态。已有设计系统时沿用，用户没点名风格时不套用流行皮肤 | 技能自动触发 |

「技能自动触发」的插件没有命令和代理，Claude 会在相关任务中按技能的 `description` 自动加载。

> [!NOTE]
> `skills/code-cleanup` 是一个独立技能，不属于任何插件，用于判断 Vue 多页面项目里的页面、组件和资源能不能删。
> 按上面的 TIP 复制到 `.claude/skills/` 下使用。

---

## 🏗️ 插件开发指南

欢迎为库贡献新的功能。请确保每个插件遵循以下标准结构：

```text
plugin-name/
├── .claude-plugin/      # 必填：插件元数据
│   └── plugin.json      # 核心配置 (名称、版本、描述)
├── skills/              # 可选：技能 (SKILL.md)，Claude 按 description 自动加载
├── commands/            # 可选：斜杠命令 (.md)，文件名就是命令名
├── agents/              # 可选：子代理 (.md)
├── hooks/               # 可选：钩子 (hooks.json)
└── README.md            # 必填：插件使用说明书
```

### 开发建议与规范
1.  **命名标准**：
    *   目录名、插件名、技能名、代理名都用小写 `kebab-case`（例：`my-awesome-plugin`），插件名和目录名保持一致
    *   技能名在所有插件里唯一，避免同时安装时冲突
    *   不随插件发布的技能放在根目录的 `skills/<技能名>/`，技能名同样要唯一
2.  **调试技巧**：使用 `claude --plugin-dir ./plugins/my-plugin` 快速预览开发中的插件。
3.  **安装冲突**：建议在本地安装时使用特定的命名空间前缀，以防与其他插件冲突。
4.  **提交前校验**：在仓库根目录运行 `node scripts/validate-plugins.mjs`。它以 `plugin.json` 为准，检查 `marketplace.json` 和两个 README 里的描述、版本是否与之一致，以及技能、代理、命令和文档里的引用是否有效。推送和提 PR 时，GitHub Actions 会自动再跑一遍。

---

## 🤝 贡献与反馈
*   **提交新插件**：请在 `plugins/` 目录下创建新文件夹，并完善对应文档。
*   **改进建议**：欢迎通过 **Issue** 或 **Pull Request** 提交对提示词的优化。

<p align="center">
  <strong>Happy Coding with Claude! 🚀</strong>
</p>
