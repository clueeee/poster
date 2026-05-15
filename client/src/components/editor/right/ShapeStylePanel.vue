<script setup lang="ts">
type ShapeAlign = 'left' | 'center' | 'right'
type ShapeItem = {
  fill?: string
  stroke?: string
  strokeWidth?: number
  shadow?: boolean
  shadowColor?: string
  shadowX?: number
  shadowY?: number
  shadowBlur?: number
  x: number
  w: number
}
const props = defineProps<{
  selected: ShapeItem
  palette: string[]
  shapeAlignTools: ShapeAlign[]
  canvas: { width: number }
}>()
</script>
<template>
  <div>
    <h3>图形</h3>
    <div class="sub-title">当前背景色</div>
    <input
      type="color"
      class="color-input block"
      v-model="props.selected.fill"
    />
    <div class="sub-title">推荐颜色</div>
    <div class="palette-grid">
      <button
        v-for="c in props.palette"
        :key="`shape-${c}`"
        :style="{ background: c }"
        @click="props.selected.fill = c"
      />
    </div>
    <div class="field-label split">
      描边<label class="switch"
        ><input
          type="checkbox"
          :checked="(props.selected.strokeWidth || 0) > 0"
          @change="
            props.selected.strokeWidth = ($event.target as HTMLInputElement)
              .checked
              ? 2
              : 0
          "
        /><span>开启</span></label
      >
    </div>
    <div v-if="(props.selected.strokeWidth || 0) > 0" class="shadow-box">
      <div class="field-label">颜色</div>
      <input
        type="color"
        class="color-input block"
        v-model="props.selected.stroke"
      />
      <div class="field-label">粗细</div>
      <input
        type="number"
        min="1"
        max="20"
        class="field-input"
        v-model.number="props.selected.strokeWidth"
      />
    </div>
    <div class="field-label split">
      阴影<label class="switch"
        ><input type="checkbox" v-model="props.selected.shadow" /><span
          >开启</span
        ></label
      >
    </div>
    <div v-if="props.selected.shadow" class="shadow-box">
      <div class="field-label">颜色</div>
      <input
        type="color"
        class="color-input block"
        v-model="props.selected.shadowColor"
      />
      <div class="field-label">水平</div>
      <input
        type="number"
        class="field-input"
        v-model.number="props.selected.shadowX"
      />
      <div class="field-label">垂直</div>
      <input
        type="number"
        class="field-input"
        v-model.number="props.selected.shadowY"
      />
      <div class="field-label">模糊</div>
      <input
        type="number"
        min="0"
        class="field-input"
        v-model.number="props.selected.shadowBlur"
      />
    </div>
    <div class="sub-title">排版</div>
    <div class="toggle-row">
      <button
        v-for="align in props.shapeAlignTools"
        :key="align"
        class="mini-btn"
        @click="
          props.selected.x =
            align === 'left'
              ? 0
              : align === 'center'
                ? Math.max((props.canvas.width - props.selected.w) / 2, 0)
                : Math.max(props.canvas.width - props.selected.w, 0)
        "
      >
        {{ align === 'left' ? '左' : align === 'center' ? '中' : '右' }}
      </button>
    </div>
  </div>
</template>
