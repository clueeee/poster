<script setup lang="ts">
import CanvasSettingPanel from './right/CanvasSettingPanel.vue'
import TextStylePanel from './right/TextStylePanel.vue'
import ShapeStylePanel from './right/ShapeStylePanel.vue'
import ImageStylePanel from './right/ImageStylePanel.vue'

type ElType = 'text' | 'shape' | 'image'
type TextAlign = 'left' | 'center' | 'right'
type ShapeAlign = 'left' | 'center' | 'right'

type ElementItem = {
  id: number
  type: ElType
  x: number
  y: number
  w: number
  h: number
  rotate: number
  opacity: number
  text?: string
  color?: string
  fontSize?: number
  fontFamily?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strike?: boolean
  align?: TextAlign
  letterSpacing?: number
  lineHeight?: number
  shadow?: boolean
  shadowColor?: string
  shadowX?: number
  shadowY?: number
  shadowBlur?: number
  fill?: string
  stroke?: string
  strokeWidth?: number
  src?: string
}

const props = defineProps<{
  selected: ElementItem | null
  selectedIsText: boolean
  selectedIsImage: boolean
  selectedIsShape: boolean
  canvas: {
    width: number
    height: number
    lockRatio: boolean
    bgMode: string
    bgColor: string
    bgImage: string
  }
  palette: string[]
  fontOptions: string[]
  shapeAlignTools: ShapeAlign[]
}>()

const emit = defineEmits<{
  (e: 'align-horizontal-center'): void
  (e: 'align-vertical-center'): void
}>()
</script>

<template>
  <aside class="right-panel">
    <CanvasSettingPanel
      v-if="!props.selected"
      :canvas="props.canvas"
      :palette="props.palette"
    />

    <TextStylePanel
      v-else-if="props.selectedIsText && props.selected"
      :selected="props.selected"
      :font-options="props.fontOptions"
      @align-horizontal-center="emit('align-horizontal-center')"
      @align-vertical-center="emit('align-vertical-center')"
    />

    <ImageStylePanel
      v-else-if="props.selectedIsImage && props.selected"
      :selected="props.selected"
      :canvas="props.canvas"
    />

    <ShapeStylePanel
      v-else-if="props.selectedIsShape && props.selected"
      :selected="props.selected"
      :palette="props.palette"
      :shape-align-tools="props.shapeAlignTools"
      :canvas="props.canvas"
    />

    <div v-else>
      <h3>元素属性</h3>
      <div class="field-grid">
        <input v-model.number="props.selected!.x" /><input
          v-model.number="props.selected!.y"
        /><input v-model.number="props.selected!.w" /><input
          v-model.number="props.selected!.h"
        />
      </div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        v-model.number="props.selected!.opacity"
        class="w-full mt-2"
      />
      <div class="sub-title">排版</div>
      <div class="toggle-row">
        <button class="mini-btn" @click="emit('align-horizontal-center')">
          水平居中
        </button>
        <button class="mini-btn" @click="emit('align-vertical-center')">
          垂直居中
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.right-panel {
  background: #fff;
  border-left: 1px solid #eceef2;
  padding: 18px 16px 20px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}
.right-panel :deep(*) {
  box-sizing: border-box;
}
.right-panel :deep(h3) {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 14px;
  min-width: 0;
}
.right-panel :deep(.sub-title) {
  margin-top: 16px;
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
  color: #444;
  min-width: 0;
}
.right-panel :deep(.size-row) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto;
  gap: 6px;
  align-items: center;
  min-width: 0;
}
.right-panel :deep(.size-row input),
.right-panel :deep(.field-grid input),
.right-panel :deep(.bg-input) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 30px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 0 8px;
}
.right-panel :deep(.lock-row) {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #7a7a7a;
  min-width: 0;
}
.right-panel :deep(.mode-row) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}
.right-panel :deep(.mode-row button) {
  width: 100%;
  min-width: 0;
  height: 32px;
  border: 1px solid #e5e7eb;
  background: #f8f8f8;
  border-radius: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.right-panel :deep(.mode-row button.active) {
  border-color: #1677ff;
  color: #1677ff;
  background: #eaf2ff;
}
.right-panel :deep(.palette-grid) {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16px, 1fr));
  gap: 8px;
  min-width: 0;
  width: 100%;
}
.right-panel :deep(.palette-grid button) {
  width: 100%;
  min-width: 16px;
  max-width: 20px;
  aspect-ratio: 1 / 1;
  height: auto;
  border-radius: 4px;
  border: 1px solid #d8d8d8;
  padding: 0;
  justify-self: center;
}
.right-panel :deep(.field-grid) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
  width: 100%;
}
.right-panel :deep(.field-label) {
  margin: 14px 0 8px;
  font-size: 12px;
  color: #666;
  min-width: 0;
}
.right-panel :deep(.field-input) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: 34px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 0 10px;
}
.right-panel :deep(.inline-row) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 36px;
  gap: 8px;
  align-items: center;
  min-width: 0;
  width: 100%;
}
.right-panel :deep(.color-input) {
  width: 36px;
  min-width: 36px;
  max-width: 36px;
  height: 30px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  padding: 0;
  background: #fff;
}
.right-panel :deep(.color-input.block) {
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
.right-panel :deep(.toggle-row) {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  min-width: 0;
  width: 100%;
}
.right-panel :deep(.toggle-row.four) {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.right-panel :deep(.mini-btn) {
  width: 100%;
  min-width: 0;
  height: 30px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 4px;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.right-panel :deep(.mini-btn.active) {
  border-color: #1677ff;
  color: #1677ff;
  background: #eaf2ff;
}
.right-panel :deep(.split) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  gap: 8px;
}
.right-panel :deep(.switch) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
}
.right-panel :deep(.shadow-box) {
  padding: 12px;
  margin-top: 6px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  min-width: 0;
  width: 100%;
}
</style>
