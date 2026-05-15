import { reactive } from 'vue'
import { MIN_IMAGE_SIZE, MIN_SHAPE_SIZE, MIN_TEXT_H, MIN_TEXT_W } from '../constants/editor'
import type { DragMode, ElementItem, ResizeHandle } from '../types/editor'

export function useElementTransform(options: {
  canvas: { width: number; height: number }
  zoom: { value: number }
  elements: { value: ElementItem[] }
  selectedId: { value: number | null }
  pushHistorySnapshot: () => void
  canStartDrag: () => boolean
  onBeforeStartDrag: () => void
  onHideContextMenu: () => void
  snapMove: (item: ElementItem, rawX: number, rawY: number) => {
    x: number
    y: number
    vGuides: number[]
    hGuides: number[]
  }
  clearGuides: () => void
  setGuides: (v: number[], h: number[]) => void
}) {
  const dragState = reactive({
    active: false,
    mode: 'move' as DragMode,
    id: null as number | null,
    startX: 0,
    startY: 0,
    startElX: 0,
    startElY: 0,
    startElW: 0,
    startElH: 0,
    startRotate: 0,
    resizeHandle: 'se' as ResizeHandle,
    startAngle: 0,
    hasSnapshot: false
  })

  function startElementDrag(
    ev: MouseEvent,
    id: number,
    mode: DragMode = 'move',
    handle: ResizeHandle = 'se'
  ) {
    if (!options.canStartDrag()) return

    options.onBeforeStartDrag()
    const item = options.elements.value.find((e) => e.id === id)
    if (!item) return

    dragState.active = true
    dragState.mode = mode
    dragState.id = id
    dragState.startX = ev.clientX
    dragState.startY = ev.clientY
    dragState.startElX = item.x
    dragState.startElY = item.y
    dragState.startElW = item.w
    dragState.startElH = item.h
    dragState.startRotate = item.rotate
    dragState.resizeHandle = handle
    options.selectedId.value = id
    options.onHideContextMenu()
    dragState.hasSnapshot = false

    if (mode === 'move' || mode === 'resize' || mode === 'rotate') {
      options.pushHistorySnapshot()
      dragState.hasSnapshot = true
    }

    if (mode === 'rotate') {
      const cx = item.x + item.w / 2
      const cy = item.y + item.h / 2
      const stage = ev.currentTarget as HTMLElement
      const rect = stage.getBoundingClientRect()
      const px = (ev.clientX - rect.left) / (options.zoom.value / 100)
      const py = (ev.clientY - rect.top) / (options.zoom.value / 100)
      dragState.startAngle = Math.atan2(py - cy, px - cx)
    }
  }

  function stopElementDrag() {
    dragState.active = false
    dragState.id = null
    dragState.hasSnapshot = false
    options.clearGuides()
  }

  function applyDragMove(ev: MouseEvent) {
    if (!dragState.active || dragState.id == null) return
    const item = options.elements.value.find((e) => e.id === dragState.id)
    if (!item) return

    const dx = (ev.clientX - dragState.startX) / (options.zoom.value / 100)
    const dy = (ev.clientY - dragState.startY) / (options.zoom.value / 100)

    if (dragState.mode === 'move') {
      const rawX = Math.max(0, Math.min(options.canvas.width - item.w, dragState.startElX + dx))
      const rawY = Math.max(0, Math.min(options.canvas.height - item.h, dragState.startElY + dy))
      const snapped = options.snapMove(item, rawX, rawY)
      item.x = snapped.x
      item.y = snapped.y
      options.setGuides(snapped.vGuides, snapped.hGuides)
      return
    }

    if (dragState.mode === 'resize') {
      const minW =
        item.type === 'image' ? MIN_IMAGE_SIZE : item.type === 'text' ? MIN_TEXT_W : MIN_SHAPE_SIZE
      const minH =
        item.type === 'image' ? MIN_IMAGE_SIZE : item.type === 'text' ? MIN_TEXT_H : MIN_SHAPE_SIZE

      let x = dragState.startElX
      let y = dragState.startElY
      let w = dragState.startElW
      let h = dragState.startElH

      const fromLeft = ['w', 'nw', 'sw'].includes(dragState.resizeHandle)
      const fromRight = ['e', 'ne', 'se'].includes(dragState.resizeHandle)
      const fromTop = ['n', 'nw', 'ne'].includes(dragState.resizeHandle)
      const fromBottom = ['s', 'sw', 'se'].includes(dragState.resizeHandle)

      if (fromRight) w = dragState.startElW + dx
      if (fromBottom) h = dragState.startElH + dy

      if (fromLeft) {
        const maxX = dragState.startElX + dragState.startElW - minW
        x = Math.min(dragState.startElX + dx, maxX)
        w = dragState.startElW + (dragState.startElX - x)
      }

      if (fromTop) {
        const maxY = dragState.startElY + dragState.startElH - minH
        y = Math.min(dragState.startElY + dy, maxY)
        h = dragState.startElH + (dragState.startElY - y)
      }

      w = Math.max(minW, w)
      h = Math.max(minH, h)
      x = Math.max(0, x)
      y = Math.max(0, y)

      if (x + w > options.canvas.width) {
        if (fromLeft && !fromRight) x = options.canvas.width - w
        else w = options.canvas.width - x
      }
      if (y + h > options.canvas.height) {
        if (fromTop && !fromBottom) y = options.canvas.height - h
        else h = options.canvas.height - y
      }

      w = Math.max(minW, w)
      h = Math.max(minH, h)
      x = Math.min(Math.max(0, x), Math.max(0, options.canvas.width - w))
      y = Math.min(Math.max(0, y), Math.max(0, options.canvas.height - h))

      item.x = x
      item.y = y
      item.w = w
      item.h = h
      options.clearGuides()
      return
    }

    if (dragState.mode === 'rotate') {
      const cx = dragState.startElX + dragState.startElW / 2
      const cy = dragState.startElY + dragState.startElH / 2
      const stage = ev.currentTarget as HTMLElement
      const rect = stage.getBoundingClientRect()
      const px = (ev.clientX - rect.left) / (options.zoom.value / 100)
      const py = (ev.clientY - rect.top) / (options.zoom.value / 100)
      const currentAngle = Math.atan2(py - cy, px - cx)
      const delta = ((currentAngle - dragState.startAngle) * 180) / Math.PI
      item.rotate = Math.round((dragState.startRotate + delta) % 360)
      options.clearGuides()
    }
  }

  return { dragState, startElementDrag, stopElementDrag, applyDragMove }
}
