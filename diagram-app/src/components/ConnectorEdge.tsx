import React from 'react';
import type { Connector, Shape } from '../types/diagram';
import { getAnchorPoint, elbowPath } from '../utils/geometry';

interface Props {
  connector: Connector;
  fromShape: Shape;
  toShape: Shape;
  isSelected: boolean;
  onClick: (id: string) => void;
}

export const ConnectorEdge: React.FC<Props> = ({ connector, fromShape, toShape, isSelected, onClick }) => {
  const from = getAnchorPoint(fromShape, connector.fromAnchor);
  const to = getAnchorPoint(toShape, connector.toAnchor);
  const path = elbowPath(from, to);
  const { stroke, strokeWidth, arrowEnd, lineStyle } = connector.style;
  const markerId = `arrow-${connector.id}`;

  return (
    <g onClick={(e) => { e.stopPropagation(); onClick(connector.id); }}>
      <defs>
        <marker
          id={markerId}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 10 3.5, 0 7" fill={stroke} />
        </marker>
      </defs>

      {/* Hit area (invisible wider path) */}
      <path d={path} stroke="transparent" strokeWidth={12} fill="none" style={{ cursor: 'pointer' }} />

      {/* Visible path */}
      <path
        d={path}
        stroke={isSelected ? '#3b82f6' : stroke}
        strokeWidth={isSelected ? strokeWidth + 1 : strokeWidth}
        fill="none"
        strokeDasharray={lineStyle === 'dashed' ? '6 4' : undefined}
        markerEnd={arrowEnd === 'arrow' ? `url(#${markerId})` : undefined}
        markerStart={connector.style.arrowStart === 'arrow' ? `url(#${markerId})` : undefined}
      />

      {/* Connector label */}
      {connector.label && (
        <text
          x={(from.x + to.x) / 2}
          y={(from.y + to.y) / 2 - 6}
          textAnchor="middle"
          fontSize={12}
          fill="#4a5568"
        >
          {connector.label}
        </text>
      )}
    </g>
  );
};
