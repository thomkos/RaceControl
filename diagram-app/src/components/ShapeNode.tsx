import React, { useState, useRef, useEffect } from 'react';
import type { Shape, AnchorSide } from '../types/diagram';
import { getAllAnchors } from '../utils/geometry';

interface Props {
  shape: Shape;
  isSelected: boolean;
  showAnchors: boolean;
  onMouseDown: (e: React.MouseEvent, id: string) => void;
  onAnchorMouseDown: (e: React.MouseEvent, shapeId: string, anchor: AnchorSide) => void;
  onAnchorMouseUp: (e: React.MouseEvent, shapeId: string, anchor: AnchorSide) => void;
  onLabelChange: (id: string, label: string) => void;
  onResizeHandleMouseDown: (e: React.MouseEvent, id: string, handle: string) => void;
}

const ANCHOR_RADIUS = 6;
const HANDLE_SIZE = 8;

export const ShapeNode: React.FC<Props> = ({
  shape, isSelected, showAnchors,
  onMouseDown, onAnchorMouseDown, onAnchorMouseUp,
  onLabelChange, onResizeHandleMouseDown,
}) => {
  const [editing, setEditing] = useState(false);
  const [labelValue, setLabelValue] = useState(shape.label);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setLabelValue(shape.label); }, [shape.label]);
  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);

  const commitEdit = () => {
    setEditing(false);
    onLabelChange(shape.id, labelValue);
  };

  const { fill, stroke, strokeWidth, fontSize, fontColor, rounded } = shape.style;
  const selStroke = isSelected ? '#3b82f6' : stroke;
  const selStrokeW = isSelected ? strokeWidth + 1 : strokeWidth;
  const rx = rounded ? 8 : 0;

  const renderShapeBody = () => {
    switch (shape.type) {
      case 'rectangle':
        return (
          <rect
            x={shape.x} y={shape.y}
            width={shape.width} height={shape.height}
            fill={fill} stroke={selStroke} strokeWidth={selStrokeW}
            rx={rx} ry={rx}
          />
        );
      case 'diamond': {
        const cx = shape.x + shape.width / 2;
        const cy = shape.y + shape.height / 2;
        const pts = `${cx},${shape.y} ${shape.x + shape.width},${cy} ${cx},${shape.y + shape.height} ${shape.x},${cy}`;
        return <polygon points={pts} fill={fill} stroke={selStroke} strokeWidth={selStrokeW} />;
      }
      case 'circle':
        return (
          <ellipse
            cx={shape.x + shape.width / 2} cy={shape.y + shape.height / 2}
            rx={shape.width / 2} ry={shape.height / 2}
            fill={fill} stroke={selStroke} strokeWidth={selStrokeW}
          />
        );
      case 'text':
        return (
          <rect
            x={shape.x} y={shape.y}
            width={shape.width} height={shape.height}
            fill="transparent" stroke={isSelected ? '#3b82f6' : 'transparent'}
            strokeWidth={1} strokeDasharray="4 2"
          />
        );
    }
  };

  const resizeHandles = isSelected
    ? [
        { id: 'nw', cx: shape.x, cy: shape.y },
        { id: 'n',  cx: shape.x + shape.width / 2, cy: shape.y },
        { id: 'ne', cx: shape.x + shape.width, cy: shape.y },
        { id: 'e',  cx: shape.x + shape.width, cy: shape.y + shape.height / 2 },
        { id: 'se', cx: shape.x + shape.width, cy: shape.y + shape.height },
        { id: 's',  cx: shape.x + shape.width / 2, cy: shape.y + shape.height },
        { id: 'sw', cx: shape.x, cy: shape.y + shape.height },
        { id: 'w',  cx: shape.x, cy: shape.y + shape.height / 2 },
      ]
    : [];

  const cursorMap: Record<string, string> = {
    nw: 'nw-resize', n: 'n-resize', ne: 'ne-resize',
    e: 'e-resize', se: 'se-resize', s: 's-resize',
    sw: 'sw-resize', w: 'w-resize',
  };

  return (
    <g
      onMouseDown={(e) => onMouseDown(e, shape.id)}
      onDoubleClick={() => setEditing(true)}
      style={{ cursor: 'move' }}
    >
      {renderShapeBody()}

      {/* Text label (not while editing) */}
      {!editing && shape.label && (
        <text
          x={shape.x + shape.width / 2}
          y={shape.y + shape.height / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={fontSize}
          fill={fontColor}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {shape.label}
        </text>
      )}

      {/* Foreign object for inline editing */}
      {editing && (
        <foreignObject x={shape.x + 4} y={shape.y + shape.height / 2 - 14} width={shape.width - 8} height={28}>
          <input
            ref={inputRef}
            value={labelValue}
            onChange={(e) => setLabelValue(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') { setEditing(false); setLabelValue(shape.label); } }}
            style={{
              width: '100%', border: 'none', outline: '2px solid #3b82f6',
              background: '#fff', textAlign: 'center', fontSize, color: fontColor,
              borderRadius: 4, padding: '2px 4px',
            }}
          />
        </foreignObject>
      )}

      {/* Anchor points */}
      {showAnchors && getAllAnchors(shape).map(({ anchor, point }) => (
        <circle
          key={anchor}
          cx={point.x} cy={point.y} r={ANCHOR_RADIUS}
          fill="#3b82f6" stroke="#ffffff" strokeWidth={2}
          style={{ cursor: 'crosshair' }}
          onMouseDown={(e) => { e.stopPropagation(); onAnchorMouseDown(e, shape.id, anchor); }}
          onMouseUp={(e) => { e.stopPropagation(); onAnchorMouseUp(e, shape.id, anchor); }}
        />
      ))}

      {/* Resize handles */}
      {resizeHandles.map(({ id, cx, cy }) => (
        <rect
          key={id}
          x={cx - HANDLE_SIZE / 2} y={cy - HANDLE_SIZE / 2}
          width={HANDLE_SIZE} height={HANDLE_SIZE}
          fill="#ffffff" stroke="#3b82f6" strokeWidth={1.5}
          style={{ cursor: cursorMap[id] }}
          onMouseDown={(e) => { e.stopPropagation(); onResizeHandleMouseDown(e, shape.id, id); }}
        />
      ))}
    </g>
  );
};
