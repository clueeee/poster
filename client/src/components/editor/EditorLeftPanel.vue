<script setup lang="ts">
import { computed, ref } from 'vue'

type ShapeCategory = 'basic' | 'festival' | 'other'
type ShapeMaterial = {
  id: string
  name: string
  category: ShapeCategory
  svg: string
  defaultFill: string
}

type ImageMaterial = {
  id: string
  name: string
  src: string
  from: 'preset' | 'upload' | 'ai'
  ossKey?: string
}

const props = defineProps<{
  leftTab: 'text' | 'shape' | 'image'
  isAddingText: boolean
  activeShapeCategory: ShapeCategory
  shapeCategoryLabel: Record<ShapeCategory, string>
  shapeMaterials: ShapeMaterial[]
  isPlacingShape: boolean
  pendingShapeName?: string
  uploading: boolean
  aiGenerating: boolean
  aiPrompt: string
  imageMaterials: ImageMaterial[]
}>()

const emit = defineEmits<{
  (e: 'add-text'): void
  (e: 'update:activeShapeCategory', v: ShapeCategory): void
  (e: 'start-place-shape', item: ShapeMaterial): void
  (e: 'file-change', ev: Event): void
  (e: 'update:aiPrompt', v: string): void
  (e: 'generate-ai-image'): void
  (e: 'place-image-material', item: ImageMaterial): void
}>()

const filteredShapes = computed(() =>
  props.shapeMaterials.filter(
    (item) => item.category === props.activeShapeCategory
  )
)
const fileInputRef = ref<HTMLInputElement | null>(null)

function triggerUpload() {
  fileInputRef.value?.click()
}
</script>

<template>
  <aside class="left-panel">
    <button
      v-if="leftTab === 'text'"
      class="add-btn"
      :class="{ active: isAddingText }"
      @click="emit('add-text')"
    >
      {{ isAddingText ? '在画布上单击或拖拽绘制文本框' : '添加文本' }}
    </button>

    <div v-if="leftTab === 'shape'" class="shape-panel">
      <div class="shape-category-tabs">
        <button
          v-for="category in ['basic', 'festival', 'other'] as ShapeCategory[]"
          :key="category"
          class="category-btn"
          :class="{ active: activeShapeCategory === category }"
          @click="emit('update:activeShapeCategory', category)"
        >
          {{ shapeCategoryLabel[category] }}
        </button>
      </div>
      <div class="shape-tip" v-if="isPlacingShape">
        在画布上单击或拖拽放置{{ pendingShapeName }}
      </div>
      <div class="shape-grid">
        <button
          v-for="item in filteredShapes"
          :key="item.id"
          class="shape-item"
          @click="emit('start-place-shape', item)"
        >
          <span
            class="shape-svg"
            :style="{ color: item.defaultFill }"
            v-html="item.svg"
          ></span>
          <span class="shape-name">{{ item.name }}</span>
        </button>
      </div>
    </div>

    <div v-if="leftTab === 'image'" class="image-panel">
      <div class="image-actions">
        <button class="add-btn" :disabled="uploading" @click="triggerUpload">
          {{ uploading ? '上传中...' : '上传图片' }}
        </button>
        <input
          ref="fileInputRef"
          type="file"
          accept="image/*"
          class="hidden-file"
          @change="emit('file-change', $event)"
        />
      </div>
      <div class="ai-box">
        <textarea
          :value="aiPrompt"
          class="ai-input"
          placeholder="输入提示词，调用后端中间接口生成图片"
          @input="
            emit(
              'update:aiPrompt',
              ($event.target as HTMLTextAreaElement).value
            )
          "
        ></textarea>
        <button
          class="add-btn"
          :disabled="aiGenerating"
          @click="emit('generate-ai-image')"
        >
          {{ aiGenerating ? '生成中...' : '生成图片' }}
        </button>
      </div>
      <div class="material-grid">
        <button
          v-for="item in imageMaterials"
          :key="item.id"
          class="material-item"
          @click="emit('place-image-material', item)"
        >
          <img :src="item.src" :alt="item.name" />
          <span>{{ item.name }}</span>
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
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
.shape-panel {
  display: grid;
  grid-template-rows: auto auto auto;
  gap: 8px;
  align-content: start;
}
.image-panel {
  display: grid;
  grid-template-rows: auto auto auto;
  gap: 10px;
  align-content: start;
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
  align-content: start;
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
