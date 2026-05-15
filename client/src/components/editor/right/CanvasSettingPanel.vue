<script setup lang="ts">
const props = defineProps<{
  canvas: {
    width: number
    height: number
    lockRatio: boolean
    bgMode: string
    bgColor: string
    bgImage: string
  }
  palette: string[]
}>()
</script>

<template>
  <div>
    <h3>画布</h3>
    <div class="sub-title">画布尺寸</div>
    <div class="size-row">
      <input v-model.number="props.canvas.width" /><span>宽</span
      ><input v-model.number="props.canvas.height" /><span>高</span>
    </div>
    <label class="lock-row"
      ><input type="checkbox" v-model="props.canvas.lockRatio" />
      锁定宽高</label
    >
    <div class="sub-title">画布背景</div>
    <div class="mode-row">
      <button
        :class="{ active: props.canvas.bgMode === 'color' }"
        @click="props.canvas.bgMode = 'color'"
      >
        纯色</button
      ><button
        :class="{ active: props.canvas.bgMode === 'image' }"
        @click="props.canvas.bgMode = 'image'"
      >
        贴图
      </button>
    </div>
    <div class="sub-title">当前背景色</div>
    <input
      v-if="props.canvas.bgMode === 'color'"
      class="bg-input"
      v-model="props.canvas.bgColor"
    />
    <input
      v-else
      class="bg-input"
      v-model="props.canvas.bgImage"
      placeholder="背景图 URL"
    />
    <div class="sub-title">推荐颜色</div>
    <div class="palette-grid">
      <button
        v-for="c in props.palette"
        :key="c"
        :style="{ background: c }"
        @click="props.canvas.bgColor = c"
      />
    </div>
  </div>
</template>
