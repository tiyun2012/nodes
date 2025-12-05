/* File: src/App.tsx */
import { useEffect, useRef } from 'react';  // Add useRef
import { ConsolePanel } from './ui/console/ConsolePanel';
import { useGraphStore } from './store/graphStore';

export default function App() {
  const addLog = useGraphStore(state => state.addLog);
  const hasLogged = useRef(false);  // Track if we've already logged

  // Simulate startup logs
  useEffect(() => {

    // Prevent duplicate logs in StrictMode
    if (hasLogged.current) return;
    hasLogged.current = true;
    addLog('info', 'Gemini Flow Studio initializing...');
    addLog('info', 'Core subsystems loaded.');
    setTimeout(() => addLog('warn', 'Standard Node Library: Loading...'), 500);
    setTimeout(() => addLog('success', 'Ready for Phase 1 development!'), 1000);
  }, []);

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
    position: 'relative' as const,
    backgroundColor: 'var(--background)',
    color: 'var(--text-main)',
  };

  const titleStyle = {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    background: 'linear-gradient(to right, var(--primary), var(--accent))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '1rem',
  };

  return (
    <div style={containerStyle}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h1 style={titleStyle}>
          Gemini Flow Studio
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Core Architecture Loaded. Ready for Canvas Implementation.
        </p>
      </div>
      
      <ConsolePanel />
    </div>
  );
}