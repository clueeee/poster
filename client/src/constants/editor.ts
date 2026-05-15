import type { ShapeAlign, ShapeCategory, ShapeMaterial } from '../types/editor'

export const MIN_TEXT_W = 120
export const MIN_TEXT_H = 44
export const MIN_SHAPE_SIZE = 32
export const MIN_IMAGE_SIZE = 24
export const SNAP_THRESHOLD = 6

export const shapeMaterials: ShapeMaterial[] = [
  {
    id: 'basic-rect',
    name: '矩形',
    category: 'basic',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="10" width="80" height="80" rx="8" fill="currentColor"/></svg>`
  },
  {
    id: 'basic-circle',
    name: '圆形',
    category: 'basic',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><circle cx="50" cy="50" r="40" fill="currentColor"/></svg>`
  },
  {
    id: 'festival-lantern',
    name: '灯笼',
    category: 'festival',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M50 8c16 0 26 11 26 24 0 8-3 15-8 20v21h-8v10h-20V73h-8V52c-5-5-8-12-8-20C24 19 34 8 50 8zm0 12c-8 0-14 6-14 13 0 7 6 13 14 13s14-6 14-13c0-7-6-13-14-13z"/><rect x="47" y="83" width="6" height="12" fill="currentColor"/></svg>`
  },
  {
    id: 'festival-cloud',
    name: '祥云',
    category: 'festival',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M31 61h53c13 0 24-9 24-21S97 18 84 18c-4 0-8 1-11 2C67 11 56 5 44 5 29 5 17 14 13 27 5 29 0 36 0 44c0 9 7 17 16 17h15z"/></svg>`
  },
  {
    id: 'other-star',
    name: '星形',
    category: 'other',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><polygon fill="currentColor" points="50,8 61,37 92,37 67,55 76,86 50,67 24,86 33,55 8,37 39,37"/></svg>`
  },
  {
    id: 'other-heart',
    name: '爱心',
    category: 'other',
    defaultFill: '#ec4899',
    svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M50 87 13 50C1 38 1 20 15 11c10-7 24-4 32 5l3 3 3-3c8-9 22-12 32-5 14 9 14 27 2 39L50 87z"/></svg>`
  }
]

export const fontOptions = [
  'Arial',
  'Helvetica',
  'Times New Roman',
  'Georgia',
  'Verdana',
  'Trebuchet MS',
  'Microsoft YaHei',
  'PingFang SC',
  'SimHei'
]

export const shapeCategoryLabel: Record<ShapeCategory, string> = {
  basic: '基础',
  festival: '节日',
  other: '其它'
}

export const palette = [
  '#d9d9d9',
  '#f44336',
  '#ff9800',
  '#ffc107',
  '#ffeb3b',
  '#8bc34a',
  '#4caf50',
  '#00bcd4',
  '#2196f3',
  '#3f51b5',
  '#9c27b0',
  '#e91e63',
  '#795548',
  '#607d8b',
  '#9e9e9e',
  '#673ab7',
  '#03a9f4',
  '#009688',
  '#8bc34a',
  '#cddc39',
  '#ff5722',
  '#000000'
]

export const shapeAlignTools: ShapeAlign[] = ['left', 'center', 'right']
