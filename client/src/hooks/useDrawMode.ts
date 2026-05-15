import {
  MIN_IMAGE_SIZE,
  MIN_SHAPE_SIZE,
  MIN_TEXT_H,
  MIN_TEXT_W
} from '../constants/editor'
import type { ShapeMaterial } from '../types/editor'

export function useDrawMode(options: {
  zoom: { value: number }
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
}) {
  function getCanvasPoint(ev: MouseEvent) {
    const target = ev.currentTarget as HTMLElement
    const rect = target.getBoundingClientRect()
    return {
      x: (ev.clientX - rect.left) / (options.zoom.value / 100),
      y: (ev.clientY - rect.top) / (options.zoom.value / 100)
    }
  }

  function hasActiveDrawing() {
    return (
      options.isTextDrawing.value ||
      options.isShapeDrawing.value ||
      options.isImageDrawing.value
    )
  }

  function cancelPlacingModes() {
    if (options.isAddingText.value) options.isAddingText.value = false
    if (options.isPlacingShape.value) {
      options.isPlacingShape.value = false
      options.pendingShape.value = null
    }
    if (options.isPlacingImage.value) {
      options.isPlacingImage.value = false
      options.pendingImage.value = null
    }
  }

  function onCanvasMouseDown(ev: MouseEvent) {
    if (options.isAddingText.value) {
      const p = getCanvasPoint(ev)
      options.textDraft.startX = p.x
      options.textDraft.startY = p.y
      options.textDraft.x = p.x
      options.textDraft.y = p.y
      options.textDraft.w = 0
      options.textDraft.h = 0
      options.isTextDrawing.value = true
      return true
    }
    if (options.isPlacingShape.value && options.pendingShape.value) {
      const p = getCanvasPoint(ev)
      options.shapeDraft.startX = p.x
      options.shapeDraft.startY = p.y
      options.shapeDraft.x = p.x
      options.shapeDraft.y = p.y
      options.shapeDraft.w = 0
      options.shapeDraft.h = 0
      options.isShapeDrawing.value = true
      return true
    }

    if (options.isPlacingImage.value && options.pendingImage.value) {
      const p = getCanvasPoint(ev)
      options.imageDraft.startX = p.x
      options.imageDraft.startY = p.y
      options.imageDraft.x = p.x
      options.imageDraft.y = p.y
      options.imageDraft.w = 0
      options.imageDraft.h = 0
      options.isImageDrawing.value = true
      return true
    }

    return false
  }

  function onCanvasMouseMove(ev: MouseEvent) {
    if (options.isAddingText.value && options.isTextDrawing.value) {
      const p = getCanvasPoint(ev)
      options.textDraft.x = Math.min(options.textDraft.startX, p.x)
      options.textDraft.y = Math.min(options.textDraft.startY, p.y)
      options.textDraft.w = Math.abs(p.x - options.textDraft.startX)
      options.textDraft.h = Math.abs(p.y - options.textDraft.startY)
      return true
    }

    if (options.isPlacingShape.value && options.isShapeDrawing.value) {
      const p = getCanvasPoint(ev)
      options.shapeDraft.x = Math.min(options.shapeDraft.startX, p.x)
      options.shapeDraft.y = Math.min(options.shapeDraft.startY, p.y)
      options.shapeDraft.w = Math.abs(p.x - options.shapeDraft.startX)
      options.shapeDraft.h = Math.abs(p.y - options.shapeDraft.startY)
      return true
    }

    if (options.isPlacingImage.value && options.isImageDrawing.value) {
      const p = getCanvasPoint(ev)
      options.imageDraft.x = Math.min(options.imageDraft.startX, p.x)
      options.imageDraft.y = Math.min(options.imageDraft.startY, p.y)
      options.imageDraft.w = Math.abs(p.x - options.imageDraft.startX)
      options.imageDraft.h = Math.abs(p.y - options.imageDraft.startY)
      return true
    }

    return false
  }

  function onCanvasMouseUp() {
    if (options.isAddingText.value && options.isTextDrawing.value) {
      const isClick = options.textDraft.w < 4 && options.textDraft.h < 4
      if (isClick)
        options.createTextElement(options.textDraft.x, options.textDraft.y)
      else
        options.createTextElement(
          options.textDraft.x,
          options.textDraft.y,
          Math.max(options.textDraft.w, MIN_TEXT_W),
          Math.max(options.textDraft.h, MIN_TEXT_H)
        )
      return true
    }

    if (
      options.isPlacingShape.value &&
      options.isShapeDrawing.value &&
      options.pendingShape.value
    ) {
      const isClick = options.shapeDraft.w < 4 && options.shapeDraft.h < 4
      if (isClick)
        options.createShapeElement(
          options.pendingShape.value,
          options.shapeDraft.x,
          options.shapeDraft.y
        )
      else
        options.createShapeElement(
          options.pendingShape.value,
          options.shapeDraft.x,
          options.shapeDraft.y,
          Math.max(options.shapeDraft.w, MIN_SHAPE_SIZE),
          Math.max(options.shapeDraft.h, MIN_SHAPE_SIZE)
        )
      return true
    }

    if (
      options.isPlacingImage.value &&
      options.isImageDrawing.value &&
      options.pendingImage.value
    ) {
      const isClick = options.imageDraft.w < 4 && options.imageDraft.h < 4
      if (isClick)
        options.createImageElement(
          options.pendingImage.value,
          options.imageDraft.x,
          options.imageDraft.y
        )
      else
        options.createImageElement(
          options.pendingImage.value,
          options.imageDraft.x,
          options.imageDraft.y,
          Math.max(options.imageDraft.w, MIN_IMAGE_SIZE),
          Math.max(options.imageDraft.h, MIN_IMAGE_SIZE)
        )
      options.isPlacingImage.value = false
      options.isImageDrawing.value = false
      options.pendingImage.value = null
      return true
    }

    return false
  }

  return {
    hasActiveDrawing,
    cancelPlacingModes,
    onCanvasMouseDown,
    onCanvasMouseMove,
    onCanvasMouseUp
  }
}
