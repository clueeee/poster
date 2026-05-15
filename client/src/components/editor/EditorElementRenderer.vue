<script setup lang="ts">
import type { ElementItem, ResizeHandle } from '../../types/editor'

const props = defineProps<{
  elements: ElementItem[]
  selectedId: number | null
  isEditingTextId: number | null
}>()

const emit = defineEmits<{
  (e: 'select', id: number): void
  (e: 'start-drag', payload: { ev: MouseEvent; id: number; mode: 'move' | 'resize' | 'rotate'; handle?: ResizeHandle }): void
  (e: 'show-context-menu', payload: { ev: MouseEvent; id: number }): void
  (e: 'set-text-ref', payload: { node: HTMLDivElement | null; id: number }): void
  (e: 'enter-text-edit', id: number): void
  (e: 'text-input', payload: { id: number; ev: Event }): void
  (e: 'text-blur'): void
}>()

function startResize(ev: MouseEvent, id: number, handle: ResizeHandle) {
  emit('start-drag', { ev, id, mode: 'resize', handle })
}

function setTextRef(node: Element | null, id: number) {
  emit('set-text-ref', { node: node as HTMLDivElement | null, id })
}
</script>

<template>
  <div class="element-renderer-root">
    <div
      v-for="el in props.elements"
      :key="el.id"
      class="absolute element-item"
      :class="props.selectedId === el.id ? 'selected' : ''"
      :style="{
        left: el.x + 'px',
        top: el.y + 'px',
        width: el.w + 'px',
        height: el.h + 'px',
        opacity: String(el.opacity),
        transform: `rotate(${el.rotate}deg)`
      }"
      @click.stop="emit('select', el.id)"
      @mousedown.stop="emit('start-drag', { ev: $event, id: el.id, mode: 'move' })"
      @contextmenu.prevent.stop="emit('show-context-menu', { ev: $event, id: el.id })"
    >
    <template v-if="el.type === 'text'">
      <div
        :ref="(node) => setTextRef(node, el.id)"
        class="w-full h-full outline-none text-content"
        :contenteditable="props.isEditingTextId === el.id"
        spellcheck="false"
        @dblclick.stop="emit('enter-text-edit', el.id)"
        @click.stop="emit('select', el.id)"
        @input="emit('text-input', { id: el.id, ev: $event })"
        @blur="emit('text-blur')"
        :style="{
          color: el.color,
          fontSize: el.fontSize + 'px',
          fontFamily: el.fontFamily,
          fontWeight: el.bold ? '700' : '400',
          fontStyle: el.italic ? 'italic' : 'normal',
          textDecoration: `${el.underline ? 'underline ' : ''}${el.strike ? 'line-through' : ''}`,
          textAlign: el.align,
          letterSpacing: (el.letterSpacing || 0) + 'px',
          lineHeight: String(el.lineHeight || 1.2),
          textShadow: el.shadow
            ? `${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || '#000000'}`
            : 'none'
        }"
      >
        {{ el.text }}
      </div>
    </template>
    <template v-else-if="el.type === 'shape'">
      <div
        class="w-full h-full shape-host"
        :style="{
          color: el.fill || '#ec4899',
          '--shape-stroke': el.stroke || '#111827',
          '--shape-stroke-width': `${el.strokeWidth || 0}`,
          filter: el.shadow
            ? `drop-shadow(${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || '#000000'})`
            : 'none'
        }"
        v-html="el.shapeSvg"
      ></div>
    </template>
    <template v-else>
      <img
        :src="el.src"
        class="w-full h-full object-contain"
        draggable="false"
        @dragstart.prevent
        :style="{
          borderStyle: (el.strokeWidth || 0) > 0 ? 'solid' : 'none',
          borderColor: el.stroke || '#000000',
          borderWidth: `${el.strokeWidth || 0}px`,
          boxSizing: 'border-box',
          filter: el.shadow
            ? `drop-shadow(${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || '#000000'})`
            : 'none'
        }"
      />
    </template>

    <template v-if="props.selectedId === el.id">
      <span class="select-dot dot-tl" @mousedown.stop="startResize($event, el.id, 'nw')"></span>
      <span class="select-dot dot-tr" @mousedown.stop="startResize($event, el.id, 'ne')"></span>
      <span class="select-dot dot-bl" @mousedown.stop="startResize($event, el.id, 'sw')"></span>
      <span class="select-dot dot-br" @mousedown.stop="startResize($event, el.id, 'se')"></span>
      <span class="select-bar bar-l" @mousedown.stop="startResize($event, el.id, 'w')"></span>
      <span class="select-bar bar-r" @mousedown.stop="startResize($event, el.id, 'e')"></span>
      <span class="select-bar bar-t" @mousedown.stop="startResize($event, el.id, 'n')"></span>
      <span class="select-bar bar-b" @mousedown.stop="startResize($event, el.id, 's')"></span>
      <span class="rotate-stick"></span>
      <button
        class="rotate-handle"
        @mousedown.stop="emit('start-drag', { ev: $event, id: el.id, mode: 'rotate' })"
      >
        S
      </button>
    </template>
    </div>
  </div>
</template>

<style scoped>
.element-item {
  user-select: none;
  border: 1px dashed transparent;
  box-sizing: border-box;
}
.element-item.selected {
  border-color: #409eff;
}
.text-content {
  white-space: pre-wrap;
  word-break: break-word;
  user-select: text;
}
.shape-host {
  overflow: visible;
}
.shape-host :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.shape-host :deep(svg *) {
  stroke: var(--shape-stroke);
  stroke-width: var(--shape-stroke-width);
  vector-effect: non-scaling-stroke;
}
.select-dot {
  position: absolute;
  width: 8px;
  height: 8px;
  border: 1px solid #c9cdd4;
  background: #fff;
  border-radius: 50%;
  box-sizing: border-box;
  pointer-events: auto;
}
.dot-tl { left: -5px; top: -5px; cursor: nwse-resize; }
.dot-tr { right: -5px; top: -5px; cursor: nesw-resize; }
.dot-bl { left: -5px; bottom: -5px; cursor: nesw-resize; }
.dot-br { right: -5px; bottom: -5px; cursor: nwse-resize; }
.select-bar {
  position: absolute;
  border: 1px solid #c9cdd4;
  background: #fff;
  border-radius: 999px;
  pointer-events: auto;
}
.bar-l { left: -3px; top: 50%; width: 4px; height: 14px; transform: translateY(-50%); cursor: ew-resize; }
.bar-r { right: -3px; top: 50%; width: 4px; height: 14px; transform: translateY(-50%); cursor: ew-resize; }
.bar-t { top: -3px; left: 50%; width: 14px; height: 4px; transform: translateX(-50%); cursor: ns-resize; }
.bar-b { bottom: -3px; left: 50%; width: 14px; height: 4px; transform: translateX(-50%); cursor: ns-resize; }
.rotate-stick {
  position: absolute;
  left: 50%;
  bottom: -20px;
  width: 1px;
  height: 12px;
  background: #d1d5db;
  transform: translateX(-50%);
  pointer-events: none;
}
.rotate-handle {
  position: absolute;
  left: 50%;
  bottom: -28px;
  transform: translateX(-50%);
  width: 16px;
  height: 16px;
  border: 1px solid #d1d5db;
  background: #fff;
  border-radius: 50%;
  cursor: grab;
  font-size: 10px;
  color: #6b7280;
  line-height: 14px;
  padding: 0;
}
</style>
