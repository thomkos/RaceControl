import type { Shape, AnchorSide, Point } from '../types/diagram';

export function getAnchorPoint(shape: Shape, anchor: AnchorSide): Point {
  switch (anchor) {
    case 'N': return { x: shape.x + shape.width / 2, y: shape.y };
    case 'E': return { x: shape.x + shape.width, y: shape.y + shape.height / 2 };
    case 'S': return { x: shape.x + shape.width / 2, y: shape.y + shape.height };
    case 'W': return { x: shape.x, y: shape.y + shape.height / 2 };
  }
}

export function getAllAnchors(shape: Shape): { anchor: AnchorSide; point: Point }[] {
  return (['N', 'E', 'S', 'W'] as AnchorSide[]).map((anchor) => ({
    anchor,
    point: getAnchorPoint(shape, anchor),
  }));
}

export function getNearestAnchor(shape: Shape, point: Point): { anchor: AnchorSide; point: Point; dist: number } {
  let best = { anchor: 'N' as AnchorSide, point: { x: 0, y: 0 }, dist: Infinity };
  for (const { anchor, point: ap } of getAllAnchors(shape)) {
    const dist = Math.hypot(ap.x - point.x, ap.y - point.y);
    if (dist < best.dist) best = { anchor, point: ap, dist };
  }
  return best;
}

export function isPointInShape(shape: Shape, point: Point): boolean {
  return (
    point.x >= shape.x &&
    point.x <= shape.x + shape.width &&
    point.y >= shape.y &&
    point.y <= shape.y + shape.height
  );
}

export function snapToGrid(value: number, gridSize = 16): number {
  return Math.round(value / gridSize) * gridSize;
}

/** Compute elbow path (orthogonal) between two points with given directions. */
export function elbowPath(from: Point, to: Point): string {
  const mx = (from.x + to.x) / 2;
  return `M ${from.x} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${to.x} ${to.y}`;
}
