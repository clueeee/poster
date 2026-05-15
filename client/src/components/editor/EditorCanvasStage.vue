<script setup lang="ts">
import EditorElementRenderer from './EditorElementRenderer.vue'
import type { ElementItem } from '../../types/editor'

const props = defineProps<{
  canvas: {
    width: number
    height: number
    lockRatio: boolean
    bgMode: string
    bgColor: string
    bgImage: string
  }
  zoom: number
  elements: ElementItem[]
  selectedId: number | null
  isAddingText: boolean
  isTextDrawing: boolean
  isPlacingShape: boolean
  isShapeDrawing: boolean
  isPlacingImage: boolean
  isImageDrawing: boolean
  textDraft: {
    x: number
    y: number
    w: number
    h: number
  }
  shapeDraft: {
    x: number
    y: number
    w: number
    h: number
  }
  imageDraft: {
    x: number
    y: number
    w: number
    h: number
  }
  guides: {
    v: number[]
    h: number[]
  }
  contextMenu: {
    visible: boolean
    x: number
    y: number
  }
  canvasCoreRef?: HTMLElement | null
  isEditingTextId: number | null
}>()

const emit = defineEmits<{
  (e: 'mousedown', ev: MouseEvent): void
  (e: 'mousemove', ev: MouseEvent): void
  (e: 'mouseup', ev: MouseEvent): void
  (e: 'click-blank'): void
  (e: 'keydown', ev: KeyboardEvent): void
  (e: 'update:zoom', v: number): void
  (e: 'select', id: number): void
  (e: 'start-drag', payload: { ev: MouseEvent; id: number; mode: 'move' | 'resize' | 'rotate'; handle?: 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se' }): void
  (e: 'show-context-menu', payload: { ev: MouseEvent; id: number }): void
  (e: 'set-text-ref', payload: { node: HTMLDivElement | null; id: number }): void
  (e: 'enter-text-edit', id: number): void
  (e: 'text-input', payload: { id: number; ev: Event }): void
  (e: 'text-blur'): void
  (e: 'context-move-up'): void
  (e: 'context-move-down'): void
  (e: 'context-move-top'): void
  (e: 'context-move-bottom'): void
  (e: 'context-delete'): void
}>()

function setZoom(value: number) {
  emit('update:zoom', Math.max(10, Math.min(400, value)))
}
</script>

<template>
  <main class="canvas-stage">
    <div class="canvas-wrap">
      <div
        id="editor-canvas-core"
        class="canvas-core"
        tabindex="0"
        :style="{
          width: canvas.width + 'px',
          height: canvas.height + 'px',
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'center center',
          background:
            canvas.bgMode === 'color'
              ? canvas.bgColor
              : `url(${canvas.bgImage}) center/cover`,
          cursor:
            isAddingText || isPlacingShape || isPlacingImage
              ? 'crosshair'
              : 'default'
        }"
        @mousedown="emit('mousedown', $event)"
        @mousemove="emit('mousemove', $event)"
        @mouseup="emit('mouseup', $event)"
        @click="emit('click-blank')"
        @keydown="emit('keydown', $event)"
      >
        <div
          v-if="isAddingText && isTextDrawing"
          class="draft-box"
          :style="{
            left: textDraft.x + 'px',
            top: textDraft.y + 'px',
            width: Math.max(textDraft.w, 2) + 'px',
            height: Math.max(textDraft.h, 2) + 'px'
          }"
        ></div>
        <div
          v-if="isPlacingShape && isShapeDrawing"
          class="draft-box"
          :style="{
            left: shapeDraft.x + 'px',
            top: shapeDraft.y + 'px',
            width: Math.max(shapeDraft.w, 2) + 'px',
            height: Math.max(shapeDraft.h, 2) + 'px'
          }"
        ></div>
        <div
          v-if="isPlacingImage && isImageDrawing"
          class="draft-box"
          :style="{
            left: imageDraft.x + 'px',
            top: imageDraft.y + 'px',
            width: Math.max(imageDraft.w, 2) + 'px',
            height: Math.max(imageDraft.h, 2) + 'px'
          }"
        ></div>

        <EditorElementRenderer
          :elements="elements"
          :selected-id="selectedId"
          :is-editing-text-id="isEditingTextId"
          @select="emit('select', $event)"
          @start-drag="emit('start-drag', $event)"
          @show-context-menu="emit('show-context-menu', $event)"
          @set-text-ref="emit('set-text-ref', $event)"
          @enter-text-edit="emit('enter-text-edit', $event)"
          @text-input="emit('text-input', $event)"
          @text-blur="emit('text-blur')"
        />

        <div
          v-for="x in guides.v"
          :key="`vx-${x}`"
          class="guide-line v"
          :style="{ left: `${x}px` }"
        ></div>
        <div
          v-for="y in guides.h"
          :key="`hy-${y}`"
          class="guide-line h"
          :style="{ top: `${y}px` }"
        ></div>

        <div
          v-if="contextMenu.visible"
          class="context-menu"
          :style="{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }"
          @click.stop
        >
          <button @click="emit('context-move-up')">图层上移</button>
          <button @click="emit('context-move-down')">图层下移</button>
          <button @click="emit('context-move-top')">置顶</button>
          <button @click="emit('context-move-bottom')">置底</button>
          <button class="danger" @click="emit('context-delete')">删除</button>
        </div>
      </div>
    </div>
    <div class="zoom-control">
      <button @click="setZoom(zoom - 10)">-</button>
      <input
        type="range"
        min="10"
        max="400"
        :value="zoom"
        @input="setZoom(Number(($event.target as HTMLInputElement).value))"
      />
      <button @click="setZoom(zoom + 10)">+</button>
      <span>{{ zoom }}%</span>
    </div>
  </main>
</template>

<style scoped>
.canvas-stage {
  position: relative;
  background: #eff0f3;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 0;
  overflow: auto;
}
.canvas-wrap {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}
.canvas-core {
  position: relative;
  max-width: 100%;
  max-height: 100%;
  background: #fff;
  box-shadow:
    0 0 0 1px #e8e8e8,
    0 8px 24px rgba(0, 0, 0, 0.05);
}
.canvas-core:focus {
  outline: 2px solid #1677ff;
  outline-offset: 2px;
}
.draft-box {
  position: absolute;
  border: 1px dashed #1677ff;
  background: rgba(22, 119, 255, 0.08);
  pointer-events: none;
}
.guide-line {
  position: absolute;
  pointer-events: none;
  z-index: 30;
}
.guide-line.v {
  top: 0;
  bottom: 0;
  width: 1px;
  background: #ff4d4f;
}
.guide-line.h {
  left: 0;
  right: 0;
  height: 1px;
  background: #ff4d4f;
}
.context-menu {
  position: absolute;
  z-index: 999;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  padding: 4px;
  display: grid;
  gap: 2px;
}
.context-menu button {
  width: 120px;
  height: 30px;
  text-align: left;
  padding: 0 8px;
  border: none;
  background: #fff;
  border-radius: 4px;
  font-size: 12px;
}
.context-menu button:hover {
  background: #f5f7ff;
}
.context-menu button.danger {
  color: #cf1322;
}
.context-menu button.danger:hover {
  background: #fff1f0;
}
.zoom-control {
  position: absolute;
  right: 20px;
  bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid #e5e7eb;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
}
.zoom-control button {
  width: 24px;
  height: 24px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  background: #fff;
}
.zoom-control input {
  width: 140px;
}
.zoom-control span {
  min-width: 48px;
  text-align: right;
  font-size: 12px;
  color: #4b5563;
}
</style>
