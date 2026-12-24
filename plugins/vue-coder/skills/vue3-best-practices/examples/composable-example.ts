/**
 * 示例 Composable: usePagination
 * 通用分页逻辑封装。total 可以是数字、ref 或 getter。
 */
import { computed, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

interface PaginationOptions {
  initialPage?: number
  initialPageSize?: number
  total?: MaybeRefOrGetter<number>
}

interface PaginationReturn {
  currentPage: Ref<number>
  pageSize: Ref<number>
  totalPages: Ref<number>
  hasNext: Ref<boolean>
  hasPrev: Ref<boolean>
  next: () => void
  prev: () => void
  goTo: (page: number) => void
  reset: () => void
}

export function usePagination(options: PaginationOptions = {}): PaginationReturn {
  const {
    initialPage = 1,
    initialPageSize = 10,
    total = 0
  } = options

  const currentPage = ref(initialPage)
  const pageSize = ref(initialPageSize)

  // toValue 同时接受普通值、ref 和 getter
  const totalValue = computed(() => toValue(total) ?? 0)

  const totalPages = computed(() =>
    Math.max(1, Math.ceil(totalValue.value / pageSize.value))
  )

  const hasNext = computed(() => currentPage.value < totalPages.value)
  const hasPrev = computed(() => currentPage.value > 1)

  function clampPage(page: number) {
    return Math.max(1, Math.min(page, totalPages.value))
  }

  function next() {
    if (hasNext.value) {
      currentPage.value += 1
    }
  }

  function prev() {
    if (hasPrev.value) {
      currentPage.value -= 1
    }
  }

  function goTo(page: number) {
    currentPage.value = clampPage(page)
  }

  function reset() {
    currentPage.value = clampPage(initialPage)
  }

  // 总页数变少时，把当前页收回到有效范围
  watch(totalPages, (newTotal) => {
    if (currentPage.value > newTotal) {
      currentPage.value = newTotal
    }
  })

  return {
    currentPage,
    pageSize,
    totalPages,
    hasNext,
    hasPrev,
    next,
    prev,
    goTo,
    reset
  }
}
