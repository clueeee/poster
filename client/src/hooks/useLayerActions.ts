import type { ElementItem } from '../types/editor'

export function useLayerActions(options: {
  canvas: { width: number; height: number }
  elements: { value: ElementItem[] }
  selectedId: { value: number | null }
  contextMenu: { targetId: number | null; visible: boolean }
  selected: { value: ElementItem | null }
  pushHistorySnapshot: () => void
}) {
  // 图层顺序、删除、对齐等编辑操作
  function moveLayerUp(id: number) {
    options.pushHistorySnapshot()
    const idx = options.elements.value.findIndex((e) => e.id === id)
    if (idx < 0 || idx >= options.elements.value.length - 1) return
    const [item] = options.elements.value.splice(idx, 1)
    options.elements.value.splice(idx + 1, 0, item)
  }

  function moveLayerDown(id: number) {
    options.pushHistorySnapshot()
    const idx = options.elements.value.findIndex((e) => e.id === id)
    if (idx <= 0) return
    const [item] = options.elements.value.splice(idx, 1)
    options.elements.value.splice(idx - 1, 0, item)
  }

  function moveLayerTop(id: number) {
    options.pushHistorySnapshot()
    const idx = options.elements.value.findIndex((e) => e.id === id)
    if (idx < 0 || idx === options.elements.value.length - 1) return
    const [item] = options.elements.value.splice(idx, 1)
    options.elements.value.push(item)
  }

  function moveLayerBottom(id: number) {
    options.pushHistorySnapshot()
    const idx = options.elements.value.findIndex((e) => e.id === id)
    if (idx <= 0) return
    const [item] = options.elements.value.splice(idx, 1)
    options.elements.value.unshift(item)
  }

  function deleteElement(id: number) {
    const idx = options.elements.value.findIndex((e) => e.id === id)
    if (idx < 0) return
    options.pushHistorySnapshot()
    options.elements.value.splice(idx, 1)
    if (options.selectedId.value === id) options.selectedId.value = null
    if (options.contextMenu.targetId === id) {
      options.contextMenu.targetId = null
      options.contextMenu.visible = false
    }
  }

  function deleteSelectedElement() {
    if (options.selectedId.value == null) return
    deleteElement(options.selectedId.value)
  }

  function alignHorizontalCenter() {
    if (!options.selected.value) return
    options.pushHistorySnapshot()
    options.selected.value.x = Math.max(
      (options.canvas.width - options.selected.value.w) / 2,
      0
    )
  }

  function alignVerticalCenter() {
    if (!options.selected.value) return
    options.pushHistorySnapshot()
    options.selected.value.y = Math.max(
      (options.canvas.height - options.selected.value.h) / 2,
      0
    )
  }

  return {
    moveLayerUp,
    moveLayerDown,
    moveLayerTop,
    moveLayerBottom,
    deleteElement,
    deleteSelectedElement,
    alignHorizontalCenter,
    alignVerticalCenter
  }
}
