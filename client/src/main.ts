import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './style.css'
import { useAuthStore } from './stores/auth'
import LoginPage from './views/LoginPage.vue'
import EditorPage from './views/EditorPage.vue'

const router = createRouter({
  history: createWebHistory(),
  // 只有两个核心页面：登录页和海报编辑页
  routes: [
    { path: '/login', component: LoginPage },
    { path: '/', component: EditorPage, meta: { auth: true } }
  ]
})

// 路由守卫负责登录态拦截：未登录进编辑页会被重定向到登录页
router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.auth && !auth.token) return '/login'
  if (to.path === '/login' && auth.token) return '/'
})

createApp(App).use(createPinia()).use(router).mount('#app')
