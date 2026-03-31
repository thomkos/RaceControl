export type ShapeType = 'rectangle' | 'diamond' | 'circle' | 'text';
export type AnchorSide = 'N' | 'E' | 'S' | 'W';
export type ToolType = 'select' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'connector';

export interface Point {
  x: number;
  y: number;
}

export interface ShapeStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  fontSize: number;
  fontColor: string;
  rounded: boolean;
}

export interface Shape {
  id: string;
  type: ShapeType;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  style: ShapeStyle;
  zIndex: number;
}

export interface ConnectorStyle {
  stroke: string;
  strokeWidth: number;
  arrowEnd: 'arrow' | 'none';
  arrowStart: 'none' | 'arrow';
  lineStyle: 'solid' | 'dashed';
}

export interface Connector {
  id: string;
  fromShapeId: string;
  fromAnchor: AnchorSide;
  toShapeId: string;
  toAnchor: AnchorSide;
  label: string;
  style: ConnectorStyle;
}

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface Diagram {
  id: string;
  name: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  viewport: Viewport;
  shapes: Shape[];
  connectors: Connector[];
}

export const DEFAULT_SHAPE_STYLE: ShapeStyle = {
  fill: '#ffffff',
  stroke: '#4a5568',
  strokeWidth: 2,
  fontSize: 14,
  fontColor: '#1a202c',
  rounded: false,
};

export const DEFAULT_CONNECTOR_STYLE: ConnectorStyle = {
  stroke: '#4a5568',
  strokeWidth: 2,
  arrowEnd: 'arrow',
  arrowStart: 'none',
  lineStyle: 'solid',
};

export const SCHEMA_VERSION = 'racecontrol-diagram/v1';
