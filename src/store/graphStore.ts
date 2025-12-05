/* File: src/store/graphStore.ts */
import { create } from 'zustand';
import { AbstractNode } from '../core/Node';
import type { LogEntry } from '../core/types';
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
  updatePan: (pan: { x: number, y: number }) => void;
  updateZoom: (zoom: number) => void;
  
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
  
  updateNodePos: (id, pos) => set((state) => ({
    nodes: state.nodes.map(n => {
      if (n.id === id) {
        n.position = pos;
        return n;
      }
      return n;
    })
  })),
  
  updatePan: (newPan) => set({ pan: newPan }),
  
  updateZoom: (newScale) => set({ scale: newScale }),

  addLog: (level, message, source) => set((state) => ({
    logs: [
      ...state.logs, 
      { id: uuidv4(), timestamp: Date.now(), level, message, source }
    ]
  })),

  clearLogs: () => set({ logs: [] })
}));