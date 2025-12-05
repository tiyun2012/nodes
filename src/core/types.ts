/* File: src/core/types.ts */
export type NodeId = string;
export type SocketId = string;

// Using 'as const' replaces enum to avoid erasure issues
export const SocketType = {
  input: 'input',
  output: 'output'
} as const;

export type SocketType = typeof SocketType[keyof typeof SocketType];

export interface Position {
  x: number;
  y: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  source?: string; // Node ID or System
}