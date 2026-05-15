import { reactive } from 'vue'
import type { ShapeMaterial } from '../types/editor'

export function useCanvasContextMenu(options: {
  zoom: { value: number }
  selectedId: { value: number | null }
  isAddingText: { value: boolean }
  isTextDrawing: { value: boolean }
  isPlacingShape: { value: boolean }
  isShapeDrawing: { value: boolean }
  pendingShape: { value: ShapeMaterial | null }
  isPlacingImage: { value: boolean }
  isImageDrawing: { value: boolean }
  pendingImage: { value: { src: string; ossKey?: string } | null }
}) {
  const contextMenu = reactive({
    visible: false,
    x: 0,
    y: 0,
    targetId: null as number | null
  })

  function hideContextMenu() {
    contextMenu.visible = false
  }

  function showContextMenu(ev: MouseEvent, id: number) {
    const target = ev.target as HTMLElement | null
    const canvasCore = target?.closest('.canvas-core') as HTMLElement | null

    let x = ev.clientX
    let y = ev.clientY

    if (canvasCore) {
      const rect = canvasCore.getBoundingClientRect()
      const scale = options.zoom.value / 100
      x = (ev.clientX - rect.left) / scale + 2
      y = (ev.clientY - rect.top) / scale + 2
    }

    contextMenu.visible = true
    contextMenu.targetId = id
    contextMenu.x = x
    contextMenu.y = y
    options.selectedId.value = id
  }

  function onCanvasClickBlank() {
    options.selectedId.value = null
    contextMenu.visible = false
    if (options.isAddingText.value) {
      options.isAddingText.value = false
      options.isTextDrawing.value = false
    }
    if (options.isPlacingShape.value) {
      options.isPlacingShape.value = false
      options.isShapeDrawing.value = false
      options.pendingShape.value = null
    }
    if (options.isPlacingImage.value) {
      options.isPlacingImage.value = false
      options.isImageDrawing.value = false
      options.pendingImage.value = null
    }
  }

  return { contextMenu, showContextMenu, hideContextMenu, onCanvasClickBlank }
}
