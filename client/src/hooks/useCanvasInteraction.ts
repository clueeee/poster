import { useSnapGuides } from './useSnapGuides'
import { useDrawMode } from './useDrawMode'
import { useCanvasContextMenu } from './useCanvasContextMenu'
import { useCanvasKeyboard } from './useCanvasKeyboard'
import { useElementTransform } from './useElementTransform'
import type { ElementItem, ShapeMaterial } from '../types/editor'

export function useCanvasInteraction(options: {
  canvas: { width: number; height: number }
  zoom: { value: number }
  elements: { value: ElementItem[] }
  selectedId: { value: number | null }
  isAddingText: { value: boolean }
  isTextDrawing: { value: boolean }
  textDraft: {
    startX: number
    startY: number
    x: number
    y: number
    w: number
    h: number
  }
  isPlacingShape: { value: boolean }
  isShapeDrawing: { value: boolean }
  pendingShape: { value: ShapeMaterial | null }
  shapeDraft: {
    startX: number
    startY: number
    x: number
    y: number
    w: number
    h: number
  }
  isPlacingImage: { value: boolean }
  isImageDrawing: { value: boolean }
  pendingImage: { value: { src: string; ossKey?: string } | null }
  imageDraft: {
    startX: number
    startY: number
    x: number
    y: number
    w: number
    h: number
  }
  createTextElement: (x: number, y: number, w?: number, h?: number) => void
  createShapeElement: (
    material: ShapeMaterial,
    x: number,
    y: number,
    w?: number,
    h?: number
  ) => void
  createImageElement: (
    payload: { src: string; ossKey?: string },
    x: number,
    y: number,
    w?: number,
    h?: number
  ) => void
  deleteSelectedElement: () => void
  pushHistorySnapshot: () => void
}) {
  const { guides, clearGuides, setGuides, snapMove } = useSnapGuides({
    canvas: options.canvas,
    elements: options.elements
  })

  const { contextMenu, showContextMenu, hideContextMenu, onCanvasClickBlank } =
    useCanvasContextMenu({
      zoom: options.zoom,
      selectedId: options.selectedId,
      isAddingText: options.isAddingText,
      isTextDrawing: options.isTextDrawing,
      isPlacingShape: options.isPlacingShape,
      isShapeDrawing: options.isShapeDrawing,
      pendingShape: options.pendingShape,
      isPlacingImage: options.isPlacingImage,
      isImageDrawing: options.isImageDrawing,
      pendingImage: options.pendingImage
    })

  const { onCanvasKeydown } = useCanvasKeyboard({
    selectedId: options.selectedId,
    deleteSelectedElement: options.deleteSelectedElement
  })

  const drawMode = useDrawMode({
    zoom: options.zoom,
    isAddingText: options.isAddingText,
    isTextDrawing: options.isTextDrawing,
    textDraft: options.textDraft,
    isPlacingShape: options.isPlacingShape,
    isShapeDrawing: options.isShapeDrawing,
    pendingShape: options.pendingShape,
    shapeDraft: options.shapeDraft,
    isPlacingImage: options.isPlacingImage,
    isImageDrawing: options.isImageDrawing,
    pendingImage: options.pendingImage,
    imageDraft: options.imageDraft,
    createTextElement: options.createTextElement,
    createShapeElement: options.createShapeElement,
    createImageElement: options.createImageElement
  })

  const transform = useElementTransform({
    canvas: options.canvas,
    zoom: options.zoom,
    elements: options.elements,
    selectedId: options.selectedId,
    pushHistorySnapshot: options.pushHistorySnapshot,
    canStartDrag: () => !drawMode.hasActiveDrawing(),
    onBeforeStartDrag: drawMode.cancelPlacingModes,
    onHideContextMenu: hideContextMenu,
    snapMove,
    clearGuides,
    setGuides
  })

  function onCanvasMouseDown(ev: MouseEvent) {
    drawMode.onCanvasMouseDown(ev)
  }

  function onCanvasMouseMove(ev: MouseEvent) {
    const hasActiveGesture = transform.dragState.active || drawMode.hasActiveDrawing()
    if (ev.buttons === 0 && hasActiveGesture) {
      onCanvasMouseUp()
      return
    }

    if (transform.dragState.active) {
      transform.applyDragMove(ev)
      return
    }

    drawMode.onCanvasMouseMove(ev)
  }

  function onCanvasMouseUp() {
    if (transform.dragState.active) {
      transform.stopElementDrag()
      return
    }
    drawMode.onCanvasMouseUp()
  }

  return {
    guides,
    contextMenu,
    startElementDrag: transform.startElementDrag,
    onCanvasMouseDown,
    onCanvasMouseMove,
    onCanvasMouseUp,
    showContextMenu,
    onCanvasClickBlank,
    onCanvasKeydown
  }
}
