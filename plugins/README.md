<h1 align="center">🛠️ Claude Code 插件全集</h1>

<p align="center">
  <strong>一套高度模块化、工程化的 Claude Code 增强套件，助力开发者实现极致生产力</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Total_Plugins-7-blueviolet.svg" alt="Total Plugins">
  <img src="https://img.shields.io/badge/Language-Multi-green.svg" alt="Languages">
  <img src="https://img.shields.io/badge/Frameworks-React_|_Vue-orange.svg" alt="Frameworks">
</p>

---

## 📂 插件矩阵

本仓库包含以下精心打造的插件模块，旨在覆盖软件开发的完整生命周期：

### 🔍 质量与安全 (Quality & Security)
*   **[Code Review](./code-review/README.md)**：审查代码里的缺陷、安全和性能问题并给出报告。先读代码再下结论，只报告能走通的问题，不打分，不修改代码。
*   **[Code Polisher](./code-polisher/README.md)**：在行为不变的前提下简化和整理刚写出来的代码。规范跟项目自己的配置，不顺手改逻辑，不修 bug，不删文件。

### 🏗️ 框架与工程 (Development & Engineering)
*   **[React Coder](./react-coder/README.md)**：专业的 React 代码生成工具，提供组件生成、代码优化和最佳实践建议
*   **[Vue Coder](./vue-coder/README.md)**：专业的 Vue 代码生成工具，提供 Vue 2/3 双版本支持，包含组件生成、代码优化和最佳实践建议
*   **[UI Design](./ui-design/README.md)**：做出有完成度的产品界面：统一的间距、字号、颜色和状态。已有设计系统时沿用，用户没点名风格时不套用流行皮肤

### ⚙️ 工具与自动化 (Tools & Automation)
*   **[Git Tools](./git-tools/README.md)**：按仓库现有分支和提交格式处理 Git 操作。用户没明确要求时不提交、不推送、不重写历史。
*   **[Test Generator](./test-generator/README.md)**：生成单元测试、Mock 和测试数据，分析覆盖率并补用例。框架和写法跟项目已有的测试，只改测试代码，写完要跑。

### 🎯 独立 Skill (Standalone Skills)
*   **[Code Cleanup](../skills/code-cleanup/SKILL.md)**：判断 Vue 多页面项目里的页面组、组件、模块和静态资源还在不在用。默认只分析，用户明确授权后才删除。

## 🧭 触发边界

有几个词会被多处匹配，按下表分工。框架技能（react-coder、vue-coder、ui-design）在写对应代码时照常生效，和下表叠加。

| 用户说的 | 归哪里 |
|---|---|
| 动手「优化写法」「简化」「润色」 | `@code-polisher`：只改写法，行为不变 |
| 要结论和建议：审查、有没有问题、该怎么重构 | `code-review`：只报告，不改代码 |
| 慢、内存、CPU、N+1 | `code-review` 的 `performance-review` |
| 清理无用的页面、组件、资源，页面瘦身 | 独立技能 `code-cleanup`：对象是整个文件 |
| 整理本次对话里产生、还没推送的提交 | `git-tools` 的 `history` |
| 只改上一次提交 | `git-tools` 的 `commit` |

---

## 📖 插件标准结构

每一个插件都遵循严格的目录规范，确保高度的可插拔性：

```text
plugin-name/
├── agents/             # 🤖 智能代理定义 (Agent Prompts)
├── commands/           # ⌨️ 斜杠命令 (.md)，文件名就是命令名
├── skills/             # 🎨 技能 (SKILL.md)，Claude 按 description 自动加载
├── .claude-plugin/     # 🧩 插件元数据 (plugin.json)
└── README.md           # 📄 详细说明文档
```

## 🛠️ 开发者指南

1. **创建新插件**：建议参考 `plugins/code-review` 的目录结构。
2. **本地调试**：使用 `claude --plugin-dir ./plugins/<插件名>` 加载开发中的插件。
3. **元数据配置**：`plugin.json` 是元数据的唯一来源。`marketplace.json` 里对应条目的 `description`、`version` 等字段，以及本页和根 README 里的插件描述，都和它保持一致。
4. **提交前校验**：在仓库根目录运行 `node scripts/validate-plugins.mjs`，推送和提 PR 时 CI 也会自动运行。
