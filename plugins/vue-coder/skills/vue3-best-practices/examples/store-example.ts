/**
 * 示例 Pinia Store: useUserStore
 * 展示 Setup Store。会话只放在内存里，示例不把 token 写入 localStorage。
 */
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

interface User {
  id: number
  name: string
  email: string
  avatar?: string
}

interface LoginCredentials {
  email: string
  password: string
}

interface AuthApi {
  login: (credentials: LoginCredentials) => Promise<{ user: User }>
  logout: () => Promise<void>
}

// 示例用内存实现。落文件时换成项目已有的请求模块
const memoryApi: AuthApi = {
  async login(credentials) {
    return {
      user: { id: 1, name: '示例用户', email: credentials.email }
    }
  },
  async logout() {
    return
  }
}

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isLoggedIn = computed(() => user.value !== null)

  const displayName = computed(() =>
    user.value?.name ?? '未登录'
  )

  const userInitials = computed(() => {
    const name = user.value?.name?.trim()
    if (!name) return '?'
    return name.slice(0, 1).toUpperCase()
  })

  async function login(credentials: LoginCredentials, api: AuthApi = memoryApi) {
    loading.value = true
    error.value = null

    try {
      const res = await api.login(credentials)
      user.value = res.user
    } catch (e) {
      user.value = null
      error.value = e instanceof Error ? e.message : '登录失败'
      throw e
    } finally {
      loading.value = false
    }
  }

  async function logout(api: AuthApi = memoryApi) {
    loading.value = true

    try {
      await api.logout()
    } finally {
      user.value = null
      error.value = null
      loading.value = false
    }
  }

  return {
    user,
    loading,
    error,
    isLoggedIn,
    displayName,
    userInitials,
    login,
    logout
  }
})
