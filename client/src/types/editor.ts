export type ElType = 'text' | 'shape' | 'image'
export type TextAlign = 'left' | 'center' | 'right'
export type ShapeCategory = 'basic' | 'festival' | 'other'
export type ShapeAlign = 'left' | 'center' | 'right'

export type ElementItem = {
  id: number
  type: ElType
  x: number
  y: number
  w: number
  h: number
  rotate: number
  opacity: number

  text?: string
  color?: string
  fontSize?: number
  fontFamily?: string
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

  fill?: string
  stroke?: string
  strokeWidth?: number
  shapeSvg?: string
  shapeCategory?: ShapeCategory
  shapeName?: string

  src?: string
  ossKey?: string
  signedExpireAt?: number
}

export type ShapeMaterial = {
  id: string
  name: string
  category: ShapeCategory
  svg: string
  defaultFill: string
}

export type ImageMaterial = {
  id: string
  name: string
  src: string
  from: 'preset' | 'upload' | 'ai'
  ossKey?: string
}

export type OssStsResp = {
  accessKeyId: string
  accessKeySecret: string
  securityToken: string
  bucket: string
  region: string
  dir: string
}

export type DragMode = 'move' | 'resize' | 'rotate'
export type ResizeHandle = 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se'

export type PosterPayload = {
  canvas: {
    width: number
    height: number
    lockRatio: boolean
    bgMode: string
    bgColor: string
    bgImage: string
  }
  elements: ElementItem[]
}
