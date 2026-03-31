import { useEffect } from 'react';
import { useDiagramStore } from '../store/diagramStore';
import { exportJSON } from '../utils/exportUtils';

export function useKeyboard(svgRef: React.RefObject<SVGSVGElement | null>) {
  const store = useDiagramStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement).isContentEditable;
      if (isInput) return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        store.undo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) {
        e.preventDefault();
        store.redo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        exportJSON(store.diagram);
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        store.deleteSelected();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        store.setSelection(store.diagram.shapes.map((s) => s.id));
      }
      if (e.key === 'Escape') {
        store.setActiveTool('select');
        store.clearSelection();
      }
      // Tool shortcuts
      if (!e.ctrlKey && !e.metaKey) {
        const toolMap: Record<string, Parameters<typeof store.setActiveTool>[0]> = {
          v: 'select',
          r: 'rectangle',
          d: 'diamond',
          c: 'circle',
          t: 'text',
          l: 'connector',
        };
        if (toolMap[e.key]) store.setActiveTool(toolMap[e.key]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [store, svgRef]);
}
