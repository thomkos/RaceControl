import React, { useRef, useState, useCallback, useEffect } from 'react'
import { Stage, Layer, Line, Circle, Arrow, Transformer } from 'react-konva'
import Konva from 'konva'
import { v4 as uuidv4 } from 'uuid'

import { Diagram, DiagramNode, DiagramEdge, ShapeType, AnchorSide, DEFAULT_NODE_STYLE, DEFAULT_EDGE_STYLE } from '../../types/diagram'
import { ShapeNode } from './ShapeNode'
import { EdgeLine } from './EdgeLine'
import { snapToGrid, getAnchorPoint, getNearestAnchor, GRID_SIZE } from '../../utils/geometry'

type Tool = 'select' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'connect'

interface ConnectingState {
  fromNodeId: string
  fromAnchor: AnchorSide
  fromX: number
  fromY: number
  toX: number
  toY: number
}

interface Props {
  diagram: Diagram
  activeTool: Tool
  selectedIds: string[]
  stageRef: React.RefObject<Konva.Stage>
  onDiagramChange: (updater: (d: Diagram) => Diagram) => void
  onSelectionChange: (ids: string[]) => void
  onToolChange: (tool: Tool) => void
}

const SHAPE_DEFAULTS: Record<Exclude<ShapeType, 'text'>, { width: number; height: number }> & { text: { width: number; height: number } } = {
  rectangle: { width: 160, height: 80 },
  diamond:   { width: 120, height: 80 },
  circle:    { width: 100, height: 100 },
  text:      { width: 120, height: 40 },
}

function buildGrid(width: number, height: number, scale: number, offsetX: number, offsetY: number) {
  const lines: React.ReactNode[] = []
  const step = GRID_SIZE * scale
  if (step < 8) return lines // too dense to render

  const startX = ((offsetX % step) + step) % step
  const startY = ((offsetY % step) + step) % step

  for (let x = startX; x < width; x += step) {
    lines.push(<Line key={`vg${x}`} points={[x, 0, x, height]} stroke="#e5e7eb" strokeWidth={1} listening={false} />)
  }
  for (let y = startY; y < height; y += step) {
    lines.push(<Line key={`hg${y}`} points={[0, y, width, y]} stroke="#e5e7eb" strokeWidth={1} listening={false} />)
  }
  return lines
}

export function DiagramCanvas({
  diagram, activeTool, selectedIds, stageRef,
  onDiagramChange, onSelectionChange, onToolChange,
}: Props) {
  const transformerRef = useRef<Konva.Transformer>(null)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const [connecting, setConnecting] = useState<ConnectingState | null>(null)
  const [stageSize, setStageSize] = useState({ width: window.innerWidth - 300, height: window.innerHeight - 48 })
  const [viewport, setViewport] = useState(diagram.viewport)

  // Sync viewport into diagram (debounced via blur — we skip for MVP, just keep local)
  useEffect(() => {
    setViewport(diagram.viewport)
  }, [diagram.viewport])

  useEffect(() => {
    const onResize = () => setStageSize({ width: window.innerWidth - 300, height: window.innerHeight - 48 })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Attach Transformer to selected nodes
  useEffect(() => {
    if (!transformerRef.current || !stageRef.current) return
    if (activeTool !== 'select' || selectedIds.length === 0) {
      transformerRef.current.nodes([])
      return
    }
    const layer = stageRef.current.findOne('#node-layer') as Konva.Layer | null
    if (!layer) return
    const nodes = selectedIds
      .map(id => layer.findOne(`#${id}`) as Konva.Node | null)
      .filter(Boolean) as Konva.Node[]
    transformerRef.current.nodes(nodes)
  }, [selectedIds, activeTool, stageRef, diagram.nodes])

  const addNode = useCallback((type: ShapeType, stageX: number, stageY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const transform = stage.getAbsoluteTransform().copy().invert()
    const pos = transform.point({ x: stageX, y: stageY })
    const { width, height } = SHAPE_DEFAULTS[type]
    const x = snapToGrid(pos.x - width / 2)
    const y = snapToGrid(pos.y - height / 2)

    const node: DiagramNode = {
      id: uuidv4(),
      type,
      x, y, width, height,
      label: type === 'text' ? 'Tekst' : 'Label',
      style: { ...DEFAULT_NODE_STYLE },
    }
    onDiagramChange(d => ({ ...d, nodes: [...d.nodes, node] }))
    onSelectionChange([node.id])
    onToolChange('select')
  }, [stageRef, onDiagramChange, onSelectionChange, onToolChange])

  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target !== e.target.getStage()) return // clicked on a shape, not canvas
    if (activeTool === 'select') {
      onSelectionChange([])
      return
    }
    if (activeTool !== 'connect') {
      const pos = e.target.getStage()!.getPointerPosition()!
      addNode(activeTool as ShapeType, pos.x, pos.y)
    }
    if (activeTool === 'connect') {
      setConnecting(null)
    }
  }, [activeTool, addNode, onSelectionChange])

  const handleMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!connecting) return
    const pos = e.target.getStage()?.getPointerPosition()
    if (!pos) return
    const stage = stageRef.current
    if (!stage) return
    const transform = stage.getAbsoluteTransform().copy().invert()
    const p = transform.point(pos)
    setConnecting(c => c ? { ...c, toX: p.x, toY: p.y } : null)
  }, [connecting, stageRef])

  const handleSelectNode = useCallback((id: string, additive: boolean) => {
    if (activeTool === 'connect') return
    onSelectionChange(additive ? (selectedIds.includes(id) ? selectedIds.filter(x => x !== id) : [...selectedIds, id]) : [id])
  }, [activeTool, selectedIds, onSelectionChange])

  const handleNodeDragEnd = useCallback((id: string, x: number, y: number) => {
    onDiagramChange(d => ({
      ...d,
      nodes: d.nodes.map(n => n.id === id ? { ...n, x: snapToGrid(x), y: snapToGrid(y) } : n),
    }))
  }, [onDiagramChange])

  const handleAnchorClick = useCallback((nodeId: string, side: AnchorSide) => {
    if (activeTool !== 'connect') return
    const node = diagram.nodes.find(n => n.id === nodeId)
    if (!node) return

    if (!connecting) {
      const pt = getAnchorPoint(node, side)
      setConnecting({ fromNodeId: nodeId, fromAnchor: side, fromX: pt.x, fromY: pt.y, toX: pt.x, toY: pt.y })
    } else {
      if (connecting.fromNodeId === nodeId) { setConnecting(null); return }
      const edge: DiagramEdge = {
        id: uuidv4(),
        fromNodeId: connecting.fromNodeId,
        toNodeId: nodeId,
        fromAnchor: connecting.fromAnchor,
        toAnchor: side,
        label: '',
        style: { ...DEFAULT_EDGE_STYLE },
      }
      onDiagramChange(d => ({ ...d, edges: [...d.edges, edge] }))
      setConnecting(null)
      onToolChange('select')
    }
  }, [activeTool, connecting, diagram.nodes, onDiagramChange, onToolChange])

  const handleDblClick = useCallback((id: string) => {
    const node = diagram.nodes.find(n => n.id === id)
    if (!node) return
    const label = window.prompt('Label:', node.label)
    if (label === null) return
    onDiagramChange(d => ({
      ...d,
      nodes: d.nodes.map(n => n.id === id ? { ...n, label } : n),
    }))
  }, [diagram.nodes, onDiagramChange])

  const handleTransformEnd = useCallback(() => {
    if (!transformerRef.current || !stageRef.current) return
    for (const id of selectedIds) {
      const layer = stageRef.current.findOne('#node-layer') as Konva.Layer | null
      const group = layer?.findOne(`#${id}`) as Konva.Group | null
      if (!group) continue
      const scaleX = group.scaleX()
      const scaleY = group.scaleY()
      const node = diagram.nodes.find(n => n.id === id)
      if (!node) continue
      const newWidth  = snapToGrid(Math.max(40, node.width  * scaleX))
      const newHeight = snapToGrid(Math.max(30, node.height * scaleY))
      const newX = snapToGrid(group.x())
      const newY = snapToGrid(group.y())
      group.scaleX(1); group.scaleY(1)
      onDiagramChange(d => ({
        ...d,
        nodes: d.nodes.map(n => n.id === id ? { ...n, x: newX, y: newY, width: newWidth, height: newHeight } : n),
      }))
    }
  }, [selectedIds, diagram.nodes, stageRef, onDiagramChange])

  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault()
    const stage = stageRef.current
    if (!stage) return
    const oldScale = stage.scaleX()
    const pointer = stage.getPointerPosition()!
    const newScale = e.evt.deltaY < 0 ? Math.min(oldScale * 1.08, 4) : Math.max(oldScale / 1.08, 0.2)
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    }
    stage.scale({ x: newScale, y: newScale })
    stage.position({
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    })
    setViewport({ x: stage.x(), y: stage.y(), scale: newScale })
  }, [stageRef])

  const nodeMap = new Map(diagram.nodes.map(n => [n.id, n]))
  const cursor = activeTool === 'connect' ? 'crosshair' : activeTool !== 'select' ? 'cell' : 'default'

  return (
    <div style={{ flex: 1, overflow: 'hidden', background: '#f8f9fa', cursor }}>
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        x={viewport.x}
        y={viewport.y}
        scaleX={viewport.scale}
        scaleY={viewport.scale}
        draggable={activeTool === 'select' && !connecting}
        onClick={handleStageClick}
        onMouseMove={handleMouseMove}
        onWheel={handleWheel}
      >
        {/* Grid layer */}
        <Layer listening={false}>
          {buildGrid(stageSize.width, stageSize.height, viewport.scale, viewport.x, viewport.y)}
        </Layer>

        {/* Edges layer */}
        <Layer>
          {diagram.edges.map(edge => {
            const from = nodeMap.get(edge.fromNodeId)
            const to   = nodeMap.get(edge.toNodeId)
            if (!from || !to) return null
            return (
              <EdgeLine
                key={edge.id}
                edge={edge}
                fromNode={from}
                toNode={to}
                isSelected={selectedIds.includes(edge.id)}
                onSelect={(id, add) => {
                  onSelectionChange(add ? [...selectedIds, id] : [id])
                }}
              />
            )
          })}

          {/* Ghost line while connecting */}
          {connecting && (
            <Arrow
              points={[connecting.fromX, connecting.fromY, connecting.toX, connecting.toY]}
              stroke="#2563eb"
              strokeWidth={2}
              fill="#2563eb"
              dash={[6, 4]}
              pointerLength={8}
              pointerWidth={6}
              listening={false}
            />
          )}
        </Layer>

        {/* Nodes layer */}
        <Layer id="node-layer">
          {diagram.nodes.map(node => (
            <ShapeNode
              key={node.id}
              node={node}
              isSelected={selectedIds.includes(node.id)}
              isConnecting={activeTool === 'connect'}
              showAnchors={hoveredNodeId === node.id && activeTool !== 'select'}
              onSelect={handleSelectNode}
              onDragEnd={handleNodeDragEnd}
              onAnchorClick={handleAnchorClick}
              onDblClick={handleDblClick}
              onHoverChange={setHoveredNodeId}
            />
          ))}
          <Transformer
            ref={transformerRef}
            onTransformEnd={handleTransformEnd}
            boundBoxFunc={(oldBox, newBox) => ({
              ...newBox,
              width:  Math.max(40,  newBox.width),
              height: Math.max(30, newBox.height),
            })}
          />
        </Layer>
      </Stage>
    </div>
  )
}
