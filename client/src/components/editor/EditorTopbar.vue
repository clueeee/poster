<script setup lang="ts">
// 顶部工具栏只处理全局动作：撤销、重做、退出、下载
defineProps<{ title: string; canUndo: boolean; canRedo: boolean }>()
const emit = defineEmits<{
  (e: 'logout'): void
  (e: 'download'): void
  (e: 'undo'): void
  (e: 'redo'): void
}>()
</script>

<template>
  <header class="topbar">
    <div class="left-area">
      <div class="logo" aria-hidden="true"></div>
      <div class="brand">{{ title }}</div>
      <div class="history-actions">
        <button
          class="icon-btn"
          :disabled="!canUndo"
          title="撤销"
          @click="emit('undo')"
        >
          <span>↶</span>
        </button>
        <button
          class="icon-btn"
          :disabled="!canRedo"
          title="重做"
          @click="emit('redo')"
        >
          <span>↷</span>
        </button>
      </div>
    </div>

    <div class="right-area">
      <button class="btn ghost" @click="emit('logout')">退出登录</button>
      <button class="btn primary" @click="emit('download')">下载</button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: 34px;
  border-bottom: 1px solid #e8e8e8;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
}

.left-area {
  display: flex;
  align-items: center;
  min-width: 0;
}

.logo {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  margin-right: 6px;
  background: linear-gradient(135deg, #f43f5e, #ec4899);
}

.brand {
  font-size: 22px;
  line-height: 1;
  font-weight: 700;
  color: #222;
  letter-spacing: 0.5px;
  margin-right: 10px;
  white-space: nowrap;
}

.history-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.icon-btn {
  width: 20px;
  height: 20px;
  border: none;
  background: transparent;
  color: #8f8f8f;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  cursor: pointer;
}

.icon-btn:hover:not(:disabled) {
  background: #f5f5f5;
}

.icon-btn:disabled {
  color: #d5d5d5;
  cursor: not-allowed;
}

.right-area {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn {
  height: 22px;
  padding: 0 10px;
  border-radius: 4px;
  border: 1px solid #d9d9d9;
  background: #fff;
  font-size: 12px;
  color: #555;
  line-height: 20px;
}

.btn.ghost:hover {
  border-color: #c7c7c7;
}

.btn.primary {
  border-color: #1677ff;
  background: #1677ff;
  color: #fff;
}

.btn.primary:hover {
  background: #0958d9;
  border-color: #0958d9;
}
</style>
