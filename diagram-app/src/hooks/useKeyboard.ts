import { useEffect } from 'react'

interface KeyboardHandlers {
  onUndo: () => void
  onRedo: () => void
  onDelete: () => void
  onEscape: () => void
  onSelectAll?: () => void
}

export function useKeyboard(handlers: KeyboardHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      // Don't intercept when typing in inputs
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      const ctrl = e.ctrlKey || e.metaKey

      if (ctrl && e.key === 'z' && !e.shiftKey) { e.preventDefault(); handlers.onUndo() }
      if (ctrl && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); handlers.onRedo() }
      if (e.key === 'Delete' || e.key === 'Backspace') { handlers.onDelete() }
      if (e.key === 'Escape') { handlers.onEscape() }
      if (ctrl && e.key === 'a') { e.preventDefault(); handlers.onSelectAll?.() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlers])
}
