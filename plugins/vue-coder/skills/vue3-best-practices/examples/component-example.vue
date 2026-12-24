<script setup lang="ts">
/**
 * 递归树形组件示例
 * 展示：组件命名、递归组件、Props/Emits/Slots，以及键盘可操作的节点
 */
import { computed } from 'vue'

// 本文件名不是 TreeNode.vue，模板里的递归标签才需要显式命名
defineOptions({
  name: 'TreeNode'
})

export interface TreeItem {
  id: string | number
  label: string
  children?: TreeItem[]
  disabled?: boolean
}

const props = withDefaults(defineProps<{
  /** 树节点数据 */
  node: TreeItem
  /** 当前层级深度 */
  depth?: number
  /** 展开的节点 ID 集合 */
  expandedKeys?: Set<string | number>
  /** 选中的节点 ID */
  selectedKey?: string | number | null
}>(), {
  depth: 0,
  // 默认值用工厂函数，避免共享引用
  expandedKeys: () => new Set()
})

const emit = defineEmits<{
  /** 节点选中事件 */
  select: [node: TreeItem]
  /** 节点展开/收起事件 */
  toggle: [nodeId: string | number, expanded: boolean]
}>()

const hasChildren = computed(() =>
  Boolean(props.node.children && props.node.children.length > 0)
)

const isExpanded = computed(() =>
  Boolean(props.expandedKeys?.has(props.node.id))
)

const isSelected = computed(() =>
  props.selectedKey === props.node.id
)

const nodeStyle = computed(() => ({
  paddingLeft: `${props.depth * 16}px`
}))

function handleSelect() {
  if (props.node.disabled) return
  emit('select', props.node)
}

function handleToggle() {
  if (!hasChildren.value || props.node.disabled) return
  emit('toggle', props.node.id, !isExpanded.value)
}

// 转发子节点事件
function handleChildSelect(node: TreeItem) {
  emit('select', node)
}

function handleChildToggle(nodeId: string | number, expanded: boolean) {
  emit('toggle', nodeId, expanded)
}
</script>

<template>
  <div class="tree-node">
    <div
      class="node-row"
      :class="{ selected: isSelected, disabled: node.disabled }"
      :style="nodeStyle"
    >
      <!-- 展开按钮和选中按钮分开，避免把点击绑在没有键盘支持的节点上 -->
      <button
        v-if="hasChildren"
        type="button"
        class="toggle-button"
        :aria-expanded="isExpanded"
        :aria-label="isExpanded ? '收起' : '展开'"
        :disabled="node.disabled"
        @click="handleToggle"
      >
        <span class="toggle-icon" aria-hidden="true" />
      </button>
      <span v-else class="toggle-placeholder" aria-hidden="true" />

      <button
        type="button"
        class="node-button"
        :aria-pressed="isSelected"
        :disabled="node.disabled"
        @click="handleSelect"
      >
        <slot name="node" :node="node" :depth="depth">
          <span class="node-label">{{ node.label }}</span>
        </slot>
      </button>
    </div>

    <div v-if="hasChildren && isExpanded" class="node-children">
      <!--
        文件名和递归标签不一致时，用 defineOptions({ name }) 对齐标签名。
        文件名本身是 TreeNode.vue 时不必再写 name。
      -->
      <TreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
        :expanded-keys="expandedKeys"
        :selected-key="selectedKey"
        @select="handleChildSelect"
        @toggle="handleChildToggle"
      >
        <template #node="slotProps">
          <slot name="node" v-bind="slotProps" />
        </template>
      </TreeNode>
    </div>
  </div>
</template>

<style scoped>
.tree-node {
  user-select: none;
}

.node-row {
  display: flex;
  align-items: center;
  min-height: 32px;
  padding: 4px 8px;
  border-radius: 4px;
}

.node-row:hover:not(.disabled) {
  background-color: #f5f6f8;
}

.node-row.selected {
  background-color: #e8eefc;
}

.node-row.disabled {
  opacity: 0.5;
}

.toggle-button,
.node-button {
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.toggle-button:disabled,
.node-button:disabled {
  cursor: not-allowed;
}

.toggle-button:focus-visible,
.node-button:focus-visible {
  outline: 3px solid #005fcc;
  outline-offset: 2px;
}

.toggle-button,
.toggle-placeholder {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 4px;
  padding: 0;
}

.toggle-icon {
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 4px 0 4px 6px;
  border-color: transparent transparent transparent #4a5568;
}

.toggle-button[aria-expanded="true"] .toggle-icon {
  border-width: 6px 4px 0 4px;
  border-color: #4a5568 transparent transparent transparent;
}

.node-button {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 24px;
  padding: 0;
  text-align: left;
}

.node-label {
  flex: 1;
}
</style>
