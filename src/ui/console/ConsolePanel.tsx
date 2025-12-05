/* File: src/ui/console/ConsolePanel.tsx */
import React, { useRef, useEffect } from 'react';
import { useGraphStore } from '../../store/graphStore';
import { Trash2 } from 'lucide-react';

export const ConsolePanel: React.FC = () => {
  const logs = useGraphStore(state => state.logs);
  const clearLogs = useGraphStore(state => state.clearLogs);
  const endRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="console-panel">
      <div className="console-header">
        <span>Debug Console</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn" style={{ padding: '4px 8px' }} onClick={clearLogs} title="Clear Logs">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <div className="console-body">
        {logs.length === 0 && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px' }}>
            System ready. No logs generated.
          </div>
        )}
        {logs.map(log => (
          <div key={log.id} className={'log-entry log-' + log.level}>
            <span className="log-timestamp">
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            {log.source && (
              <span style={{ fontWeight: 'bold', marginRight: '8px' }}>
                [{log.source}]
              </span>
            )}
            <span>{log.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
};