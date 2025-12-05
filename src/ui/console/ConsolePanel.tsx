/* File: src/ui/console/ConsolePanel.tsx */
import React, { useRef, useEffect, useState } from 'react';
import { useGraphStore } from '../../store/graphStore';
import { 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Filter, 
  Search, 
  Terminal,
  Cpu,
  Settings,
  X
} from 'lucide-react';

export const ConsolePanel: React.FC = () => {
  const logs = useGraphStore(state => state.logs);
  const clearLogs = useGraphStore(state => state.clearLogs);
  const endRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'console' | 'inspector' | 'performance'>('console');
  const [logFilter, setLogFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'success'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [height, setHeight] = useState(200);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (!isCollapsed) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isCollapsed]);

  // Keyboard shortcut: Ctrl+` to toggle console
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setIsCollapsed(!isCollapsed);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCollapsed]);

  // Filter logs based on level and search term
  const filteredLogs = logs.filter(log => {
    const matchesLevel = logFilter === 'all' || log.level === logFilter;
    const matchesSearch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.source && log.source.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesLevel && matchesSearch;
  });

  // Count logs by level
  const logCounts = {
    all: logs.length,
    info: logs.filter(l => l.level === 'info').length,
    warn: logs.filter(l => l.level === 'warn').length,
    error: logs.filter(l => l.level === 'error').length,
    success: logs.filter(l => l.level === 'success').length,
  };

  const handleDragStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = height;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = startY - moveEvent.clientY;
      const newHeight = Math.max(100, Math.min(500, startHeight + deltaY));
      setHeight(newHeight);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  if (isCollapsed) {
    return (
      <div className="console-minimized" style={{
        position: 'absolute',
        bottom: '0',
        left: '0',
        right: '0',
        height: '36px',
        backgroundColor: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        zIndex: 10,
        cursor: 'pointer',
      }} onClick={() => setIsCollapsed(false)}>
        <Terminal size={14} style={{ marginRight: '8px' }} />
        <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
          Console ({logs.length} logs)
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="log-badge" style={{ 
            backgroundColor: 'var(--primary)', 
            color: 'white',
            fontSize: '0.7rem',
            padding: '2px 6px',
            borderRadius: '10px',
            fontWeight: 'bold'
          }}>
            {logCounts.error > 0 ? `${logCounts.error} errors` : 'All good'}
          </span>
          <ChevronUp size={16} />
        </div>
      </div>
    );
  }

  return (
    <div className="console-panel" style={{ 
      position: 'absolute',
      bottom: '0',
      left: '0',
      width: '100%',
      height: `${height}px`,
      backgroundColor: 'var(--surface)',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 10,
      boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.3)'
    }}>
      {/* Resize handle */}
      <div 
        className="console-resize-handle"
        onMouseDown={handleDragStart}
        style={{
          position: 'absolute',
          top: '-4px',
          left: '0',
          right: '0',
          height: '8px',
          cursor: 'ns-resize',
          zIndex: 11,
          backgroundColor: 'transparent'
        }}
      />

      {/* Header */}
      <div className="console-header" style={{
        padding: '8px 12px',
        backgroundColor: 'var(--surface-highlight)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '4px' }}>
            <button 
              className={`console-tab ${activeTab === 'console' ? 'active' : ''}`}
              onClick={() => setActiveTab('console')}
              style={{
                padding: '6px 12px',
                background: activeTab === 'console' ? 'var(--primary)' : 'transparent',
                border: 'none',
                color: activeTab === 'console' ? 'white' : 'var(--text-muted)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Terminal size={12} />
              Console
              {logs.length > 0 && (
                <span style={{
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  fontSize: '0.7rem'
                }}>
                  {logs.length}
                </span>
              )}
            </button>
            <button 
              className={`console-tab ${activeTab === 'inspector' ? 'active' : ''}`}
              onClick={() => setActiveTab('inspector')}
              style={{
                padding: '6px 12px',
                background: activeTab === 'inspector' ? 'var(--primary)' : 'transparent',
                border: 'none',
                color: activeTab === 'inspector' ? 'white' : 'var(--text-muted)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Cpu size={12} />
              Inspector
            </button>
            <button 
              className={`console-tab ${activeTab === 'performance' ? 'active' : ''}`}
              onClick={() => setActiveTab('performance')}
              style={{
                padding: '6px 12px',
                background: activeTab === 'performance' ? 'var(--primary)' : 'transparent',
                border: 'none',
                color: activeTab === 'performance' ? 'white' : 'var(--text-muted)',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Settings size={12} />
              Performance
            </button>
          </div>
        </div>

        {/* Header Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{
              position: 'absolute',
              left: '8px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
            <input
              type="text"
              placeholder="Filter logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                padding: '4px 8px 4px 28px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '4px',
                color: 'var(--text-main)',
                fontSize: '0.8rem',
                width: '160px'
              }}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: '4px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Filter dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              className="btn"
              style={{ padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
              onClick={() => {
                // Toggle filter dropdown - you can implement this
              }}
              title="Filter logs"
            >
              <Filter size={14} />
              <span style={{ fontSize: '0.8rem' }}>{logFilter}</span>
            </button>
          </div>

          {/* Clear button */}
          <button 
            className="btn" 
            style={{ padding: '4px 8px' }} 
            onClick={clearLogs} 
            title="Clear Logs"
          >
            <Trash2 size={14} />
          </button>

          {/* Collapse button */}
          <button 
            className="btn" 
            style={{ padding: '4px 8px' }} 
            onClick={() => setIsCollapsed(true)}
            title="Collapse (Ctrl+`)"
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Log level filters */}
      <div style={{
        padding: '6px 12px',
        backgroundColor: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        gap: '8px',
        fontSize: '0.8rem'
      }}>
        {(['all', 'info', 'success', 'warn', 'error'] as const).map(level => (
          <button
            key={level}
            onClick={() => setLogFilter(level)}
            style={{
              padding: '2px 8px',
              background: logFilter === level ? 
                level === 'error' ? 'var(--error)' :
                level === 'warn' ? 'var(--warning)' :
                level === 'success' ? 'var(--success)' :
                level === 'info' ? 'var(--primary)' :
                'var(--surface-highlight)' : 'transparent',
              border: 'none',
              borderRadius: '12px',
              color: logFilter === level ? 'white' : 
                level === 'error' ? 'var(--error)' :
                level === 'warn' ? 'var(--warning)' :
                level === 'success' ? 'var(--success)' :
                level === 'info' ? 'var(--primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontWeight: logFilter === level ? 'bold' : 'normal'
            }}
          >
            {level.charAt(0).toUpperCase() + level.slice(1)}
            <span style={{ 
              marginLeft: '4px',
              opacity: 0.8,
              backgroundColor: 'rgba(255,255,255,0.1)',
              padding: '0 4px',
              borderRadius: '8px'
            }}>
              {logCounts[level]}
            </span>
          </button>
        ))}
      </div>

      {/* Console Body */}
      <div className="console-body" style={{
        flex: 1,
        overflowY: 'auto',
        padding: '8px',
        fontFamily: "'Fira Code', 'Consolas', monospace",
        fontSize: '0.85rem',
      }}>
        {filteredLogs.length === 0 ? (
          <div style={{ 
            color: 'var(--text-muted)', 
            textAlign: 'center', 
            marginTop: '20px',
            fontStyle: 'italic'
          }}>
            {searchTerm ? `No logs matching "${searchTerm}"` : 'No logs to display'}
          </div>
        ) : (
          filteredLogs.map(log => (
            <div 
              key={log.id} 
              className={'log-entry log-' + log.level}
              style={{
                marginBottom: '2px',
                padding: '4px 6px',
                borderRadius: '4px',
                backgroundColor: log.level === 'error' ? 'rgba(239, 68, 68, 0.1)' :
                               log.level === 'warn' ? 'rgba(234, 179, 8, 0.1)' :
                               log.level === 'success' ? 'rgba(34, 197, 94, 0.1)' :
                               'transparent',
                display: 'flex',
                alignItems: 'flex-start',
                fontFamily: "'Fira Code', 'Consolas', monospace"
              }}
            >
              <span className="log-timestamp" style={{ 
                color: 'var(--text-muted)', 
                marginRight: '12px', 
                fontSize: '0.75rem', 
                whiteSpace: 'nowrap',
                minWidth: '75px'
              }}>
                {new Date(log.timestamp).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
              <span style={{
                marginRight: '8px',
                fontSize: '0.7rem',
                fontWeight: 'bold',
                padding: '1px 6px',
                borderRadius: '3px',
                backgroundColor: 
                  log.level === 'error' ? 'var(--error)' :
                  log.level === 'warn' ? 'var(--warning)' :
                  log.level === 'success' ? 'var(--success)' :
                  'var(--primary)',
                color: 'white'
              }}>
                {log.level.toUpperCase()}
              </span>
              {log.source && (
                <span style={{ 
                  fontWeight: 'bold', 
                  marginRight: '8px',
                  color: 'var(--accent)'
                }}>
                  [{log.source}]
                </span>
              )}
              <span style={{ 
                color: log.level === 'error' ? 'var(--error)' :
                       log.level === 'warn' ? 'var(--warning)' :
                       log.level === 'success' ? 'var(--success)' :
                       'var(--text-main)',
                wordBreak: 'break-word'
              }}>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Footer */}
      <div style={{
        padding: '4px 12px',
        backgroundColor: 'var(--surface-highlight)',
        borderTop: '1px solid var(--border)',
        fontSize: '0.75rem',
        color: 'var(--text-muted)',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <span>
          {filteredLogs.length} of {logs.length} logs shown
          {searchTerm && ` • Filter: "${searchTerm}"`}
        </span>
        <span>
          Press <kbd style={{
            backgroundColor: 'var(--surface)',
            padding: '1px 4px',
            borderRadius: '3px',
            border: '1px solid var(--border)',
            fontFamily: 'monospace'
          }}>Ctrl + `</kbd> to toggle console
        </span>
      </div>
    </div>
  );
};