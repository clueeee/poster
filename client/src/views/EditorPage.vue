<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import html2canvas from 'html2canvas'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'
import EditorTopbar from '../components/editor/EditorTopbar.vue'
import EditorLeftTabs from '../components/editor/EditorLeftTabs.vue'
import EditorLeftPanel from '../components/editor/EditorLeftPanel.vue'
import EditorRightPanel from '../components/editor/EditorRightPanel.vue'
import EditorCanvasStage from '../components/editor/EditorCanvasStage.vue'
import { useEditorHistory } from '../hooks/useEditorHistory'
import { useCanvasInteraction } from '../hooks/useCanvasInteraction'
import { useAssetLibrary } from '../hooks/useAssetLibrary'
import { useLayerActions } from '../hooks/useLayerActions'
import { usePosterPersistence } from '../hooks/usePosterPersistence'
import {
  fontOptions,
  palette,
  shapeAlignTools,
  shapeCategoryLabel,
  shapeMaterials
} from '../constants/editor'
import type {
  ElementItem,
  PosterPayload,
  ShapeCategory,
  ShapeMaterial
} from '../types/editor'

const auth = useAuthStore()
const leftTab = ref<'text' | 'shape' | 'image'>('text')
const zoom = ref(100)
const canvas = reactive({
  width: 600,
  height: 800,
  lockRatio: true,
  bgMode: 'color',
  bgColor: '#ffffff',
  bgImage: ''
})

const elements = ref<ElementItem[]>([])
const selectedId = ref<number | null>(null)
const selected = computed(
  () => elements.value.find((e) => e.id === selectedId.value) || null
)

const selectedIsText = computed(() => selected.value?.type === 'text')
const selectedIsShape = computed(() => selected.value?.type === 'shape')
const selectedIsImage = computed(() => selected.value?.type === 'image')
const currentPosterId = ref<number | null>(null)

const isAddingText = ref(false)
const isTextDrawing = ref(false)
const textDraft = reactive({ startX: 0, startY: 0, x: 0, y: 0, w: 0, h: 0 })
const isEditingTextId = ref<number | null>(null)
const textRefs = new Map<number, HTMLDivElement>()

const isPlacingShape = ref(false)
const isShapeDrawing = ref(false)
const pendingShape = ref<ShapeMaterial | null>(null)
const shapeDraft = reactive({ startX: 0, startY: 0, x: 0, y: 0, w: 0, h: 0 })
const isPlacingImage = ref(false)
const isImageDrawing = ref(false)
const pendingImage = ref<{ src: string; ossKey?: string } | null>(null)
const imageDraft = reactive({ startX: 0, startY: 0, x: 0, y: 0, w: 0, h: 0 })
const activeShapeCategory = ref<ShapeCategory>('basic')
const uiStateKey = `poster_editor_ui_${auth.user?.id ?? 'guest'}`

// 编辑器状态快照：用于撤销/重做、自动保存和本地草稿恢复
function buildPayload(): PosterPayload {
  return { canvas: { ...canvas }, elements: elements.value }
}

function saveUiState() {
  localStorage.setItem(
    uiStateKey,
    JSON.stringify({
      leftTab: leftTab.value,
      zoom: zoom.value,
      activeShapeCategory: activeShapeCategory.value,
      selectedId: selectedId.value,
      isAddingText: isAddingText.value,
      currentPosterId: currentPosterId.value
    })
  )
}

function loadUiState() {
  const raw = localStorage.getItem(uiStateKey)
  if (!raw) return
  try {
    const state = JSON.parse(raw) as Partial<{
      leftTab: typeof leftTab.value
      zoom: number
      activeShapeCategory: ShapeCategory
      selectedId: number | null
      isAddingText: boolean
      currentPosterId: number | null
    }>
    if (state.leftTab) leftTab.value = state.leftTab
    if (typeof state.zoom === 'number') zoom.value = state.zoom
    if (state.activeShapeCategory) activeShapeCategory.value = state.activeShapeCategory
    if (typeof state.selectedId !== 'undefined') selectedId.value = state.selectedId
    if (typeof state.isAddingText === 'boolean') isAddingText.value = state.isAddingText
    if (typeof state.currentPosterId !== 'undefined') currentPosterId.value = state.currentPosterId
  } catch {
    // ignore broken ui state
  }
}

loadUiState()

function applyPayload(payload: PosterPayload) {
  Object.assign(canvas, payload.canvas)
  elements.value = (payload.elements || []).map((el) => ({ ...el }))
  selectedId.value = null
}

watch(
  [leftTab, zoom, activeShapeCategory, selectedId, isAddingText, currentPosterId],
  saveUiState,
  { deep: true }
)

const { canUndo, canRedo, pushHistorySnapshot, undo, redo } = useEditorHistory({
  buildPayload,
  applyPayload,
  maxSnapshots: 100
})

usePosterPersistence({
  authUserId: auth.user?.id,
  canvas,
  elements,
  applyPayload,
  buildPayload,
  currentPosterId
})

function addText() {
  pushHistorySnapshot()
  isAddingText.value = true
  isTextDrawing.value = false
  isPlacingShape.value = false
  isShapeDrawing.value = false
  pendingShape.value = null
}

function createTextElement(x: number, y: number, w = 220, h = 64) {
  const id = Date.now()
  elements.value.push({
    id,
    type: 'text',
    x,
    y,
    w,
    h,
    rotate: 0,
    opacity: 1,
    text: '编辑文字',
    color: '#111827',
    fontSize: 28,
    fontFamily: 'Microsoft YaHei',
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    align: 'left',
    letterSpacing: 0,
    lineHeight: 1.2,
    shadow: false,
    shadowColor: '#000000',
    shadowX: 0,
    shadowY: 0,
    shadowBlur: 0
  })
  selectedId.value = id
  isEditingTextId.value = id
  isAddingText.value = false
  isTextDrawing.value = false
}

function startPlaceShape(material: ShapeMaterial) {
  pushHistorySnapshot()
  pendingShape.value = material
  isPlacingShape.value = true
  isShapeDrawing.value = false
  isPlacingImage.value = false
  isImageDrawing.value = false
  pendingImage.value = null
  isAddingText.value = false
  isTextDrawing.value = false
}

function startPlaceImage(payload: { src: string; ossKey?: string }) {
  pushHistorySnapshot()
  pendingImage.value = payload
  isPlacingImage.value = true
  isImageDrawing.value = false
  isAddingText.value = false
  isTextDrawing.value = false
  isPlacingShape.value = false
  isShapeDrawing.value = false
  pendingShape.value = null
}

function createShapeElement(
  material: ShapeMaterial,
  x: number,
  y: number,
  w = 140,
  h = 140
) {
  const id = Date.now()
  elements.value.push({
    id,
    type: 'shape',
    x,
    y,
    w,
    h,
    rotate: 0,
    opacity: 1,
    fill: material.defaultFill,
    stroke: '#111827',
    strokeWidth: 0,
    shadow: false,
    shadowColor: '#000000',
    shadowX: 0,
    shadowY: 0,
    shadowBlur: 0,
    shapeSvg: material.svg,
    shapeCategory: material.category,
    shapeName: material.name
  })
  selectedId.value = id
  isPlacingShape.value = false
  isShapeDrawing.value = false
  pendingShape.value = null
}

function logout() {
  auth.logout()
  location.href = '/login'
}

async function downloadAsPng() {
  const target = document.getElementById('editor-canvas-core') as HTMLElement | null
  if (!target) {
    console.warn('未找到画布节点，无法导出')
    return
  }

  const prevSelectedId = selectedId.value
  selectedId.value = null

  try {
    await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

    const snapshot = await html2canvas(target, {
      backgroundColor:
        canvas.bgMode === 'color' ? canvas.bgColor : null,
      useCORS: true,
      scale: Math.max(window.devicePixelRatio || 1, 2),
      width: canvas.width,
      height: canvas.height
    })

    const url = snapshot.toDataURL('image/png')
    const link = document.createElement('a')
    link.href = url
    link.download = `poster-${Date.now()}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
  } catch (error) {
    console.error('导出 PNG 失败:', error)
  } finally {
    selectedId.value = prevSelectedId
  }
}

const {
  guides,
  contextMenu,
  startElementDrag,
  onCanvasMouseDown,
  onCanvasMouseMove,
  onCanvasMouseUp,
  showContextMenu,
  onCanvasClickBlank,
  onCanvasKeydown
} = useCanvasInteraction({
  canvas,
  zoom,
  elements,
  selectedId,
  isAddingText,
  isTextDrawing,
  textDraft,
  isPlacingShape,
  isShapeDrawing,
  pendingShape,
  shapeDraft,
  isPlacingImage,
  isImageDrawing,
  pendingImage,
  imageDraft,
  createTextElement,
  createShapeElement,
  createImageElement,
  deleteSelectedElement: () => deleteSelectedElement(),
  pushHistorySnapshot
})

const {
  moveLayerUp,
  moveLayerDown,
  moveLayerTop,
  moveLayerBottom,
  deleteElement,
  deleteSelectedElement,
  alignHorizontalCenter,
  alignVerticalCenter
} = useLayerActions({
  canvas,
  elements,
  selectedId,
  contextMenu,
  selected,
  pushHistorySnapshot
})

function setTextRef(el: HTMLDivElement | null, id: number) {
  if (!el) {
    textRefs.delete(id)
    return
  }
  textRefs.set(id, el)
}

function enterTextEdit(id: number) {
  selectedId.value = id
  isEditingTextId.value = id
  setTimeout(() => {
    const node = textRefs.get(id)
    if (!node) return
    node.focus()
    const range = document.createRange()
    range.selectNodeContents(node)
    range.collapse(false)
    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)
  }, 0)
}

function onTextInput(id: number, ev: Event) {
  const item = elements.value.find((e) => e.id === id)
  if (!item || item.type !== 'text') return
  item.text = (ev.target as HTMLDivElement).innerText
}

function onTextBlur() {
  isEditingTextId.value = null
}

function createImageElement(
  payload: { src: string; ossKey?: string },
  x: number,
  y: number,
  w = 220,
  h = 160
) {
  const id = Date.now()
  elements.value.push({
    id,
    type: 'image',
    x,
    y,
    w,
    h,
    rotate: 0,
    opacity: 1,
    src: payload.src,
    ossKey: payload.ossKey,
    stroke: '#000000',
    strokeWidth: 0,
    shadow: false,
    shadowColor: '#000000',
    shadowX: 0,
    shadowY: 0,
    shadowBlur: 0
  })
  selectedId.value = id
}

const {
  aiPrompt,
  aiGenerating,
  uploading,
  fileInputRef,
  imageMaterials,
  triggerUpload,
  onFileChange,
  generateAIImage,
  placeImageMaterial
} = useAssetLibrary({
  canvas,
  placeImageMaterial: startPlaceImage
})
</script>

<template>
  <div class="editor-shell">
    <EditorTopbar
      title="在线海报设计"
      :can-undo="canUndo"
      :can-redo="canRedo"
      @undo="undo"
      @redo="redo"
      @logout="logout"
      @download="downloadAsPng"
    />

    <div class="workbench">
      <EditorLeftTabs v-model="leftTab" />

      <EditorLeftPanel
        :left-tab="leftTab"
        :is-adding-text="isAddingText"
        :active-shape-category="activeShapeCategory"
        :shape-category-label="shapeCategoryLabel"
        :shape-materials="shapeMaterials"
        :is-placing-shape="isPlacingShape"
        :pending-shape-name="pendingShape?.name"
        :uploading="uploading"
        :ai-generating="aiGenerating"
        :ai-prompt="aiPrompt"
        :image-materials="imageMaterials"
        @add-text="addText"
        @update:active-shape-category="(v) => (activeShapeCategory = v)"
        @start-place-shape="startPlaceShape"
        @trigger-upload="triggerUpload"
        @file-change="onFileChange"
        @update:ai-prompt="(v) => (aiPrompt = v)"
        @generate-ai-image="generateAIImage"
        @place-image-material="placeImageMaterial"
      />

      <EditorCanvasStage
        :canvas="canvas"
        :zoom="zoom"
        :elements="elements"
        :selected-id="selectedId"
        :is-adding-text="isAddingText"
        :is-text-drawing="isTextDrawing"
        :is-placing-shape="isPlacingShape"
        :is-shape-drawing="isShapeDrawing"
        :is-placing-image="isPlacingImage"
        :is-image-drawing="isImageDrawing"
        :text-draft="textDraft"
        :shape-draft="shapeDraft"
        :image-draft="imageDraft"
        :guides="guides"
        :context-menu="contextMenu"
        :is-editing-text-id="isEditingTextId"
        @mousedown="onCanvasMouseDown"
        @mousemove="onCanvasMouseMove"
        @mouseup="onCanvasMouseUp"
        @click-blank="onCanvasClickBlank"
        @keydown="onCanvasKeydown"
        @select="(id) => (selectedId = id)"
        @start-drag="({ ev, id, mode, handle }) => startElementDrag(ev, id, mode, handle)"
        @show-context-menu="({ ev, id }) => showContextMenu(ev, id)"
        @set-text-ref="({ node, id }) => setTextRef(node, id)"
        @enter-text-edit="enterTextEdit"
        @text-input="({ id, ev }) => onTextInput(id, ev)"
        @text-blur="onTextBlur"
        @context-move-up="contextMenu.targetId && moveLayerUp(contextMenu.targetId); contextMenu.visible = false"
        @context-move-down="contextMenu.targetId && moveLayerDown(contextMenu.targetId); contextMenu.visible = false"
        @context-move-top="contextMenu.targetId && moveLayerTop(contextMenu.targetId); contextMenu.visible = false"
        @context-move-bottom="contextMenu.targetId && moveLayerBottom(contextMenu.targetId); contextMenu.visible = false"
        @context-delete="contextMenu.targetId && deleteElement(contextMenu.targetId); contextMenu.visible = false"
        @update:zoom="(v) => (zoom = v)"
      />

      <EditorRightPanel
        :selected="selected"
        :selected-is-text="selectedIsText"
        :selected-is-image="selectedIsImage"
        :selected-is-shape="selectedIsShape"
        :canvas="canvas"
        :palette="palette"
        :font-options="fontOptions"
        :shape-align-tools="shapeAlignTools"
        @align-horizontal-center="alignHorizontalCenter"
        @align-vertical-center="alignVerticalCenter"
      />
    </div>
  </div>
</template>

<style scoped>
.editor-shell {
  height: 100dvh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: #f5f5f7;
  overflow: hidden;
}
.workbench {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 46px minmax(140px, 16vw) minmax(0, 1fr) minmax(
      220px,
      360px
    );
  overflow: hidden;
}
.left-panel {
  background: #fff;
  border-right: 1px solid #eceef2;
  padding: 10px;
  overflow: auto;
  min-width: 0;
}
.add-btn {
  width: 100%;
  height: 34px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 4px;
  font-size: 13px;
}
.add-btn.active {
  border-color: #1677ff;
  color: #1677ff;
  background: #eaf2ff;
}
.stack {
  display: grid;
  gap: 8px;
}
.shape-panel {
  height: 100%;
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 8px;
}
.image-panel {
  height: 100%;
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 10px;
}
.image-actions {
  display: grid;
  gap: 8px;
}
.hidden-file {
  display: none;
}
.ai-box {
  display: grid;
  gap: 8px;
}
.ai-input {
  width: 100%;
  min-height: 72px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 8px;
  font-size: 12px;
  resize: vertical;
}
.material-grid {
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.material-item {
  border: 1px solid #eceef2;
  background: #fff;
  border-radius: 6px;
  padding: 4px;
  display: grid;
  gap: 4px;
}
.material-item img {
  width: 100%;
  height: 70px;
  object-fit: cover;
  border-radius: 4px;
}
.material-item span {
  font-size: 12px;
  color: #666;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.shape-category-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}
.category-btn {
  height: 30px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #fff;
  font-size: 12px;
}
.category-btn.active {
  border-color: #1677ff;
  color: #1677ff;
  background: #eaf2ff;
}
.shape-tip {
  font-size: 12px;
  color: #1677ff;
}
.shape-grid {
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.shape-item {
  border: 1px solid #eceef2;
  border-radius: 6px;
  background: #f9fafb;
  padding: 6px;
  display: grid;
  gap: 4px;
  justify-items: center;
}
.shape-svg {
  width: 54px;
  height: 54px;
  display: block;
}
.shape-svg :deep(svg) {
  width: 100%;
  height: 100%;
  display: block;
}
.shape-name {
  font-size: 12px;
  color: #666;
}
</style>
