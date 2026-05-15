import { computed, onMounted, watch } from 'vue'
import { api } from '../api'
import type { ElementItem, PosterPayload } from '../types/editor'

export function usePosterPersistence(options: {
  authUserId?: number
  canvas: Record<string, unknown>
  elements: { value: ElementItem[] }
  applyPayload: (payload: PosterPayload) => void
  buildPayload: () => PosterPayload
  currentPosterId: { value: number | null }
}) {
  // 负责三件事：本地草稿、后端自动保存、图片签名 URL 续签
  let saveTimer: number | null = null
  const draftKey = computed(
    () => `poster_draft_${options.authUserId ?? 'guest'}`
  )

  async function ensureSignedURL(item: ElementItem) {
    if (item.type !== 'image' || !item.ossKey) return
    const now = Math.floor(Date.now() / 1000)
    if (item.src && item.signedExpireAt && item.signedExpireAt - now > 30)
      return
    const { data } = await api.post<{ url: string; expireAt: number }>(
      '/api/oss/sign-url',
      { key: item.ossKey }
    )
    item.src = data.url
    item.signedExpireAt = data.expireAt
  }

  function ensureSignedURLForElements() {
    options.elements.value.forEach((el) => {
      void ensureSignedURL(el)
    })
  }

  function saveDraftLocal() {
    localStorage.setItem(draftKey.value, JSON.stringify(options.buildPayload()))
  }

  function loadDraftLocal(): boolean {
    const raw = localStorage.getItem(draftKey.value)
    if (!raw) return false
    try {
      options.applyPayload(JSON.parse(raw) as PosterPayload)
      return true
    } catch {
      return false
    }
  }

  async function loadLatestPoster() {
    const { data } = await api.get('/api/posters')
    if (!Array.isArray(data) || data.length === 0) return
    const latest = data[0]
    options.currentPosterId.value = latest.id
    if (!latest.data) return
    options.applyPayload(JSON.parse(latest.data) as PosterPayload)
  }

  async function savePosterNow() {
    const payload = options.buildPayload()
    const { data } = await api.post('/api/posters/save', {
      id: options.currentPosterId.value ?? 0,
      title: '自动保存',
      data: JSON.stringify(payload)
    })
    if (data?.id) options.currentPosterId.value = data.id
  }

  function scheduleSave() {
    if (saveTimer) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(() => void savePosterNow(), 600)
  }

  onMounted(async () => {
    const hasLocalDraft = loadDraftLocal()
    if (!hasLocalDraft) {
      await loadLatestPoster()
      saveDraftLocal()
    }
    ensureSignedURLForElements()
  })

  watch(
    [options.elements, () => ({ ...options.canvas })],
    () => {
      saveDraftLocal()
      scheduleSave()
    },
    { deep: true }
  )

  return {
    ensureSignedURL,
    ensureSignedURLForElements,
    saveDraftLocal,
    loadDraftLocal,
    loadLatestPoster,
    savePosterNow,
    scheduleSave
  }
}
