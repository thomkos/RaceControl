import React from 'react';
import { useDiagramStore } from '../store/diagramStore';
import type { ToolType } from '../types/diagram';

interface ToolButtonProps {
  tool: ToolType;
  active: boolean;
  label: string;
  shortcut: string;
  icon: React.ReactNode;
  onClick: () => void;
}

const ToolButton: React.FC<ToolButtonProps> = ({ active, label, shortcut, icon, onClick }) => (
  <button
    onClick={onClick}
    title={`${label} (${shortcut})`}
    aria-label={label}
    style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
      padding: '8px 6px', border: 'none', borderRadius: 6, cursor: 'pointer',
      background: active ? '#3b82f6' : 'transparent',
      color: active ? '#fff' : '#4a5568',
      fontSize: 10, fontWeight: 500, minWidth: 44,
      transition: 'background 0.15s',
    }}
  >
    <span style={{ fontSize: 18 }}>{icon}</span>
    {label}
  </button>
);

const Divider = () => (
  <div style={{ height: 1, background: '#e2e8f0', margin: '4px 8px' }} />
);

export const Toolbar: React.FC = () => {
  const { activeTool, setActiveTool, snapEnabled, setSnapEnabled } = useDiagramStore();

  return (
    <div style={{
      width: 60, display: 'flex', flexDirection: 'column', gap: 2,
      background: '#ffffff', borderRight: '1px solid #e2e8f0',
      padding: '8px 4px', overflowY: 'auto',
    }}>
      <ToolButton tool="select" active={activeTool === 'select'} label="Select" shortcut="V"
        icon="↖" onClick={() => setActiveTool('select')} />

      <Divider />

      <ToolButton tool="rectangle" active={activeTool === 'rectangle'} label="Rect" shortcut="R"
        icon={
          <svg width="18" height="18" viewBox="0 0 18 18"><rect x="2" y="4" width="14" height="10" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        }
        onClick={() => setActiveTool('rectangle')} />

      <ToolButton tool="diamond" active={activeTool === 'diamond'} label="Diamond" shortcut="D"
        icon={
          <svg width="18" height="18" viewBox="0 0 18 18"><polygon points="9,2 16,9 9,16 2,9" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        }
        onClick={() => setActiveTool('diamond')} />

      <ToolButton tool="circle" active={activeTool === 'circle'} label="Circle" shortcut="C"
        icon={
          <svg width="18" height="18" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        }
        onClick={() => setActiveTool('circle')} />

      <ToolButton tool="text" active={activeTool === 'text'} label="Text" shortcut="T"
        icon="T"
        onClick={() => setActiveTool('text')} />

      <Divider />

      <ToolButton tool="connector" active={activeTool === 'connector'} label="Line" shortcut="L"
        icon={
          <svg width="18" height="18" viewBox="0 0 18 18"><line x1="2" y1="16" x2="16" y2="2" stroke="currentColor" strokeWidth="2" /><polygon points="16,2 10,4 14,8" fill="currentColor" /></svg>
        }
        onClick={() => setActiveTool('connector')} />

      <Divider />

      <button
        onClick={() => setSnapEnabled(!snapEnabled)}
        title={`Snap to grid (${snapEnabled ? 'aan' : 'uit'})`}
        aria-label="Toggle snap to grid"
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
          padding: '8px 6px', border: 'none', borderRadius: 6, cursor: 'pointer',
          background: snapEnabled ? '#e0f2fe' : 'transparent',
          color: snapEnabled ? '#0284c7' : '#94a3b8',
          fontSize: 10, fontWeight: 500, minWidth: 44,
        }}
      >
        <span style={{ fontSize: 18 }}>⊞</span>
        Grid
      </button>
    </div>
  );
};
