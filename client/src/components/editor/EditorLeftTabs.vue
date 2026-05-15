<script setup lang="ts">
const props = defineProps<{ modelValue: 'text' | 'shape' | 'image' }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: 'text' | 'shape' | 'image'): void
}>()

function setTab(v: 'text' | 'shape' | 'image') {
  emit('update:modelValue', v)
}
</script>

<template>
  <aside class="left-tools">
    <div
      class="tool-item"
      :class="{ active: props.modelValue === 'text' }"
      @click="setTab('text')"
    >
      文本
    </div>
    <div
      class="tool-item"
      :class="{ active: props.modelValue === 'shape' }"
      @click="setTab('shape')"
    >
      形状
    </div>
    <div
      class="tool-item"
      :class="{ active: props.modelValue === 'image' }"
      @click="setTab('image')"
    >
      图片
    </div>
  </aside>
</template>

<style scoped>
.left-tools {
  background: #f7f8fa;
  border-right: 1px solid #eceef2;
  padding-top: 8px;
  width: 46px;
  flex-shrink: 0;
}
.tool-item {
  width: 100%;
  height: 58px;
  font-size: 12px;
  color: #888;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-sizing: border-box;
  border-left: 0;
}
.tool-item.active {
  background: #eaf2ff;
  color: #1677ff;
  box-shadow: inset 2px 0 0 #1677ff;
}
</style>
