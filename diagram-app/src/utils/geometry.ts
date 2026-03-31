import { DiagramNode, AnchorSide } from '../types/diagram'

export const GRID_SIZE = 20

export function getAnchorPoint(node: DiagramNode, side: AnchorSide): { x: number; y: number } {
  const { x, y, width, height } = node
  switch (side) {
    case 'top':    return { x: x + width / 2, y }
    case 'right':  return { x: x + width,     y: y + height / 2 }
    case 'bottom': return { x: x + width / 2, y: y + height }
    case 'left':   return { x,                y: y + height / 2 }
  }
}

export function getNearestAnchor(node: DiagramNode, px: number, py: number): AnchorSide {
  const sides: AnchorSide[] = ['top', 'right', 'bottom', 'left']
  let nearest: AnchorSide = 'top'
  let minDist = Infinity
  for (const side of sides) {
    const pt = getAnchorPoint(node, side)
    const dist = Math.hypot(pt.x - px, pt.y - py)
    if (dist < minDist) { minDist = dist; nearest = side }
  }
  return nearest
}

export function snapToGrid(value: number): number {
  return Math.round(value / GRID_SIZE) * GRID_SIZE
}

/** Bezier control points for a curved connector */
export function getBezierPoints(
  x1: number, y1: number, side1: AnchorSide,
  x2: number, y2: number, side2: AnchorSide,
): number[] {
  const TENSION = 80
  const offset = (side: AnchorSide) => {
    switch (side) {
      case 'top':    return [0, -TENSION]
      case 'bottom': return [0,  TENSION]
      case 'left':   return [-TENSION, 0]
      case 'right':  return [ TENSION, 0]
    }
  }
  const [cx1, cy1] = offset(side1)
  const [cx2, cy2] = offset(side2)
  return [x1, y1, x1 + cx1, y1 + cy1, x2 + cx2, y2 + cy2, x2, y2]
}
