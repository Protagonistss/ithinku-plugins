<h1 align="center">Code Review</h1>

<p align="center">
  <strong>先读代码再下结论。只报告能走通的问题，不打分，不修改代码。</strong>
</p>

---

## 技能

| 模块 | 做什么 |
|------|--------|
| **[Code Analysis](./skills/code-analysis/SKILL.md)** | 缺陷、错误处理、重复和复杂度。先找真 bug，再谈可读性。 |
| **[Security Review](./skills/security-review/SKILL.md)** | 注入、越权、敏感信息。每条问题说清来源、处理和落点。 |
| **[Performance Review](./skills/performance-review/SKILL.md)** | 复杂度、I/O、内存和渲染。先拿到依据，再下结论。 |

## 命令

`/code-review:review` 在用户明确要求审查时执行。命令后面写目标和重点，例如 `/code-review:review src/api/ 重点看安全`。没写重点时三个技能都跑，没写目标时审查未提交的改动。

## 代理

`@code-reviewer` 对指定代码做只读审查，适合一次审查多个文件。检查项和报告方式用上面的技能。
