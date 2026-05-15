import { defineStore } from 'pinia'
import { authApi, type AuthUser } from '../api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // 登录态持久化到 localStorage，刷新后仍可保留 token 和用户信息
    token: localStorage.getItem('token') || '',
    user: JSON.parse(localStorage.getItem('user') || 'null') as null | AuthUser
  }),
  actions: {
    async register(username: string, password: string) {
      const { data } = await authApi.register(username, password)
      this.setSession(data.token, data.user)
    },
    async login(username: string, password: string) {
      const { data } = await authApi.login(username, password)
      this.setSession(data.token, data.user)
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    setSession(token: string, user: AuthUser) {
      this.token = token
      this.user = user
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    }
  }
})
