import React from 'react'
import { Diagram, DiagramNode, DiagramEdge } from '../../types/diagram'

interface Props {
  diagram: Diagram
  selectedIds: string[]
  onDiagramChange: (updater: (d: Diagram) => Diagram) => void
}

const label = (text: string) => (
  <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 2 }}>{text}</label>
)

const inputStyle: React.CSSProperties = {
  width: '100%', background: '#252540', color: '#d0d0f0',
  border: '1px solid #3a3a5c', borderRadius: 4, padding: '4px 6px', fontSize: 13,
}

export function PropertiesPanel({ diagram, selectedIds, onDiagramChange }: Props) {
  if (selectedIds.length === 0) {
    return (
      <aside style={{ width: 220, background: '#1e1e2e', padding: 16, flexShrink: 0, overflowY: 'auto' }}>
        <p style={{ color: '#555', fontSize: 12 }}>Selecteer een element om eigenschappen te zien.</p>
      </aside>
    )
  }

  const id = selectedIds[0]
  const node = diagram.nodes.find(n => n.id === id)
  const edge = diagram.edges.find(e => e.id === id)

  const updateNode = (changes: Partial<DiagramNode>) =>
    onDiagramChange(d => ({ ...d, nodes: d.nodes.map(n => n.id === id ? { ...n, ...changes } : n) }))

  const updateEdge = (changes: Partial<DiagramEdge>) =>
    onDiagramChange(d => ({ ...d, edges: d.edges.map(e => e.id === id ? { ...e, ...changes } : e) }))

  return (
    <aside style={{ width: 220, background: '#1e1e2e', padding: 16, flexShrink: 0, overflowY: 'auto', borderLeft: '1px solid #2d2d4a' }}>
      <h3 style={{ color: '#d0d0f0', margin: '0 0 16px', fontSize: 13, fontWeight: 600 }}>
        {node ? 'Shape' : edge ? 'Verbinding' : 'Selectie'}
      </h3>

      {node && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            {label('Label')}
            <input
              style={inputStyle}
              value={node.label}
              onChange={e => updateNode({ label: e.target.value })}
            />
          </div>
          <div>
            {label('Vulkleur')}
            <input type="color" value={node.style.fill}
              onChange={e => updateNode({ style: { ...node.style, fill: e.target.value } })}
              style={{ width: '100%', height: 32, border: 'none', borderRadius: 4, cursor: 'pointer' }}
            />
          </div>
          <div>
            {label('Randkleur')}
            <input type="color" value={node.style.stroke}
              onChange={e => updateNode({ style: { ...node.style, stroke: e.target.value } })}
              style={{ width: '100%', height: 32, border: 'none', borderRadius: 4, cursor: 'pointer' }}
            />
          </div>
          <div>
            {label('Randdikte')}
            <input type="range" min={1} max={8} value={node.style.strokeWidth}
              onChange={e => updateNode({ style: { ...node.style, strokeWidth: Number(e.target.value) } })}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            {label('Lettergrootte')}
            <input type="number" min={8} max={48} value={node.style.fontSize} style={inputStyle}
              onChange={e => updateNode({ style: { ...node.style, fontSize: Number(e.target.value) } })}
            />
          </div>
          <div>
            {label('Tekstkleur')}
            <input type="color" value={node.style.fontColor}
              onChange={e => updateNode({ style: { ...node.style, fontColor: e.target.value } })}
              style={{ width: '100%', height: 32, border: 'none', borderRadius: 4, cursor: 'pointer' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ flex: 1 }}>
              {label('B')}
              <input type="number" value={node.width} style={inputStyle}
                onChange={e => updateNode({ width: Math.max(40, Number(e.target.value)) })}
              />
            </div>
            <div style={{ flex: 1 }}>
              {label('H')}
              <input type="number" value={node.height} style={inputStyle}
                onChange={e => updateNode({ height: Math.max(30, Number(e.target.value)) })}
              />
            </div>
          </div>
        </div>
      )}

      {edge && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            {label('Label')}
            <input style={inputStyle} value={edge.label}
              onChange={e => updateEdge({ label: e.target.value })}
            />
          </div>
          <div>
            {label('Kleur')}
            <input type="color" value={edge.style.stroke}
              onChange={e => updateEdge({ style: { ...edge.style, stroke: e.target.value } })}
              style={{ width: '100%', height: 32, border: 'none', borderRadius: 4, cursor: 'pointer' }}
            />
          </div>
          <div>
            {label('Dikte')}
            <input type="range" min={1} max={8} value={edge.style.strokeWidth}
              onChange={e => updateEdge({ style: { ...edge.style, strokeWidth: Number(e.target.value) } })}
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" id="dashed" checked={edge.style.dashed}
              onChange={e => updateEdge({ style: { ...edge.style, dashed: e.target.checked } })}
            />
            <label htmlFor="dashed" style={{ color: '#d0d0f0', fontSize: 13 }}>Gestippeld</label>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" id="arrow" checked={edge.style.arrowEnd}
              onChange={e => updateEdge({ style: { ...edge.style, arrowEnd: e.target.checked } })}
            />
            <label htmlFor="arrow" style={{ color: '#d0d0f0', fontSize: 13 }}>Pijlpunt</label>
          </div>
        </div>
      )}
    </aside>
  )
}
