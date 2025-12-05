/* File: src/App.tsx */
import { useEffect, useRef, useCallback } from 'react';
import { ConsolePanel } from './ui/console/ConsolePanel';
import { Canvas } from './ui/canvas/Canvas';
import { useGraphStore } from './store/graphStore';

export default function App() {
  const addLog = useGraphStore(state => state.addLog);
  const hasLogged = useRef(false);

  // Create stable callbacks for logging
  const logInitialization = useCallback(() => {
    if (hasLogged.current) return;
    hasLogged.current = true;
    
    addLog('info', 'Gemini Flow Studio initializing...');
    addLog('info', 'Core subsystems loaded.');
    
    // Use timeouts for delayed logs
    const timer1 = setTimeout(() => addLog('warn', 'Standard Node Library: Loading...'), 500);
    const timer2 = setTimeout(() => addLog('success', 'Ready for Phase 1 development!'), 1000);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [addLog]);

  useEffect(() => {
    const cleanup = logInitialization();
    return cleanup;
  }, [logInitialization]); // Now this dependency is stable

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">Gemini Flow Studio</h1>
          <span className="phase-badge">Phase 1</span>
        </div>
        <div className="header-subtitle">
          Node-based workflow designer
        </div>
      </header>
      
      <main className="canvas-area">
        <Canvas />
      </main>
      
      <ConsolePanel />
    </div>
  );
}