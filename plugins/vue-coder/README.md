<h1 align="center">Vue Coder</h1>

<p align="center">
  <strong>先看项目是 Vue 2 还是 Vue 3，沿用现有写法和依赖。用户没要求时不迁移，也不新装库。</strong>
</p>

---

## 技能

| 模块 | 做什么 |
|------|--------|
| **[Vue 3 Best Practices](./skills/vue3-best-practices/SKILL.md)** | Vue 3 项目里写组件、Composable 和现有状态库。跟文件已有写法，项目还在用 Vuex 时不迁到 Pinia。 |
| **[Vue 2 Best Practices](./skills/vue2-best-practices/SKILL.md)** | 维护 Vue 2 工程。保持 Options API 和 Vuex，不引入 Pinia 或 `<script setup>`，除非用户要求迁移。 |

## 场景

> “改一下这个用户资料组件。”

先看 `package.json` 里的 Vue 版本。Vue 2 保持当前文件写法，Vue 3 跟仓库已有的组件风格。

> “把这个 Vue 2 Mixin 重构成 Composable。”

只有用户明确要求迁移时才改。没要求时，继续在 Vue 2 的约束里整理。

## 技术栈

构建、状态、路由、工具库和测试都跟仓库现有依赖。项目里没有 Pinia、Vite、VueUse 或 Vitest 时，不要为了这个插件新增它们。
