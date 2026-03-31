import React, { useRef } from 'react'
import Konva from 'konva'
import { Diagram } from '../../types/diagram'
import { saveDiagramToFile, loadDiagramFromFile } from '../../utils/fileOps'
import { exportToPNG, exportToSVG, exportToJSON } from '../../utils/exportUtils'

interface Props {
  diagram: Diagram
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onLoad: (d: Diagram) => void
  onNew: () => void
  onNameChange: (name: string) => void
  stageRef: React.RefObject<Konva.Stage>
}

export function MenuBar({ diagram, canUndo, canRedo, onUndo, onRedo, onLoad, onNew, onNameChange, stageRef }: Props) {
  const [editingName, setEditingName] = React.useState(false)
  const [nameValue, setNameValue] = React.useState(diagram.name)
  const nameRef = useRef<HTMLInputElement>(null)

  React.useEffect(() => { setNameValue(diagram.name) }, [diagram.name])

  const handleNameCommit = () => {
    setEditingName(false)
    onNameChange(nameValue.trim() || 'Untitled')
  }

  const handleLoad = async () => {
    try {
      const d = await loadDiagramFromFile()
      onLoad(d)
    } catch (e) {
      alert(`Fout bij laden: ${(e as Error).message}`)
    }
  }

  const btnStyle = (disabled = false): React.CSSProperties => ({
    padding: '4px 10px', borderRadius: 5, border: '1px solid #3a3a5c',
    background: disabled ? '#1a1a2e' : '#252540', color: disabled ? '#555' : '#d0d0f0',
    cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 13,
  })

  return (
    <header style={{
      height: 48, background: '#1e1e2e', borderBottom: '1px solid #2d2d4a',
      display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8, flexShrink: 0,
    }}>
      {/* Logo */}
      <span style={{ color: '#7c3aed', fontWeight: 700, fontSize: 18, marginRight: 8 }}>⬡</span>

      {/* File ops */}
      <button style={btnStyle()} onClick={onNew}>Nieuw</button>
      <button style={btnStyle()} onClick={handleLoad}>Openen…</button>
      <button style={btnStyle()} onClick={() => saveDiagramToFile(diagram)}>Opslaan</button>

      <span style={{ width: 1, height: 24, background: '#3a3a5c', margin: '0 4px' }} />

      {/* Edit */}
      <button style={btnStyle(!canUndo)} disabled={!canUndo} onClick={onUndo}>↩ Ongedaan</button>
      <button style={btnStyle(!canRedo)} disabled={!canRedo} onClick={onRedo}>↪ Opnieuw</button>

      <span style={{ width: 1, height: 24, background: '#3a3a5c', margin: '0 4px' }} />

      {/* Export */}
      <button style={btnStyle()} onClick={() => stageRef.current && exportToPNG(stageRef.current, diagram.name)}>PNG</button>
      <button style={btnStyle()} onClick={() => exportToSVG(diagram, diagram.name)}>SVG</button>
      <button style={btnStyle()} onClick={() => exportToJSON(diagram, diagram.name)}>JSON</button>

      {/* Diagram name — centered */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        {editingName ? (
          <input
            ref={nameRef}
            value={nameValue}
            onChange={e => setNameValue(e.target.value)}
            onBlur={handleNameCommit}
            onKeyDown={e => { if (e.key === 'Enter') handleNameCommit(); if (e.key === 'Escape') setEditingName(false) }}
            autoFocus
            style={{
              background: '#252540', color: '#fff', border: '1px solid #7c3aed',
              borderRadius: 4, padding: '2px 8px', fontSize: 14, textAlign: 'center', width: 260,
            }}
          />
        ) : (
          <span
            onClick={() => setEditingName(true)}
            style={{ color: '#c0c0e0', fontSize: 14, cursor: 'text', userSelect: 'none', padding: '2px 8px' }}
            title="Klik om naam te wijzigen"
          >
            {diagram.name}
          </span>
        )}
      </div>
    </header>
  )
}
