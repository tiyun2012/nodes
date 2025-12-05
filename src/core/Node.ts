/* File: src/core/Node.ts */
import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from '../events/EventEmitter';
import { NodeInterface } from './NodeInterface';
import type { Position } from './types'; // Fixed: Type-only import

export abstract class AbstractNode extends EventEmitter {
  id: string;
  type: string;
  title: string;
  position: Position = { x: 0, y: 0 };
  inputs: Record<string, NodeInterface> = {};
  outputs: Record<string, NodeInterface> = {};
  data: Record<string, any> = {};

  constructor(type: string, title?: string) {
    super();
    this.id = uuidv4();
    this.type = type;
    this.title = title || type;
  }

  // The core execution logic to be implemented by specific nodes
  abstract execute(inputs: Record<string, any>): Promise<Record<string, any>> | Record<string, any>;

  addInput(key: string, intf: NodeInterface) {
    this.inputs[key] = intf;
  }

  addOutput(key: string, intf: NodeInterface) {
    this.outputs[key] = intf;
  }
}