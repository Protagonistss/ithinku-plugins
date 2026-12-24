<h1 align="center">Claude Code Plugin Repository</h1>

<p align="center">
  <strong>给 Claude Code 用的插件仓库：命令、代理和技能按插件打包，规则跟仓库现状走。</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-Development-yellow.svg" alt="Status">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-green.svg" alt="Version">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen.svg" alt="PRs Welcome">
</p>

<p align="center">
  本仓库提供斜杠命令、子代理和技能。先看项目已有约定，再动手；用户没点名时不换栈、不提交、不改审查范围以外的代码。
</p>

---

## 目录

```text
ithinku-plugins/
├── plugins/                    # 插件
│   ├── code-polisher/         # 行为不变的前提下整理写法
│   ├── code-review/           # 审查缺陷、安全和性能，只报告
│   ├── git-tools/             # 按仓库现有格式处理 Git
│   ├── react-coder/           # 沿用现有写法编写 React
│   ├── test-generator/        # 按项目已有框架写测试
│   ├── ui-design/             # 产品界面完成度和无障碍
│   └── vue-coder/             # 按 Vue 2/3 现状编写组件
├── skills/                     # 独立技能，不随插件发布
├── .claude-plugin/             # 市场元数据 marketplace.json
├── scripts/                    # 一致性校验脚本
└── README.md
```

---

## 安装

可以通过自定义市场、GitHub 仓库或本地目录安装。

### 1. 注册为自定义市场（推荐）

将本仓库注册为自定义市场后，按名称安装任意插件：

```bash
# 1. 注册本仓库市场
/plugin marketplace add Protagonistss/ithinku-plugins

# 2. 按名称安装指定插件
/plugin install code-review@ithinku-plugins
/plugin install git-tools@ithinku-plugins
```

也可以一次完成注册和安装：

```bash
/plugin install code-review --marketplace Protagonistss/ithinku-plugins
```

### 2. 从 GitHub 安装

本仓库包含多个插件。先把仓库加成市场，再按插件名安装：

```bash
/plugin marketplace add Protagonistss/ithinku-plugins
/plugin install code-review@ithinku-plugins
```

### 3. 本地开发

如果已经克隆本仓库，先把仓库根目录加成市场，再安装插件：

```bash
# 在本仓库根目录下执行
/plugin marketplace add ./
/plugin install code-review@ithinku-plugins
```

开发时也可以只加载一个插件目录，不写入安装配置：

```bash
claude --plugin-dir ./plugins/code-review
```

> [!TIP]
> **只用其中一个技能：** 把对应的技能目录复制到项目的 `.claude/skills/` 或个人目录 `~/.claude/skills/` 下即可，不必安装整个插件：
> ```bash
> cp -r plugins/code-review/skills/code-analysis .claude/skills/
> cp -r plugins/code-polisher/skills/code-polish .claude/skills/
> cp -r skills/code-cleanup .claude/skills/
> ```

---

## 现有插件

| 插件 | 核心功能描述 | 触发方式 |
| :--- | :--- | :--- |
| [**code-review**](./plugins/code-review/README.md) | 审查代码里的缺陷、安全和性能问题并给出报告。先读代码再下结论，只报告能走通的问题，不打分，不修改代码。 | `/code-review:review` \| `@code-reviewer` |
| [**git-tools**](./plugins/git-tools/README.md) | 按仓库现有分支和提交格式处理 Git 操作。用户没明确要求时不提交、不推送、不重写历史。 | `/git-tools:ct` \| `@git-expert` |
| [**test-generator**](./plugins/test-generator/README.md) | 生成单元测试、Mock 和测试数据，分析覆盖率并补用例。框架和写法跟项目已有的测试，只改测试代码，写完要跑。 | `/test-generator:test` \| `/test-generator:mock` \| `/test-generator:coverage` \| `@test-expert` |
| [**code-polisher**](./plugins/code-polisher/README.md) | 在行为不变的前提下简化和整理刚写出来的代码。规范跟项目自己的配置，不顺手改逻辑，不修 bug，不删文件。 | 技能自动触发 \| `@code-polisher` |
| [**react-coder**](./plugins/react-coder/README.md) | 编写或修改 React 组件、Hooks、状态和数据请求。沿用项目已有的组件写法和依赖，不新装库，不把类组件改成函数组件。 | 技能自动触发 |
| [**vue-coder**](./plugins/vue-coder/README.md) | 编写或修改 Vue 组件。先看项目是 Vue 2 还是 Vue 3，沿用现有写法和依赖。用户没要求时不把 Vue 2 迁到 Vue 3，也不新装 Pinia 或 Vite。 | 技能自动触发 |
| [**ui-design**](./plugins/ui-design/README.md) | 做出有完成度的产品界面：统一的间距、字号、颜色和状态。已有设计系统时沿用，用户没点名风格时不套用流行皮肤。用户要求改界面时直接改，只问问题时只报告。 | 技能自动触发 |

标了「技能自动触发」的入口，Claude 会在相关任务中按技能的 `description` 自动加载。`code-polisher` 同时提供技能和代理。

> [!NOTE]
> `skills/code-cleanup` 是一个独立技能，不属于任何插件，用于判断 Vue 多页面项目里的页面、组件和资源能不能删。
> 按上面的 TIP 复制到 `.claude/skills/` 下使用。

---

## 插件开发

每个插件遵循以下结构：

```text
plugin-name/
├── .claude-plugin/      # 必填：插件元数据
│   └── plugin.json      # 核心配置（名称、版本、描述）
├── skills/              # 可选：技能（SKILL.md），Claude 按 description 自动加载
├── commands/            # 可选：斜杠命令（.md），文件名就是命令名
├── agents/              # 可选：子代理（.md）
├── hooks/               # 可选：钩子（hooks.json）
└── README.md            # 必填：插件说明
```

### 规范

1. **命名**：
   - 目录名、插件名、技能名、代理名都用小写 `kebab-case`（例：`my-awesome-plugin`），插件名和目录名保持一致
   - 技能名在所有插件里唯一，避免同时安装时冲突
   - 不随插件发布的技能放在根目录的 `skills/<技能名>/`，技能名同样要唯一
2. **调试**：使用 `claude --plugin-dir ./plugins/my-plugin` 预览开发中的插件。
3. **命令命名空间**：安装后的斜杠命令是 `/插件名:命令名`，例如 `/code-review:review`。
4. **提交前校验**：在仓库根目录运行 `node scripts/validate-plugins.mjs`。它以 `plugin.json` 为准，检查 `marketplace.json` 和两个 README 里的描述、版本是否与之一致，以及技能、代理、命令和文档里的引用是否有效。推送和提 PR 时，GitHub Actions 会自动再跑一遍。

---

## 贡献

- **提交新插件**：在 `plugins/` 下创建目录，并补齐文档。
- **改进建议**：通过 Issue 或 Pull Request 提交对提示词的修改。
