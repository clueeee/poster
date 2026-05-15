<script setup lang="ts">
import { computed } from 'vue'

type ImageItem = {
  src?: string
  opacity: number
  x: number
  y: number
  w: number
  h: number
  rotate?: number
  stroke?: string
  strokeWidth?: number
  shadow?: boolean
  shadowColor?: string
  shadowX?: number
  shadowY?: number
  shadowBlur?: number
}

const props = defineProps<{
  selected: ImageItem
  canvas: { width: number; height: number }
}>()

const previewMaxWidth = computed(() =>
  Math.max(120, Math.min(280, props.canvas.width - 48))
)

function toggleShadow() {
  props.selected.shadow = !props.selected.shadow
}
</script>

<template>
  <div class="image-style-panel">
    <h3>图片</h3>

    <div
      class="image-preview-wrap"
      :style="{ maxWidth: `${previewMaxWidth}px` }"
    >
      <img :src="props.selected.src" class="image-preview" alt="preview" />
    </div>

    <button class="replace-btn">替换图片</button>

    <div class="quick-actions">
      <button class="mini-btn">裁剪</button>
      <button class="mini-btn">滤镜</button>
      <button class="mini-btn">翻转</button>
      <button class="mini-btn">蒙版</button>
    </div>

    <div class="sub-title split">
      <span>描边</span>
      <label class="switch">
        <input
          type="checkbox"
          :checked="(props.selected.strokeWidth || 0) > 0"
          @change="
            props.selected.strokeWidth =
              (props.selected.strokeWidth || 0) > 0 ? 0 : 1
          "
        />
      </label>
    </div>

    <div class="field-label">颜色</div>
    <div class="inline-row">
      <input
        class="field-input"
        v-model="props.selected.stroke"
        placeholder="#000000"
      />
      <input class="color-input" type="color" v-model="props.selected.stroke" />
    </div>

    <div class="field-label">样式</div>
    <select class="field-input">
      <option>实线</option>
      <option>虚线</option>
      <option>点线</option>
    </select>

    <div class="field-label">粗细</div>
    <div class="inline-row">
      <input
        type="range"
        min="0"
        max="20"
        step="1"
        v-model.number="props.selected.strokeWidth"
        class="w-full"
      />
      <input class="field-input" v-model.number="props.selected.strokeWidth" />
    </div>

    <div class="sub-title split">
      <span>阴影</span>
      <label class="switch">
        <input
          type="checkbox"
          :checked="!!props.selected.shadow"
          @change="toggleShadow"
        />
      </label>
    </div>

    <div v-if="props.selected.shadow" class="shadow-box">
      <div class="field-label">颜色</div>
      <div class="inline-row">
        <input
          class="field-input"
          v-model="props.selected.shadowColor"
          placeholder="#000000"
        />
        <input
          class="color-input"
          type="color"
          v-model="props.selected.shadowColor"
        />
      </div>

      <div class="field-label">水平</div>
      <div class="inline-row">
        <input
          type="range"
          min="-50"
          max="50"
          step="1"
          v-model.number="props.selected.shadowX"
          class="w-full"
        />
        <input class="field-input" v-model.number="props.selected.shadowX" />
      </div>

      <div class="field-label">垂直</div>
      <div class="inline-row">
        <input
          type="range"
          min="-50"
          max="50"
          step="1"
          v-model.number="props.selected.shadowY"
          class="w-full"
        />
        <input class="field-input" v-model.number="props.selected.shadowY" />
      </div>

      <div class="field-label">模糊</div>
      <div class="inline-row">
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          v-model.number="props.selected.shadowBlur"
          class="w-full"
        />
        <input class="field-input" v-model.number="props.selected.shadowBlur" />
      </div>
    </div>

    <div class="sub-title">位置与尺寸</div>
    <div class="field-grid">
      <input v-model.number="props.selected.x" />
      <input v-model.number="props.selected.y" />
      <input v-model.number="props.selected.w" />
      <input v-model.number="props.selected.h" />
    </div>

    <div class="field-label">透明度</div>
    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      v-model.number="props.selected.opacity"
      class="w-full"
    />
  </div>
</template>

<style scoped>
.image-style-panel {
  display: grid;
  gap: 10px;
  min-width: 0;
  width: 100%;
  overflow-x: hidden;
}

.image-style-panel,
.image-style-panel * {
  box-sizing: border-box;
}

.image-preview-wrap {
  background: #f7f8fa;
  border: 1px solid #eceef2;
  border-radius: 8px;
  padding: 10px;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.image-preview {
  width: 100%;
  height: 92px;
  object-fit: cover;
  border-radius: 6px;
}

.replace-btn {
  height: 34px;
  width: 100%;
  min-width: 0;
  border: 1px solid #1677ff;
  background: #1677ff;
  color: #fff;
  border-radius: 6px;
  font-size: 13px;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
  width: 100%;
}

.quick-actions .mini-btn {
  min-width: 0;
  width: 100%;
  padding: 0 6px;
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sub-title,
.field-label,
.field-grid,
.shadow-box {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.inline-row {
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr) 36px;
}

.field-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.field-input,
.field-grid input,
select,
input[type='range'] {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.color-input {
  width: 36px;
  min-width: 36px;
  max-width: 36px;
}
</style>
