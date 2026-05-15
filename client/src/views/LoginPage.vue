<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()
const username = ref('')
const password = ref('')
const isRegister = ref(false)
const err = ref('')

// 登录/注册共用入口：根据切换状态决定走登录还是注册接口
async function submit() {
  err.value = ''
  try {
    if (isRegister.value) {
      await auth.register(username.value, password.value)
    } else {
      await auth.login(username.value, password.value)
    }
    router.push('/')
  } catch (e: any) {
    err.value = e?.response?.data?.error || '请求失败'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#dce3ed] p-6">
    <div
      class="w-full max-w-[640px] bg-[#f5f6f8] rounded-[28px] p-10 shadow-sm border border-[#e8ebf0]"
    >
      <h1 class="text-5xl font-bold text-center text-[#111827] tracking-tight">
        在线海报设计
      </h1>
      <p class="text-center text-[#5a7090] text-2xl mt-4 mb-8">
        登录后编辑内容将自动保存到服务器
      </p>

      <div class="bg-[#e5e9f0] rounded-2xl p-1.5 grid grid-cols-2 mb-9">
        <button
          class="h-14 rounded-xl text-3xl font-semibold transition"
          :class="!isRegister ? 'bg-white text-[#5b708f]' : 'text-[#5b708f]'"
          @click="isRegister = false"
        >
          登录
        </button>
        <button
          class="h-14 rounded-xl text-3xl font-semibold transition"
          :class="isRegister ? 'bg-white text-[#ff1e96]' : 'text-[#5b708f]'"
          @click="isRegister = true"
        >
          注册
        </button>
      </div>

      <label class="block text-[#1f2937] text-3xl font-semibold mb-3">
        <span class="text-red-500 mr-1">*</span>用户名
      </label>
      <input
        v-model="username"
        class="w-full h-16 bg-[#dfe8f4] border border-[#b8c6da] rounded-xl px-4 text-3xl outline-none focus:ring-2 focus:ring-blue-300 mb-7"
        placeholder="请输入用户名"
      />

      <label class="block text-[#1f2937] text-3xl font-semibold mb-3">
        <span class="text-red-500 mr-1">*</span>密码
      </label>
      <input
        v-model="password"
        type="password"
        class="w-full h-16 bg-white border border-[#d3d7de] rounded-xl px-4 text-3xl outline-none focus:ring-2 focus:ring-blue-300"
        placeholder="请输入密码"
      />

      <p v-if="err" class="text-red-500 text-xl mt-3">{{ err }}</p>

      <button
        @click="submit"
        class="w-full h-16 rounded-xl bg-[#2d7ff3] text-white text-3xl mt-8 hover:bg-[#246fda] transition"
      >
        {{ isRegister ? '注册并登录' : '登录' }}
      </button>
    </div>
  </div>
</template>
