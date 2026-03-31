import React, { useRef, useState, useCallback } from 'react';
import { useDiagramStore } from '../store/diagramStore';
import { ShapeNode } from './ShapeNode';
import { ConnectorEdge } from './ConnectorEdge';
import { snapToGrid, isPointInShape, getAnchorPoint, elbowPath } from '../utils/geometry';
import type { AnchorSide, Point, Shape } from '../types/diagram';
import { DEFAULT_CONNECTOR_STYLE } from '../types/diagram';

const GRID_SIZE = 16;

interface CanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
}

type DragMode =
  | { type: 'none' }
  | { type: 'panning'; startX: number; startY: number; vpX: number; vpY: number }
  | { type: 'moving'; startX: number; startY: number; origPositions: Record<string, Point> }
  | { type: 'resizing'; shapeId: string; handle: string; startX: number; startY: number; origShape: Shape }
  | { type: 'connecting'; fromShapeId: string; fromAnchor: AnchorSide; currentPos: Point };

function canvasPoint(e: React.MouseEvent | MouseEvent, svgEl: SVGSVGElement): Point {
  const rect = svgEl.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function toWorld(screen: Point, vpX: number, vpY: number, zoom: number): Point {
  return { x: (screen.x - vpX) / zoom, y: (screen.y - vpY) / zoom };
}

export const Canvas: React.FC<CanvasProps> = ({ svgRef }) => {
  const store = useDiagramStore();
  const { diagram, selectedIds, activeTool, snapEnabled } = store;
  const { shapes, connectors, viewport } = diagram;

  const containerRef = useRef<HTMLDivElement>(null);
  const [dragMode, setDragMode] = useState<DragMode>({ type: 'none' });
  const [hoverShapeId, setHoverShapeId] = useState<string | null>(null);
  const [tempConnector, setTempConnector] = useState<{ from: Point; to: Point } | null>(null);

  const snap = useCallback((v: number) => snapEnabled ? snapToGrid(v, GRID_SIZE) : v, [snapEnabled]);

  const getWorldPos = useCallback((e: React.MouseEvent | MouseEvent): Point => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const screen = canvasPoint(e, svgRef.current);
    return toWorld(screen, viewport.x, viewport.y, viewport.zoom);
  }, [svgRef, viewport]);

  // --- Mouse handlers ---

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    const world = getWorldPos(e);

    // Middle mouse or alt+left drag → pan
    if (e.button === 1 || e.altKey) {
      const screen = canvasPoint(e, svgRef.current!);
      setDragMode({ type: 'panning', startX: screen.x, startY: screen.y, vpX: viewport.x, vpY: viewport.y });
      return;
    }

    // Placing shapes
    if (activeTool !== 'select' && activeTool !== 'connector') {
      const x = snap(world.x - 80);
      const y = snap(world.y - 40);
      const shape = store.addShape(activeTool, x, y);
      store.setSelection([shape.id]);
      store.setActiveTool('select');
      return;
    }

    if (activeTool === 'select') {
      // Click on empty canvas → clear selection + start pan
      const clickedShape = [...shapes].reverse().find((s) => isPointInShape(s, world));
      if (!clickedShape) {
        store.clearSelection();
        const screen = canvasPoint(e, svgRef.current!);
        setDragMode({ type: 'panning', startX: screen.x, startY: screen.y, vpX: viewport.x, vpY: viewport.y });
      }
    }
  }, [activeTool, getWorldPos, snap, shapes, store, viewport, svgRef]);

  const onShapeMouseDown = useCallback((e: React.MouseEvent, shapeId: string) => {
    e.stopPropagation();
    if (activeTool !== 'select') return;

    if (e.shiftKey) {
      if (selectedIds.includes(shapeId)) {
        store.setSelection(selectedIds.filter((id) => id !== shapeId));
      } else {
        store.addToSelection(shapeId);
      }
    } else if (!selectedIds.includes(shapeId)) {
      store.setSelection([shapeId]);
    }

    const world = getWorldPos(e);
    const origPositions: Record<string, Point> = {};
    const toMove = e.shiftKey ? [...selectedIds, shapeId] : selectedIds.includes(shapeId) ? selectedIds : [shapeId];
    for (const id of toMove) {
      const s = shapes.find((sh) => sh.id === id);
      if (s) origPositions[id] = { x: s.x, y: s.y };
    }
    setDragMode({ type: 'moving', startX: world.x, startY: world.y, origPositions });
  }, [activeTool, selectedIds, shapes, store, getWorldPos]);

  const onAnchorMouseDown = useCallback((e: React.MouseEvent, shapeId: string, anchor: AnchorSide) => {
    e.stopPropagation();
    if (activeTool !== 'connector' && activeTool !== 'select') return;
    const world = getWorldPos(e);
    setDragMode({ type: 'connecting', fromShapeId: shapeId, fromAnchor: anchor, currentPos: world });
    store.clearSelection();
  }, [activeTool, getWorldPos, store]);

  const onAnchorMouseUp = useCallback((e: React.MouseEvent, toShapeId: string, toAnchor: AnchorSide) => {
    e.stopPropagation();
    if (dragMode.type !== 'connecting') return;
    if (dragMode.fromShapeId !== toShapeId) {
      store.addConnector({
        fromShapeId: dragMode.fromShapeId,
        fromAnchor: dragMode.fromAnchor,
        toShapeId,
        toAnchor,
        label: '',
        style: { ...DEFAULT_CONNECTOR_STYLE },
      });
    }
    setDragMode({ type: 'none' });
    setTempConnector(null);
  }, [dragMode, store]);

  const onResizeHandleMouseDown = useCallback((e: React.MouseEvent, shapeId: string, handle: string) => {
    e.stopPropagation();
    const world = getWorldPos(e);
    const origShape = shapes.find((s) => s.id === shapeId);
    if (!origShape) return;
    setDragMode({ type: 'resizing', shapeId, handle, startX: world.x, startY: world.y, origShape: { ...origShape } });
  }, [getWorldPos, shapes]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragMode.type === 'none') return;
    const world = getWorldPos(e);

    if (dragMode.type === 'panning') {
      const screen = canvasPoint(e, svgRef.current!);
      store.setViewport({
        x: dragMode.vpX + (screen.x - dragMode.startX),
        y: dragMode.vpY + (screen.y - dragMode.startY),
      });
      return;
    }

    if (dragMode.type === 'moving') {
      const dx = world.x - dragMode.startX;
      const dy = world.y - dragMode.startY;
      for (const [id, orig] of Object.entries(dragMode.origPositions)) {
        store.updateShape(id, { x: snap(orig.x + dx), y: snap(orig.y + dy) });
      }
      return;
    }

    if (dragMode.type === 'connecting') {
      const fromShape = shapes.find((s) => s.id === dragMode.fromShapeId);
      if (fromShape) {
        const from = getAnchorPoint(fromShape, dragMode.fromAnchor);
        setTempConnector({ from, to: world });
      }
      setDragMode((prev) => prev.type === 'connecting' ? { ...prev, currentPos: world } : prev);
      return;
    }

    if (dragMode.type === 'resizing') {
      const { shapeId, handle, startX, startY, origShape } = dragMode;
      const dx = world.x - startX;
      const dy = world.y - startY;
      let { x, y, width, height } = origShape;

      if (handle.includes('e')) width = Math.max(40, snap(origShape.width + dx));
      if (handle.includes('s')) height = Math.max(20, snap(origShape.height + dy));
      if (handle.includes('w')) { x = snap(origShape.x + dx); width = Math.max(40, origShape.width - dx); }
      if (handle.includes('n')) { y = snap(origShape.y + dy); height = Math.max(20, origShape.height - dy); }

      store.updateShape(shapeId, { x, y, width, height });
    }
  }, [dragMode, getWorldPos, snap, shapes, store, svgRef]);

  const onMouseUp = useCallback((_e: React.MouseEvent) => {
    if (dragMode.type === 'moving') {
      // Push to history only on significant moves
      const movedAny = Object.keys(dragMode.origPositions).length > 0;
      if (movedAny) {
        // History was not pushed during move updates (no-op style), push now
      }
    }
    if (dragMode.type === 'connecting') {
      setTempConnector(null);
    }
    setDragMode({ type: 'none' });
  }, [dragMode]);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    if (!svgRef.current) return;
    const screen = canvasPoint(e, svgRef.current);
    const factor = e.deltaY < 0 ? 1.1 : 0.9;
    const newZoom = Math.min(5, Math.max(0.1, viewport.zoom * factor));
    // Zoom around cursor
    const wx = (screen.x - viewport.x) / viewport.zoom;
    const wy = (screen.y - viewport.y) / viewport.zoom;
    store.setViewport({
      zoom: newZoom,
      x: screen.x - wx * newZoom,
      y: screen.y - wy * newZoom,
    });
  }, [viewport, store, svgRef]);

  const onConnectorClick = useCallback((id: string) => {
    store.setSelection([id]);
  }, [store]);

  // Grid pattern
  const gridId = 'grid-pattern';
  const { x: vpX, y: vpY, zoom } = viewport;

  // Cursor style
  const cursorStyle = activeTool !== 'select' && activeTool !== 'connector'
    ? 'crosshair'
    : dragMode.type === 'panning' ? 'grabbing' : 'default';

  return (
    <div
      ref={containerRef}
      style={{ flex: 1, overflow: 'hidden', background: '#f8fafc', position: 'relative', cursor: cursorStyle }}
    >
      <svg
        ref={svgRef as React.RefObject<SVGSVGElement>}
        width="100%" height="100%"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onWheel={onWheel}
        style={{ display: 'block' }}
      >
        <defs>
          <pattern id={gridId} width={GRID_SIZE * zoom} height={GRID_SIZE * zoom} patternUnits="userSpaceOnUse"
            x={vpX % (GRID_SIZE * zoom)} y={vpY % (GRID_SIZE * zoom)}>
            <path d={`M ${GRID_SIZE * zoom} 0 L 0 0 0 ${GRID_SIZE * zoom}`} fill="none" stroke="#e2e8f0" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gridId})`} />

        <g transform={`translate(${vpX}, ${vpY}) scale(${zoom})`}>
          {/* Connectors first (below shapes) */}
          {connectors.map((conn) => {
            const from = shapes.find((s) => s.id === conn.fromShapeId);
            const to = shapes.find((s) => s.id === conn.toShapeId);
            if (!from || !to) return null;
            return (
              <ConnectorEdge
                key={conn.id}
                connector={conn}
                fromShape={from}
                toShape={to}
                isSelected={selectedIds.includes(conn.id)}
                onClick={onConnectorClick}
              />
            );
          })}

          {/* Temporary connector while dragging */}
          {tempConnector && (
            <path
              d={elbowPath(tempConnector.from, tempConnector.to)}
              stroke="#3b82f6" strokeWidth={2} fill="none"
              strokeDasharray="5 3" style={{ pointerEvents: 'none' }}
            />
          )}

          {/* Shapes */}
          {shapes.map((shape) => (
            <ShapeNode
              key={shape.id}
              shape={shape}
              isSelected={selectedIds.includes(shape.id)}
              showAnchors={hoverShapeId === shape.id || activeTool === 'connector'}
              onMouseDown={onShapeMouseDown}
              onAnchorMouseDown={onAnchorMouseDown}
              onAnchorMouseUp={onAnchorMouseUp}
              onLabelChange={(id, label) => store.updateShape(id, { label })}
              onResizeHandleMouseDown={onResizeHandleMouseDown}
            />
          ))}
        </g>
      </svg>

      {/* Shape hover detection overlay */}
      <svg
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', width: '100%', height: '100%' }}
        onMouseMove={(e) => {
          if (!svgRef.current) return;
          const world = toWorld(canvasPoint(e, svgRef.current), vpX, vpY, zoom);
          const found = [...shapes].reverse().find((s) => isPointInShape(s, world));
          setHoverShapeId(found?.id ?? null);
        }}
      />

      {/* Zoom indicator */}
      <div style={{
        position: 'absolute', bottom: 12, right: 12,
        background: 'rgba(255,255,255,0.9)', border: '1px solid #e2e8f0',
        borderRadius: 6, padding: '4px 10px', fontSize: 12, color: '#64748b',
        fontFamily: 'monospace',
      }}>
        {Math.round(zoom * 100)}%
      </div>
    </div>
  );
};
