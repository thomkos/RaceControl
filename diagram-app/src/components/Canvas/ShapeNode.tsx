import React, { useRef } from 'react'
import { Group, Rect, Ellipse, Line, Text, Circle } from 'react-konva'
import Konva from 'konva'
import { DiagramNode, AnchorSide } from '../../types/diagram'
import { getAnchorPoint } from '../../utils/geometry'

const ANCHOR_SIDES: AnchorSide[] = ['top', 'right', 'bottom', 'left']

interface Props {
  node: DiagramNode
  isSelected: boolean
  isConnecting: boolean
  showAnchors: boolean
  onSelect: (id: string, additive: boolean) => void
  onDragEnd: (id: string, x: number, y: number) => void
  onAnchorClick: (nodeId: string, side: AnchorSide) => void
  onDblClick: (id: string) => void
  onHoverChange: (id: string | null) => void
}

function DiamondPath(props: { node: DiagramNode }) {
  const { node } = props
  const cx = node.width / 2
  const cy = node.height / 2
  return (
    <Line
      points={[cx, 0, node.width, cy, cx, node.height, 0, cy]}
      closed
      fill={node.style.fill}
      stroke={node.style.stroke}
      strokeWidth={node.style.strokeWidth}
      listening={false}
    />
  )
}

export const ShapeNode = React.memo(function ShapeNode({
  node,
  isSelected,
  isConnecting,
  showAnchors,
  onSelect,
  onDragEnd,
  onAnchorClick,
  onDblClick,
  onHoverChange,
}: Props) {
  const groupRef = useRef<Konva.Group>(null)

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onDragEnd(node.id, e.target.x(), e.target.y())
  }

  const renderShape = () => {
    const { fill, stroke, strokeWidth } = node.style
    if (node.type === 'rectangle') {
      return <Rect width={node.width} height={node.height} fill={fill} stroke={stroke} strokeWidth={strokeWidth} cornerRadius={4} listening={false} />
    }
    if (node.type === 'circle') {
      return <Ellipse radiusX={node.width / 2} radiusY={node.height / 2} x={node.width / 2} y={node.height / 2} fill={fill} stroke={stroke} strokeWidth={strokeWidth} listening={false} />
    }
    if (node.type === 'diamond') {
      return <DiamondPath node={node} />
    }
    // text: just a transparent hit area
    return <Rect width={node.width} height={node.height} fill="transparent" listening={false} />
  }

  const renderLabel = () => {
    if (!node.label) return null
    if (node.type === 'text') {
      return (
        <Text
          text={node.label}
          fontSize={node.style.fontSize}
          fill={node.style.fontColor}
          fontFamily="sans-serif"
          listening={false}
        />
      )
    }
    return (
      <Text
        text={node.label}
        fontSize={node.style.fontSize}
        fill={node.style.fontColor}
        fontFamily="sans-serif"
        width={node.width}
        height={node.height}
        align="center"
        verticalAlign="middle"
        listening={false}
      />
    )
  }

  return (
    <Group
      ref={groupRef}
      id={node.id}
      x={node.x}
      y={node.y}
      draggable
      onClick={(e) => {
        e.cancelBubble = true
        onSelect(node.id, e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey)
      }}
      onDblClick={(e) => { e.cancelBubble = true; onDblClick(node.id) }}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => onHoverChange(node.id)}
      onMouseLeave={() => onHoverChange(null)}
    >
      {/* Selection highlight */}
      {isSelected && (
        <Rect
          x={-3} y={-3}
          width={node.width + 6} height={node.height + 6}
          stroke="#2563eb"
          strokeWidth={2}
          dash={[6, 3]}
          fill="transparent"
          cornerRadius={6}
          listening={false}
        />
      )}

      {renderShape()}
      {renderLabel()}

      {/* Anchor points — shown on hover or when connecting */}
      {(showAnchors || isConnecting) &&
        ANCHOR_SIDES.map((side) => {
          const pt = getAnchorPoint(node, side)
          return (
            <Circle
              key={side}
              x={pt.x - node.x}
              y={pt.y - node.y}
              radius={6}
              fill={isConnecting ? '#2563eb' : '#7c3aed'}
              stroke="#fff"
              strokeWidth={2}
              onClick={(e) => {
                e.cancelBubble = true
                onAnchorClick(node.id, side)
              }}
              style={{ cursor: 'crosshair' }}
            />
          )
        })}
    </Group>
  )
})
