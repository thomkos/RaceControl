import React from 'react'
import { Arrow, Text, Group } from 'react-konva'
import { DiagramEdge, DiagramNode } from '../../types/diagram'
import { getAnchorPoint, getBezierPoints } from '../../utils/geometry'

interface Props {
  edge: DiagramEdge
  fromNode: DiagramNode
  toNode: DiagramNode
  isSelected: boolean
  onSelect: (id: string, additive: boolean) => void
}

export const EdgeLine = React.memo(function EdgeLine({
  edge, fromNode, toNode, isSelected, onSelect,
}: Props) {
  const fp = getAnchorPoint(fromNode, edge.fromAnchor)
  const tp = getAnchorPoint(toNode,   edge.toAnchor)
  const pts = getBezierPoints(fp.x, fp.y, edge.fromAnchor, tp.x, tp.y, edge.toAnchor)
  const { stroke, strokeWidth, arrowEnd, dashed } = edge.style

  const midX = (fp.x + tp.x) / 2
  const midY = (fp.y + tp.y) / 2

  return (
    <Group>
      <Arrow
        points={pts}
        tension={0}         // We supply bezier manually via points quadratic is not needed
        bezier
        stroke={isSelected ? '#2563eb' : stroke}
        strokeWidth={isSelected ? strokeWidth + 1 : strokeWidth}
        fill={arrowEnd ? (isSelected ? '#2563eb' : stroke) : 'transparent'}
        pointerLength={10}
        pointerWidth={8}
        dash={dashed ? [8, 4] : undefined}
        onClick={(e) => { e.cancelBubble = true; onSelect(edge.id, e.evt.shiftKey) }}
        hitStrokeWidth={12}
      />
      {edge.label && (
        <Text
          x={midX - 40}
          y={midY - 10}
          width={80}
          text={edge.label}
          fontSize={12}
          fill="#444"
          align="center"
          listening={false}
        />
      )}
    </Group>
  )
})
