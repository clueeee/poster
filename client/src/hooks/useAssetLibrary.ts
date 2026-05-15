import { computed, ref } from 'vue'
import OSS from 'ali-oss'
import { aiApi, ossApi } from '../api'
import type { ImageMaterial } from '../types/editor'

const presetImages: ImageMaterial[] = [
  {
    id: 'preset-1',
    name: '猫咪',
    src: 'https://images.unsplash.com/photo-1511044568932-338cba0ad803?w=900&q=80&auto=format&fit=crop',
    from: 'preset'
  },
  {
    id: 'preset-2',
    name: '山川',
    src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900&q=80&auto=format&fit=crop',
    from: 'preset'
  },
  {
    id: 'preset-3',
    name: '城市',
    src: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=900&q=80&auto=format&fit=crop',
    from: 'preset'
  },
  {
    id: 'preset-4',
    name: '花卉',
    src: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=900&q=80&auto=format&fit=crop',
    from: 'preset'
  }
]

export function useAssetLibrary(options: {
  placeImageMaterial: (payload: { src: string; ossKey?: string }) => void
}) {
  const userImages = ref<ImageMaterial[]>([])
  const aiImages = ref<ImageMaterial[]>([])
  const aiPrompt = ref('')
  const aiGenerating = ref(false)
  const uploading = ref(false)
  const fileInputRef = ref<HTMLInputElement | null>(null)

  const imageMaterials = computed(() => [
    ...aiImages.value,
    ...userImages.value,
    ...presetImages
  ])

  // 进入图片绘制模式
  function placeImageMaterial(item: ImageMaterial) {
    options.placeImageMaterial({ src: item.src, ossKey: item.ossKey })
  }

  function triggerUpload() {
    fileInputRef.value?.click()
  }

  async function onFileChange(ev: Event) {
    const input = ev.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return

    try {
      uploading.value = true
      const { data } = await ossApi.getSts()
      const ext = file.name.includes('.')
        ? file.name.slice(file.name.lastIndexOf('.'))
        : '.png'
      const objectKey = `${data.dir}${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`

      const client = new OSS({
        region: data.region,
        bucket: data.bucket,
        accessKeyId: data.accessKeyId,
        accessKeySecret: data.accessKeySecret,
        stsToken: data.securityToken,
        secure: true
      })

      await client.put(objectKey, file)
      const { data: signed } = await ossApi.signUrl(objectKey)

      const material: ImageMaterial = {
        id: `upload-${Date.now()}`,
        name: file.name,
        src: signed.url,
        from: 'upload',
        ossKey: objectKey
      }
      userImages.value.unshift(material)
      placeImageMaterial(material)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : '上传图片失败，请检查后端接口和 OSS 配置'
      throw new Error(message)
    } finally {
      uploading.value = false
      input.value = ''
    }
  }

  async function generateAIImage() {
    if (!aiPrompt.value.trim()) return
    aiGenerating.value = true
    try {
      const { data } = await aiApi.generateImage(aiPrompt.value.trim())
      const material: ImageMaterial = {
        id: `ai-${Date.now()}`,
        name: aiPrompt.value.slice(0, 20),
        src: data.url,
        from: 'ai'
      }
      aiImages.value.unshift(material)
      placeImageMaterial(material)
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'AI 生成失败，请检查后端接口和 DashScope 配置'
      throw new Error(message)
    } finally {
      aiGenerating.value = false
    }
  }

  return {
    aiPrompt,
    aiGenerating,
    uploading,
    fileInputRef,
    imageMaterials,
    triggerUpload,
    onFileChange,
    generateAIImage,
    placeImageMaterial
  }
}
