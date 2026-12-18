---
name: review
description: 用户明确要求审查代码时，按 security-review、performance-review、code-analysis 检查并输出报告。只报告，不修改代码。
skills:
  - code-analysis
  - performance-review
  - security-review
---

# /review

用户明确要求审查时才执行。只报告，不修改代码。检查项和报告格式见上面三个技能。

## 步骤

1. 确定范围。命令后面写了文件或目录就按它来。没写时看 `git status` 和 `git diff` 里未提交的改动。也没有就告诉用户要指定目标，不要自己挑文件
2. 确定重点。写了「安全」只跑 `security-review`，写了「性能」只跑 `performance-review`，写了「质量」「可读性」只跑 `code-analysis`。没写就三个都跑
3. 读代码和调用处，再按技能里的清单查
4. 分「必须修复」「建议修复」「需要确认」输出。每条带文件和行号，空着的组不列
5. 结尾写审查了哪些文件，以及哪些部分没看到

本次收到的参数：$ARGUMENTS

## 不要做

- 打分
- 为了凑数报个人偏好
- 修改代码。用户接着要求修复时，只修点名的条目
