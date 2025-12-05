/* File: src/events/EventEmitter.ts */
export type Listener<T> = (data: T) => void;

export class EventEmitter<T = any> {
  private listeners: Map<string, Listener<any>[]> = new Map();

  on<K extends keyof T>(event: K, listener: Listener<T[K]>) {
    const strEvent = event as string;
    if (!this.listeners.has(strEvent)) {
      this.listeners.set(strEvent, []);
    }
    this.listeners.get(strEvent)!.push(listener);
  }

  off<K extends keyof T>(event: K, listener: Listener<T[K]>) {
    const strEvent = event as string;
    const listeners = this.listeners.get(strEvent);
    if (listeners) {
      this.listeners.set(
        strEvent, 
        listeners.filter(l => l !== listener)
      );
    }
  }

  emit<K extends keyof T>(event: K, data: T[K]) {
    const listeners = this.listeners.get(event as string);
    if (listeners) {
      listeners.forEach(fn => fn(data));
    }
  }
}