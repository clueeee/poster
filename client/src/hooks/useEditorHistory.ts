import { computed, ref } from 'vue'
import type { PosterPayload } from '../types/editor'

export function useEditorHistory(options: {
  buildPayload: () => PosterPayload
  applyPayload: (payload: PosterPayload) => void
  maxSnapshots?: number
}) {
  const undoStack = ref<PosterPayload[]>([])
  const redoStack = ref<PosterPayload[]>([])
  const isRestoringHistory = ref(false)
  const maxSnapshots = options.maxSnapshots ?? 100

  const canUndo = computed(() => undoStack.value.length > 0)
  const canRedo = computed(() => redoStack.value.length > 0)

  function clonePayload(payload: PosterPayload): PosterPayload {
    return {
      canvas: { ...payload.canvas },
      elements: payload.elements.map((el) => ({ ...el }))
    }
  }

  function pushHistorySnapshot() {
    if (isRestoringHistory.value) return
    undoStack.value.push(clonePayload(options.buildPayload()))
    if (undoStack.value.length > maxSnapshots) undoStack.value.shift()
    redoStack.value = []
  }

  function undo() {
    if (!undoStack.value.length) return
    const previous = undoStack.value.pop()
    if (!previous) return
    redoStack.value.push(clonePayload(options.buildPayload()))
    isRestoringHistory.value = true
    options.applyPayload(clonePayload(previous))
    isRestoringHistory.value = false
  }

  function redo() {
    if (!redoStack.value.length) return
    const next = redoStack.value.pop()
    if (!next) return
    undoStack.value.push(clonePayload(options.buildPayload()))
    isRestoringHistory.value = true
    options.applyPayload(clonePayload(next))
    isRestoringHistory.value = false
  }

  return {
    canUndo,
    canRedo,
    pushHistorySnapshot,
    undo,
    redo
  }
}
