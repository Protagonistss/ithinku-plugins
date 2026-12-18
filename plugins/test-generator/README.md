<h1 align="center">Test Generator</h1>

<p align="center">
  <strong>框架、目录和写法跟项目已有的测试。只改测试代码，写完要跑。</strong>
</p>

---

## 技能

| 模块 | 做什么 |
|------|--------|
| **[Test Generation](./skills/test-generation/SKILL.md)** | 为函数、类、组件和接口写用例。一个用例验证一个行为，断言要具体。 |
| **[Mock Generation](./skills/mock-generation/SKILL.md)** | 只 Mock 进程外的边界。返回值照真实结构，每个用例独立一份数据。 |
| **[Coverage Analysis](./skills/coverage-analysis/SKILL.md)** | 跑项目已有的覆盖率工具，把未覆盖的分支分类，再补上有意义的用例。 |

## 命令

| 命令 | 做什么 |
|------|--------|
| `/test-generator:test` | 为指定代码生成测试。命令后面可以写框架、输出位置和用例侧重。 |
| `/test-generator:mock` | 只生成 Mock 和测试数据，不写用例。 |
| `/test-generator:coverage` | 跑覆盖率并补用例。命令后面写范围和阈值。 |

## 代理

`@test-expert` 回答测试相关的问题，或对已有的测试给出改进建议。规则用上面的技能。
