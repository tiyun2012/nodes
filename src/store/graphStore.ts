/* File: src/store/graphStore.ts */
import { create } from 'zustand';
import { AbstractNode } from '../core/Node';
import type { LogEntry } from '../core/types'; // Fixed: Type-only import
import { v4 as uuidv4 } from 'uuid';

interface GraphState {
  nodes: AbstractNode[];
  connections: any[];
  logs: LogEntry[];
  scale: number;
  pan: { x: number, y: number };
  
  // Actions
  addNode: (node: AbstractNode) => void;
  updateNodePos: (id: string, pos: {x: number, y: number}) => void;
  
  // Console Actions
  addLog: (level: LogEntry['level'], message: string, source?: string) => void;
  clearLogs: () => void;
}

export const useGraphStore = create<GraphState>((set) => ({
  nodes: [],
  connections: [],
  logs: [],
  scale: 1,
  pan: { x: 0, y: 0 },
  
  addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),
  
  updateNodePos: (id, pos) => set((state) => {
    // We map to a new array to trigger reactivity, but we avoid spreading the class instance
    // to preserve its prototype and methods.
    const newNodes = state.nodes.map(n => {
      if (n.id === id) {
        // Direct mutation of the instance property is safe here as long as
        // we return a new array reference for the store.
        n.position = pos; 
        return n;
      }
      return n;
    });
    
    return { nodes: newNodes };
  }),

  addLog: (level, message, source) => set((state) => ({
    logs: [
      ...state.logs, 
      { id: uuidv4(), timestamp: Date.now(), level, message, source }
    ]
  })),

  clearLogs: () => set({ logs: [] })
}));