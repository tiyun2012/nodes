/* File: src/ui/canvas/Canvas.tsx */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useGraphStore } from '../../store/graphStore';
import { motion } from 'framer-motion';
import { ZoomIn, ZoomOut, Hand, Maximize2 } from 'lucide-react';

export const Canvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const pan = useGraphStore(state => state.pan);
  const scale = useGraphStore(state => state.scale);
  const nodes = useGraphStore(state => state.nodes);
  const addLog = useGraphStore(state => state.addLog);
  const updatePan = useGraphStore(state => state.updatePan);
  const updateZoom = useGraphStore(state => state.updateZoom);
  const updateNodePos = useGraphStore(state => state.updateNodePos);

  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  // Create a stable callback for the log
  const logCanvasInitialized = useCallback(() => {
    addLog('info', 'Canvas initialized', 'Canvas');
  }, [addLog]);

  useEffect(() => {
    logCanvasInitialized();
  }, [logCanvasInitialized]); // Now this dependency is stable

  const handleMouseDown = (e: React.MouseEvent) => {
    const isPanKey = e.altKey || e.ctrlKey || e.metaKey;
    
    if (e.button === 1 || (e.button === 0 && isPanKey)) {
      setIsPanning(true);
      setIsDragging(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && isDragging) {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      
      updatePan({ x: pan.x + dx, y: pan.y + dy });
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const zoomSensitivity = 0.001;
    const minScale = 0.1;
    const maxScale = 3;
    
    const delta = -e.deltaY * zoomSensitivity;
    const newScale = Math.min(Math.max(minScale, scale + delta), maxScale);
    
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      const canvasX = (mouseX - pan.x) / scale;
      const canvasY = (mouseY - pan.y) / scale;
      
      updateZoom(newScale);
      
      const newPanX = mouseX - canvasX * newScale;
      const newPanY = mouseY - canvasY * newScale;
      updatePan({ x: newPanX, y: newPanY });
    }
  };

  const zoomIn = () => {
    const newScale = Math.min(scale * 1.2, 3);
    updateZoom(newScale);
  };

  const zoomOut = () => {
    const newScale = Math.max(scale / 1.2, 0.1);
    updateZoom(newScale);
  };

  const resetView = () => {
    updatePan({ x: 0, y: 0 });
    updateZoom(1);
  };

  const handleNodeDrag = useCallback((nodeId: string, info: any) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const newX = node.position.x + info.delta.x / scale;
      const newY = node.position.y + info.delta.y / scale;
      updateNodePos(nodeId, { x: newX, y: newY });
    }
  }, [nodes, scale, updateNodePos]);

  return (
    <div 
      ref={containerRef}
      className="canvas-container"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Canvas Controls */}
      <div className="canvas-controls">
        <button onClick={zoomIn} title="Zoom In">
          <ZoomIn size={16} />
        </button>
        <button onClick={zoomOut} title="Zoom Out">
          <ZoomOut size={16} />
        </button>
        <button onClick={resetView} title="Reset View">
          <Maximize2 size={16} />
        </button>
      </div>
      
      {/* Canvas World */}
      <div className="canvas-world" style={{
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
      }}>
        <div className="canvas-background" />
        
        {/* Render Nodes */}
        {nodes.map((node) => (
          <motion.div
            key={node.id}
            className="canvas-node"
            style={{
              position: 'absolute',
              left: node.position.x,
              top: node.position.y,
            }}
            drag
            dragMomentum={false}
            onDrag={(_, info) => handleNodeDrag(node.id, info)}
          >
            <div className="node-header">
              <strong>{node.title}</strong>
              <span className="node-type">{node.type}</span>
            </div>
            <div className="node-id">ID: {node.id.substring(0, 8)}...</div>
            <div className="node-ports">
              <span>Inputs: {Object.keys(node.inputs).length}</span>
              <span>Outputs: {Object.keys(node.outputs).length}</span>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Canvas Stats */}
      <div className="canvas-stats">
        <div>Pan: ({pan.x.toFixed(0)}, {pan.y.toFixed(0)})</div>
        <div>Zoom: {scale.toFixed(2)}x</div>
        <div>Nodes: {nodes.length}</div>
      </div>
    </div>
  );
};