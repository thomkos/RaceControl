import { create } from 'zustand';
import { produce } from 'immer';
import { v4 as uuid } from 'uuid';
import type {
  Diagram, Shape, Connector, Viewport, ToolType, ShapeType,
} from '../types/diagram';
import { DEFAULT_SHAPE_STYLE, DEFAULT_CONNECTOR_STYLE } from '../types/diagram';

function createEmptyDiagram(): Diagram {
  return {
    id: uuid(),
    name: 'Nieuw diagram',
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    viewport: { x: 0, y: 0, zoom: 1 },
    shapes: [],
    connectors: [],
  };
}

interface DiagramState {
  diagram: Diagram;
  selectedIds: string[];
  activeTool: ToolType;
  snapEnabled: boolean;
  past: Diagram[];
  future: Diagram[];

  // Selection
  setSelection(ids: string[]): void;
  addToSelection(id: string): void;
  clearSelection(): void;

  // Tool
  setActiveTool(tool: ToolType): void;
  setSnapEnabled(v: boolean): void;

  // Shapes
  addShape(type: ShapeType, x: number, y: number): Shape;
  updateShape(id: string, partial: Partial<Shape>): void;
  deleteSelected(): void;

  // Connectors
  addConnector(connector: Omit<Connector, 'id'>): void;
  updateConnector(id: string, partial: Partial<Connector>): void;

  // Viewport
  setViewport(vp: Partial<Viewport>): void;

  // Diagram meta
  setDiagramName(name: string): void;

  // Undo/redo
  undo(): void;
  redo(): void;

  // Persistence
  loadDiagram(diagram: Diagram): void;
  newDiagram(): void;
}

const MAX_HISTORY = 50;

export const useDiagramStore = create<DiagramState>((set, get) => {
  /** Push current diagram to undo stack before mutating */
  function pushHistory() {
    const { diagram, past } = get();
    const newPast = [...past, diagram].slice(-MAX_HISTORY);
    set({ past: newPast, future: [] });
  }

  return {
    diagram: createEmptyDiagram(),
    selectedIds: [],
    activeTool: 'select',
    snapEnabled: true,
    past: [],
    future: [],

    setSelection: (ids) => set({ selectedIds: ids }),
    addToSelection: (id) => set((s) => ({ selectedIds: [...s.selectedIds, id] })),
    clearSelection: () => set({ selectedIds: [] }),

    setActiveTool: (tool) => set({ activeTool: tool }),
    setSnapEnabled: (v) => set({ snapEnabled: v }),

    addShape: (type, x, y) => {
      pushHistory();
      const defaults: Record<ShapeType, { width: number; height: number }> = {
        rectangle: { width: 160, height: 80 },
        diamond: { width: 160, height: 80 },
        circle: { width: 100, height: 100 },
        text: { width: 120, height: 40 },
      };
      const shape: Shape = {
        id: uuid(),
        type,
        x,
        y,
        ...defaults[type],
        label: type === 'text' ? 'Label' : '',
        style: { ...DEFAULT_SHAPE_STYLE },
        zIndex: get().diagram.shapes.length,
      };
      set(
        produce((s: DiagramState) => {
          s.diagram.shapes.push(shape);
          s.diagram.updatedAt = new Date().toISOString();
        })
      );
      return shape;
    },

    updateShape: (id, partial) => {
      set(
        produce((s: DiagramState) => {
          const shape = s.diagram.shapes.find((sh) => sh.id === id);
          if (shape) Object.assign(shape, partial);
          s.diagram.updatedAt = new Date().toISOString();
        })
      );
    },

    deleteSelected: () => {
      const { selectedIds } = get();
      if (selectedIds.length === 0) return;
      pushHistory();
      set(
        produce((s: DiagramState) => {
          s.diagram.shapes = s.diagram.shapes.filter((sh) => !selectedIds.includes(sh.id));
          s.diagram.connectors = s.diagram.connectors.filter(
            (c) => !selectedIds.includes(c.id) &&
              !selectedIds.includes(c.fromShapeId) &&
              !selectedIds.includes(c.toShapeId)
          );
          s.selectedIds = [];
          s.diagram.updatedAt = new Date().toISOString();
        })
      );
    },

    addConnector: (connectorData) => {
      pushHistory();
      const connector: Connector = { id: uuid(), ...connectorData };
      set(
        produce((s: DiagramState) => {
          s.diagram.connectors.push(connector);
          s.diagram.updatedAt = new Date().toISOString();
        })
      );
    },

    updateConnector: (id, partial) => {
      set(
        produce((s: DiagramState) => {
          const conn = s.diagram.connectors.find((c) => c.id === id);
          if (conn) Object.assign(conn, partial);
        })
      );
    },

    setViewport: (vp) => {
      set(
        produce((s: DiagramState) => {
          Object.assign(s.diagram.viewport, vp);
        })
      );
    },

    setDiagramName: (name) => {
      set(
        produce((s: DiagramState) => {
          s.diagram.name = name;
        })
      );
    },

    undo: () => {
      const { past, diagram, future } = get();
      if (past.length === 0) return;
      const prev = past[past.length - 1];
      set({
        diagram: prev,
        past: past.slice(0, -1),
        future: [diagram, ...future].slice(0, MAX_HISTORY),
        selectedIds: [],
      });
    },

    redo: () => {
      const { future, diagram, past } = get();
      if (future.length === 0) return;
      const next = future[0];
      set({
        diagram: next,
        future: future.slice(1),
        past: [...past, diagram].slice(-MAX_HISTORY),
        selectedIds: [],
      });
    },

    loadDiagram: (diagram) => {
      set({ diagram, selectedIds: [], past: [], future: [] });
    },

    newDiagram: () => {
      set({ diagram: createEmptyDiagram(), selectedIds: [], past: [], future: [] });
    },
  };
});

// Convenience selectors
export const selectShapeById = (id: string) => (s: DiagramState) =>
  s.diagram.shapes.find((sh) => sh.id === id);

export const DEFAULT_CONNECTOR_STYLE_EXPORT = DEFAULT_CONNECTOR_STYLE;
