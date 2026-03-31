import React, { useRef, useState } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { useDiagramStore } from './store/diagramStore';
import { useKeyboard } from './hooks/useKeyboard';
import { exportJSON, exportSVG, exportPNG } from './utils/exportUtils';
import type { Diagram } from './types/diagram';
import { SCHEMA_VERSION } from './types/diagram';

export default function App() {
  const store = useDiagramStore();
  const svgRef = useRef<SVGSVGElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState('');

  useKeyboard(svgRef);

  const openFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,.rcd.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text) as Diagram & { $schema?: string };
        if (!data.shapes || !data.connectors) throw new Error('Ongeldig bestandsformaat');
        store.loadDiagram(data);
      } catch {
        alert('Kan bestand niet laden. Controleer of het een geldig .rcd.json bestand is.');
      }
    };
    input.click();
  };

  const startNameEdit = () => {
    setNameValue(store.diagram.name);
    setEditingName(true);
  };

  const commitNameEdit = () => {
    setEditingName(false);
    store.setDiagramName(nameValue || 'Nieuw diagram');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', height: 48, background: '#ffffff',
        borderBottom: '1px solid #e2e8f0', flexShrink: 0, gap: 12,
      }}>
        {/* Logo + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="2" width="9" height="9" rx="1" fill="#3b82f6" />
            <rect x="13" y="2" width="9" height="9" rx="1" fill="#3b82f6" opacity="0.4" />
            <rect x="2" y="13" width="9" height="9" rx="1" fill="#3b82f6" opacity="0.4" />
            <rect x="13" y="13" width="9" height="9" rx="1" fill="#3b82f6" />
          </svg>

          {editingName ? (
            <input
              autoFocus
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              onBlur={commitNameEdit}
              onKeyDown={(e) => { if (e.key === 'Enter') commitNameEdit(); if (e.key === 'Escape') setEditingName(false); }}
              style={{ fontSize: 15, fontWeight: 600, border: '1px solid #3b82f6', borderRadius: 4, padding: '2px 8px', outline: 'none' }}
            />
          ) : (
            <span
              onClick={startNameEdit}
              style={{ fontSize: 15, fontWeight: 600, color: '#1e293b', cursor: 'text' }}
              title="Klik om naam te wijzigen"
            >
              {store.diagram.name}
            </span>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <HeaderBtn onClick={() => store.newDiagram()} title="Nieuw diagram">Nieuw</HeaderBtn>
          <HeaderBtn onClick={openFile} title="Open bestand (Ctrl+O)">Openen</HeaderBtn>
          <HeaderBtn onClick={() => exportJSON(store.diagram)} title="Opslaan als JSON (Ctrl+S)" primary>Opslaan</HeaderBtn>
          <div style={{ width: 1, height: 20, background: '#e2e8f0' }} />
          <HeaderBtn onClick={() => svgRef.current && exportSVG(svgRef.current, store.diagram.name)} title="Export als SVG">SVG</HeaderBtn>
          <HeaderBtn onClick={() => svgRef.current && exportPNG(svgRef.current, store.diagram.name)} title="Export als PNG">PNG</HeaderBtn>
        </div>
      </header>

      {/* Body */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Toolbar />
        <Canvas svgRef={svgRef} />
        <PropertiesPanel />
      </div>

      {/* Status bar */}
      <footer style={{
        height: 24, background: '#f8fafc', borderTop: '1px solid #e2e8f0',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: 16,
        fontSize: 11, color: '#94a3b8',
      }}>
        <span>{store.diagram.shapes.length} shapes</span>
        <span>{store.diagram.connectors.length} connectors</span>
        <span style={{ marginLeft: 'auto' }}>
          {SCHEMA_VERSION} · Ctrl+Z undo · Delete verwijder · V/R/D/C/T/L tools
        </span>
      </footer>
    </div>
  );
}

const HeaderBtn: React.FC<{ onClick: () => void; title?: string; primary?: boolean; children: React.ReactNode }> = ({
  onClick, title, primary, children,
}) => (
  <button
    onClick={onClick}
    title={title}
    style={{
      padding: '5px 12px', border: primary ? 'none' : '1px solid #e2e8f0',
      borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 500,
      background: primary ? '#3b82f6' : '#ffffff',
      color: primary ? '#ffffff' : '#374151',
      transition: 'opacity 0.15s',
    }}
  >
    {children}
  </button>
);
