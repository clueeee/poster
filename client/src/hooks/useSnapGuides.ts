import { reactive } from 'vue'
import { SNAP_THRESHOLD } from '../constants/editor'
import type { ElementItem } from '../types/editor'

export function useSnapGuides(options: {
  canvas: { width: number; height: number }
  elements: { value: ElementItem[] }
}) {
  const guides = reactive({
    v: [] as number[],
    h: [] as number[]
  })

  function clearGuides() {
    guides.v = []
    guides.h = []
  }

  function setGuides(v: number[], h: number[]) {
    guides.v = [...new Set(v)]
    guides.h = [...new Set(h)]
  }

  function snapAxis(raw: number, candidates: number[]) {
    let value = raw
    let guide: number | null = null
    let minDiff = Number.POSITIVE_INFINITY
    for (const c of candidates) {
      const diff = Math.abs(raw - c)
      if (diff < minDiff) {
        minDiff = diff
        guide = c
      }
    }
    if (guide != null && minDiff <= SNAP_THRESHOLD) value = guide
    return { value, guide }
  }

  function collectAxisCandidates(axis: 'x' | 'y', excludeId: number) {
    const list =
      axis === 'x'
        ? [0, options.canvas.width / 2, options.canvas.width]
        : [0, options.canvas.height / 2, options.canvas.height]

    for (const it of options.elements.value) {
      if (it.id === excludeId) continue
      if (axis === 'x') list.push(it.x, it.x + it.w / 2, it.x + it.w)
      else list.push(it.y, it.y + it.h / 2, it.y + it.h)
    }
    return list
  }

  function snapMove(item: ElementItem, rawX: number, rawY: number) {
    const xCandidates = collectAxisCandidates('x', item.id)
    const yCandidates = collectAxisCandidates('y', item.id)
    const xSnapLeft = snapAxis(rawX, xCandidates)
    const xSnapCenter = snapAxis(rawX + item.w / 2, xCandidates)
    const xSnapRight = snapAxis(rawX + item.w, xCandidates)
    const ySnapTop = snapAxis(rawY, yCandidates)
    const ySnapCenter = snapAxis(rawY + item.h / 2, yCandidates)
    const ySnapBottom = snapAxis(rawY + item.h, yCandidates)

    const xOption = [
      {
        x: xSnapLeft.value,
        g: xSnapLeft.guide,
        d: Math.abs(rawX - xSnapLeft.value)
      },
      {
        x: xSnapCenter.value - item.w / 2,
        g: xSnapCenter.guide,
        d: Math.abs(rawX + item.w / 2 - xSnapCenter.value)
      },
      {
        x: xSnapRight.value - item.w,
        g: xSnapRight.guide,
        d: Math.abs(rawX + item.w - xSnapRight.value)
      }
    ].sort((a, b) => a.d - b.d)[0]

    const yOption = [
      {
        y: ySnapTop.value,
        g: ySnapTop.guide,
        d: Math.abs(rawY - ySnapTop.value)
      },
      {
        y: ySnapCenter.value - item.h / 2,
        g: ySnapCenter.guide,
        d: Math.abs(rawY + item.h / 2 - ySnapCenter.value)
      },
      {
        y: ySnapBottom.value - item.h,
        g: ySnapBottom.guide,
        d: Math.abs(rawY + item.h - ySnapBottom.value)
      }
    ].sort((a, b) => a.d - b.d)[0]

    return {
      x: Math.max(0, Math.min(options.canvas.width - item.w, xOption.x)),
      y: Math.max(0, Math.min(options.canvas.height - item.h, yOption.y)),
      vGuides: xOption.g != null ? [xOption.g] : [],
      hGuides: yOption.g != null ? [yOption.g] : []
    }
  }

  return {
    guides,
    clearGuides,
    setGuides,
    snapAxis,
    collectAxisCandidates,
    snapMove
  }
}
