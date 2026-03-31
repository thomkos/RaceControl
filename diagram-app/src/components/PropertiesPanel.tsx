import React from 'react';
import { useDiagramStore } from '../store/diagramStore';

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12 }}>
    <label style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
      {label}
    </label>
    {children}
  </div>
);

export const PropertiesPanel: React.FC = () => {
  const { diagram, selectedIds, updateShape } = useDiagramStore();
  const selectedShape = selectedIds.length === 1
    ? diagram.shapes.find((s) => s.id === selectedIds[0])
    : null;

  if (!selectedShape) {
    return (
      <div style={{
        width: 200, borderLeft: '1px solid #e2e8f0', padding: 16,
        background: '#ffffff', color: '#94a3b8', fontSize: 13,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        Selecteer een shape
      </div>
    );
  }

  const update = (partial: Parameters<typeof updateShape>[1]) => updateShape(selectedShape.id, partial);
  const updateStyle = (stylePartial: Partial<typeof selectedShape.style>) =>
    update({ style: { ...selectedShape.style, ...stylePartial } });

  return (
    <div style={{
      width: 200, borderLeft: '1px solid #e2e8f0', padding: 16,
      background: '#ffffff', overflowY: 'auto', fontSize: 13,
    }}>
      <div style={{ fontWeight: 700, marginBottom: 16, color: '#1e293b' }}>Properties</div>

      <Row label="Label">
        <input
          value={selectedShape.label}
          onChange={(e) => update({ label: e.target.value })}
          style={inputStyle}
        />
      </Row>

      <Row label="Positie">
        <div style={{ display: 'flex', gap: 6 }}>
          <input type="number" value={Math.round(selectedShape.x)} onChange={(e) => update({ x: Number(e.target.value) })} style={{ ...inputStyle, width: '50%' }} />
          <input type="number" value={Math.round(selectedShape.y)} onChange={(e) => update({ y: Number(e.target.value) })} style={{ ...inputStyle, width: '50%' }} />
        </div>
      </Row>

      <Row label="Grootte">
        <div style={{ display: 'flex', gap: 6 }}>
          <input type="number" value={Math.round(selectedShape.width)} onChange={(e) => update({ width: Math.max(20, Number(e.target.value)) })} style={{ ...inputStyle, width: '50%' }} />
          <input type="number" value={Math.round(selectedShape.height)} onChange={(e) => update({ height: Math.max(10, Number(e.target.value)) })} style={{ ...inputStyle, width: '50%' }} />
        </div>
      </Row>

      <Row label="Achtergrond">
        <input type="color" value={selectedShape.style.fill} onChange={(e) => updateStyle({ fill: e.target.value })} style={{ width: '100%', height: 32, cursor: 'pointer', border: '1px solid #e2e8f0', borderRadius: 4 }} />
      </Row>

      <Row label="Lijnkleur">
        <input type="color" value={selectedShape.style.stroke} onChange={(e) => updateStyle({ stroke: e.target.value })} style={{ width: '100%', height: 32, cursor: 'pointer', border: '1px solid #e2e8f0', borderRadius: 4 }} />
      </Row>

      <Row label="Lijndikte">
        <input type="range" min={1} max={8} value={selectedShape.style.strokeWidth} onChange={(e) => updateStyle({ strokeWidth: Number(e.target.value) })} style={{ width: '100%' }} />
        <span style={{ color: '#64748b', fontSize: 11 }}>{selectedShape.style.strokeWidth}px</span>
      </Row>

      <Row label="Tekstkleur">
        <input type="color" value={selectedShape.style.fontColor} onChange={(e) => updateStyle({ fontColor: e.target.value })} style={{ width: '100%', height: 32, cursor: 'pointer', border: '1px solid #e2e8f0', borderRadius: 4 }} />
      </Row>

      <Row label="Tekstgrootte">
        <input type="number" min={8} max={64} value={selectedShape.style.fontSize} onChange={(e) => updateStyle({ fontSize: Number(e.target.value) })} style={inputStyle} />
      </Row>

      <Row label="Afgerond">
        <input type="checkbox" checked={selectedShape.style.rounded} onChange={(e) => updateStyle({ rounded: e.target.checked })} />
      </Row>
    </div>
  );
};

const inputStyle: React.CSSProperties = {
  border: '1px solid #e2e8f0', borderRadius: 4, padding: '4px 8px',
  fontSize: 13, width: '100%', boxSizing: 'border-box',
  outline: 'none', color: '#1e293b',
};
