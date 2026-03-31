import React from 'react'

type Tool = 'select' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'connect'

interface Props {
  activeTool: Tool
  onToolChange: (tool: Tool) => void
}

const TOOLS: { id: Tool; label: string; icon: string; title: string }[] = [
  { id: 'select',    icon: '↖',  label: '',       title: 'Selecteren (V)' },
  { id: 'rectangle', icon: '▭',  label: 'Vak',    title: 'Rechthoek (R)' },
  { id: 'diamond',   icon: '◇',  label: 'Besliss', title: 'Ruit (D)' },
  { id: 'circle',    icon: '○',  label: 'Cirkel', title: 'Cirkel/Ellips (C)' },
  { id: 'text',      icon: 'T',  label: 'Tekst',  title: 'Tekst (X)' },
  { id: 'connect',   icon: '→',  label: 'Connect', title: 'Verbinding (E)' },
]

export function Toolbar({ activeTool, onToolChange }: Props) {
  return (
    <aside style={{
      width: 68, background: '#1e1e2e', display: 'flex', flexDirection: 'column',
      alignItems: 'center', paddingTop: 12, gap: 4, flexShrink: 0,
    }}>
      {TOOLS.map(tool => (
        <button
          key={tool.id}
          title={tool.title}
          onClick={() => onToolChange(tool.id)}
          style={{
            width: 48, height: 48, borderRadius: 8, border: 'none', cursor: 'pointer',
            background: activeTool === tool.id ? '#7c3aed' : 'transparent',
            color: activeTool === tool.id ? '#fff' : '#a0a0c0',
            fontSize: 20, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', transition: 'background 0.15s',
          }}
          onMouseEnter={e => { if (activeTool !== tool.id) (e.currentTarget as HTMLButtonElement).style.background = '#2d2d4a' }}
          onMouseLeave={e => { if (activeTool !== tool.id) (e.currentTarget as HTMLButtonElement).style.background = 'transparent' }}
        >
          <span style={{ fontSize: tool.id === 'text' ? 18 : 20 }}>{tool.icon}</span>
          {tool.label && <span style={{ fontSize: 9, marginTop: 2, opacity: 0.7 }}>{tool.label}</span>}
        </button>
      ))}
    </aside>
  )
}
