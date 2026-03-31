export type ShapeType = 'rectangle' | 'diamond' | 'circle' | 'text'
export type AnchorSide = 'top' | 'right' | 'bottom' | 'left'

export interface NodeStyle {
  fill: string
  stroke: string
  strokeWidth: number
  fontSize: number
  fontColor: string
}

export interface DiagramNode {
  id: string
  type: ShapeType
  x: number
  y: number
  width: number
  height: number
  label: string
  style: NodeStyle
}

export interface EdgeStyle {
  stroke: string
  strokeWidth: number
  arrowEnd: boolean
  dashed: boolean
}

export interface DiagramEdge {
  id: string
  fromNodeId: string
  toNodeId: string
  fromAnchor: AnchorSide
  toAnchor: AnchorSide
  label: string
  style: EdgeStyle
}

export interface Viewport {
  x: number
  y: number
  scale: number
}

export interface Diagram {
  id: string
  version: '1.0'
  name: string
  createdAt: string
  updatedAt: string
  viewport: Viewport
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

export const DEFAULT_NODE_STYLE: NodeStyle = {
  fill: '#ffffff',
  stroke: '#4a4a4a',
  strokeWidth: 2,
  fontSize: 14,
  fontColor: '#1a1a1a',
}

export const DEFAULT_EDGE_STYLE: EdgeStyle = {
  stroke: '#555555',
  strokeWidth: 2,
  arrowEnd: true,
  dashed: false,
}
