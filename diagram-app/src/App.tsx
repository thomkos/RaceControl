import React, { useRef, useState, useCallback, useEffect } from 'react'
import Konva from 'konva'
import { v4 as uuidv4 } from 'uuid'

import { Diagram } from './types/diagram'
import { useHistory } from './hooks/useHistory'
import { useKeyboard } from './hooks/useKeyboard'
import { DiagramCanvas } from './components/Canvas/DiagramCanvas'
import { Toolbar } from './components/Toolbar/Toolbar'
import { MenuBar } from './components/MenuBar/MenuBar'
import { PropertiesPanel } from './components/PropertiesPanel/PropertiesPanel'

type Tool = 'select' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'connect'

function makeEmptyDiagram(name = 'Nieuw diagram'): Diagram {
  return {
    id: uuidv4(),
    version: '1.0',
    name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    viewport: { x: 0, y: 0, scale: 1 },
    nodes: [],
    edges: [],
  }
}

export default function App() {
  const stageRef = useRef<Konva.Stage>(null)
  const [activeTool, setActiveTool] = useState<Tool>('select')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const { diagram, setDiagram, undo, redo, reset, canUndo, canRedo } = useHistory(makeEmptyDiagram())

  const deleteSelected = useCallback(() => {
    if (selectedIds.length === 0) return
    setDiagram(d => ({
      ...d,
      nodes: d.nodes.filter(n => !selectedIds.includes(n.id)),
      edges: d.edges.filter(e =>
        !selectedIds.includes(e.id) &&
        !selectedIds.includes(e.fromNodeId) &&
        !selectedIds.includes(e.toNodeId)
      ),
    }))
    setSelectedIds([])
  }, [selectedIds, setDiagram])

  const selectAll = useCallback(() => {
    setSelectedIds(diagram.nodes.map(n => n.id))
  }, [diagram.nodes])

  // Keyboard shortcuts
  useKeyboard({
    onUndo: undo,
    onRedo: redo,
    onDelete: deleteSelected,
    onEscape: () => { setSelectedIds([]); setActiveTool('select') },
    onSelectAll: selectAll,
  })

  // Tool shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const map: Record<string, Tool> = { v: 'select', r: 'rectangle', d: 'diamond', c: 'circle', x: 'text', e: 'connect' }
      const t = map[e.key.toLowerCase()]
      if (t) setActiveTool(t)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleLoad = useCallback((d: Diagram) => {
    reset(d)
    setSelectedIds([])
  }, [reset])

  const handleNew = useCallback(() => {
    if (diagram.nodes.length > 0 && !window.confirm('Huidig diagram weggooien?')) return
    reset(makeEmptyDiagram())
    setSelectedIds([])
  }, [diagram.nodes.length, reset])

  const handleNameChange = useCallback((name: string) => {
    setDiagram(d => ({ ...d, name }))
  }, [setDiagram])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', overflow: 'hidden' }}>
      <MenuBar
        diagram={diagram}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onLoad={handleLoad}
        onNew={handleNew}
        onNameChange={handleNameChange}
        stageRef={stageRef}
      />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Toolbar activeTool={activeTool} onToolChange={setActiveTool} />
        <DiagramCanvas
          diagram={diagram}
          activeTool={activeTool}
          selectedIds={selectedIds}
          stageRef={stageRef}
          onDiagramChange={setDiagram}
          onSelectionChange={setSelectedIds}
          onToolChange={setActiveTool}
        />
        <PropertiesPanel
          diagram={diagram}
          selectedIds={selectedIds}
          onDiagramChange={setDiagram}
        />
      </div>
    </div>
  )
}
