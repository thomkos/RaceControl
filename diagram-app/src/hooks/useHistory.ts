import { useReducer, useCallback, useRef } from 'react'
import { Diagram } from '../types/diagram'

type Action =
  | { type: 'DISPATCH'; next: Diagram }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET'; diagram: Diagram }

interface HistoryState {
  past: Diagram[]
  present: Diagram
  future: Diagram[]
}

function historyReducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case 'DISPATCH':
      return {
        past: [...state.past.slice(-49), state.present],
        present: action.next,
        future: [],
      }
    case 'UNDO':
      if (state.past.length === 0) return state
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [state.present, ...state.future],
      }
    case 'REDO':
      if (state.future.length === 0) return state
      return {
        past: [...state.past, state.present],
        present: state.future[0],
        future: state.future.slice(1),
      }
    case 'RESET':
      return { past: [], present: action.diagram, future: [] }
  }
}

export function useHistory(initial: Diagram) {
  const [state, rawDispatch] = useReducer(historyReducer, {
    past: [],
    present: initial,
    future: [],
  })

  // Keep a stable ref so callbacks don't re-create
  const stateRef = useRef(state)
  stateRef.current = state

  const setDiagram = useCallback((updater: (d: Diagram) => Diagram) => {
    rawDispatch({ type: 'DISPATCH', next: updater(stateRef.current.present) })
  }, [])

  const undo = useCallback(() => rawDispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => rawDispatch({ type: 'REDO' }), [])
  const reset = useCallback((diagram: Diagram) => rawDispatch({ type: 'RESET', diagram }), [])

  return {
    diagram: state.present,
    setDiagram,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
