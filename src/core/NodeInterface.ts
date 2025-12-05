/* File: src/core/NodeInterface.ts */
import { v4 as uuidv4 } from 'uuid';

export class NodeInterface {
  id: string;
  name: string;
  type: string; // 'string' | 'number' | 'boolean' | 'any'
  
  constructor(name: string, type: string = 'any') {
    this.id = uuidv4();
    this.name = name;
    this.type = type;
  }
}