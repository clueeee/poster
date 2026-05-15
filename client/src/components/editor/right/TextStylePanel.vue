<script setup lang="ts">
type TextAlign = 'left' | 'center' | 'right'
type ElementItem = {
  x: number
  y: number
  w: number
  h: number
  opacity: number
  fontFamily?: string
  fontSize?: number
  color?: string
  bold?: boolean
  italic?: boolean
  underline?: boolean
  strike?: boolean
  align?: TextAlign
  letterSpacing?: number
  lineHeight?: number
  shadow?: boolean
  shadowColor?: string
  shadowX?: number
  shadowY?: number
  shadowBlur?: number
}
const props = defineProps<{ selected: ElementItem; fontOptions: string[] }>()
const emit = defineEmits<{
  (e: 'align-horizontal-center'): void
  (e: 'align-vertical-center'): void
}>()
</script>
<template>
  <div class="text-style-panel">
    <h3>文本</h3>

    <div class="sub-title">文字样式</div>

    <div class="row-item">
      <span class="row-label">字体</span>
      <select v-model="props.selected.fontFamily" class="field-input compact">
        <option v-for="f in fontOptions" :key="f" :value="f">{{ f }}</option>
      </select>
    </div>

    <div class="row-item two-col">
      <div>
        <span class="row-label">字号</span>
        <input
          type="number"
          min="8"
          max="300"
          class="field-input compact"
          v-model.number="props.selected.fontSize"
        />
      </div>
      <div>
        <span class="row-label">颜色</span>
        <input
          type="color"
          class="color-input block compact-color"
          v-model="props.selected.color"
        />
      </div>
    </div>

    <div class="row-item">
      <span class="row-label">样式</span>
      <div class="toggle-row four icon-row">
        <button
          class="mini-btn"
          :class="{ active: props.selected.bold }"
          @click="props.selected.bold = !props.selected.bold"
        >
          <strong>B</strong>
        </button>
        <button
          class="mini-btn"
          :class="{ active: props.selected.italic }"
          @click="props.selected.italic = !props.selected.italic"
        >
          <em>I</em>
        </button>
        <button
          class="mini-btn"
          :class="{ active: props.selected.underline }"
          @click="props.selected.underline = !props.selected.underline"
        >
          <span style="text-decoration: underline">U</span>
        </button>
        <button
          class="mini-btn"
          :class="{ active: props.selected.strike }"
          @click="props.selected.strike = !props.selected.strike"
        >
          <span style="text-decoration: line-through">S</span>
        </button>
      </div>
    </div>

    <div class="row-item">
      <span class="row-label">对齐</span>
      <div class="toggle-row icon-row">
        <button
          class="mini-btn"
          :class="{ active: props.selected.align === 'left' }"
          @click="props.selected.align = 'left'"
        >
          ≡
        </button>
        <button
          class="mini-btn"
          :class="{ active: props.selected.align === 'center' }"
          @click="props.selected.align = 'center'"
        >
          ≣
        </button>
        <button
          class="mini-btn"
          :class="{ active: props.selected.align === 'right' }"
          @click="props.selected.align = 'right'"
        >
          ☰
        </button>
      </div>
    </div>

    <div class="row-item two-col">
      <div>
        <span class="row-label">字间距</span>
        <input
          type="number"
          step="0.5"
          class="field-input compact"
          v-model.number="props.selected.letterSpacing"
        />
      </div>
      <div>
        <span class="row-label">行间距</span>
        <input
          type="number"
          min="0.8"
          max="3"
          step="0.1"
          class="field-input compact"
          v-model.number="props.selected.lineHeight"
        />
      </div>
    </div>

    <div class="row-item two-col">
      <div>
        <span class="row-label">透明度</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          v-model.number="props.selected.opacity"
          class="slider"
        />
      </div>
      <div>
        <span class="row-label">数值</span>
        <input
          type="number"
          min="0"
          max="100"
          class="field-input compact"
          :value="Math.round((props.selected.opacity || 0) * 100)"
          @input="
            props.selected.opacity =
              Number(($event.target as HTMLInputElement).value || 0) / 100
          "
        />
      </div>
    </div>

    <div class="field-label split shadow-title">
      阴影<label class="switch"
        ><input type="checkbox" v-model="props.selected.shadow"
      /></label>
    </div>
    <div v-if="props.selected.shadow" class="shadow-box">
      <div class="row-item">
        <span class="row-label">颜色</span>
        <input
          type="color"
          class="color-input block compact-color"
          v-model="props.selected.shadowColor"
        />
      </div>
      <div class="row-item two-col">
        <div>
          <span class="row-label">水平</span>
          <input
            type="number"
            class="field-input compact"
            v-model.number="props.selected.shadowX"
          />
        </div>
        <div>
          <span class="row-label">垂直</span>
          <input
            type="number"
            class="field-input compact"
            v-model.number="props.selected.shadowY"
          />
        </div>
      </div>
      <div class="row-item">
        <span class="row-label">模糊</span>
        <input
          type="number"
          min="0"
          class="field-input compact"
          v-model.number="props.selected.shadowBlur"
        />
      </div>
    </div>

    <div class="sub-title">排版</div>
    <div class="toggle-row">
      <button class="mini-btn" @click="emit('align-horizontal-center')">
        水平居中
      </button>
      <button class="mini-btn" @click="emit('align-vertical-center')">
        垂直居中
      </button>
    </div>
  </div>
</template>

<style scoped>
.text-style-panel {
  display: grid;
  gap: 10px;
}
.row-item {
  display: grid;
  gap: 6px;
}
.row-item.two-col {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.row-label {
  font-size: 12px;
  color: #666;
}
.compact {
  height: 30px;
}
.compact-color {
  height: 30px;
  padding: 2px;
}
.icon-row .mini-btn {
  font-size: 14px;
}
.slider {
  width: 100%;
  height: 30px;
}
.shadow-title {
  margin-top: 2px;
  margin-bottom: 0;
}
</style>
