/* File: src/ui/console/ConsolePanel.tsx - Simplified Version */
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useGraphStore } from '../../store/graphStore';
import { Trash2, ChevronUp, ChevronDown, Search, X, Terminal, Cpu, Settings } from 'lucide-react';

export const ConsolePanel: React.FC = () => {
  const logs = useGraphStore(state => state.logs);
  const clearLogs = useGraphStore(state => state.clearLogs);
  const addLog = useGraphStore(state => state.addLog);
  const endRef = useRef<HTMLDivElement>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'console' | 'inspector' | 'performance'>('console');
  const [logFilter, setLogFilter] = useState<'all' | 'info' | 'warn' | 'error' | 'success'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Add keyboard shortcut for Ctrl+`
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setIsCollapsed(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (!isCollapsed) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isCollapsed]);

  // Filter logs
  const filteredLogs = logs.filter(log => {
    const matchesLevel = logFilter === 'all' || log.level === logFilter;
    const matchesSearch = !searchTerm || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.source && log.source.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesLevel && matchesSearch;
  });

  // Log counts
  const logCounts = {
    all: logs.length,
    info: logs.filter(l => l.level === 'info').length,
    warn: logs.filter(l => l.level === 'warn').length,
    error: logs.filter(l => l.level === 'error').length,
    success: logs.filter(l => l.level === 'success').length,
  };

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  if (isCollapsed) {
    return (
      <div className="console-minimized" onClick={() => setIsCollapsed(false)}>
        <Terminal size={14} />
        <span>Console ({logs.length} logs)</span>
        {logCounts.error > 0 && (
          <span className="log-badge error-badge">{logCounts.error} error{logCounts.error !== 1 ? 's' : ''}</span>
        )}
        <ChevronUp size={16} className="ml-auto" />
      </div>
    );
  }

  return (
    <div className="console-panel">
      {/* Header */}
      <div className="console-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['console', 'inspector', 'performance'] as const).map((tab) => (
              <button
                key={tab}
                className={`console-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'console' && <Terminal size={12} />}
                {tab === 'inspector' && <Cpu size={12} />}
                {tab === 'performance' && <Settings size={12} />}
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Header Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Search */}
          <div className="console-search">
            <Search size={14} className="search-icon" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Filter logs by text"
              className="search-input"
            />
            {searchTerm && (
              <button
                onClick={clearSearch}
                title="Clear search"
                aria-label="Clear search"
                className="clear-search-btn"
              >
                <X size={12} />
              </button>
            )}
          </div>

          <button 
            className="btn console-button-tooltip" 
            onClick={clearLogs} 
            title="Clear Logs"
            aria-label="Clear Logs"
          >
            <Trash2 size={14} />
          </button>

          <button 
            className="btn console-button-tooltip" 
            onClick={() => setIsCollapsed(true)} 
            title="Collapse Console"
            aria-label="Collapse Console"
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      {/* Log Level Filters */}
      <div className="log-filters">
        {(['all', 'info', 'success', 'warn', 'error'] as const).map(level => (
          <button
            key={level}
            onClick={() => setLogFilter(level)}
            className={`log-filter-btn ${logFilter === level ? 'active' : ''} ${level}`}
          >
            {level.charAt(0).toUpperCase() + level.slice(1)} ({logCounts[level]})
          </button>
        ))}
      </div>

      {/* Console Body */}
      <div className="console-body">
        {filteredLogs.length === 0 ? (
          <div className="no-logs">
            {searchTerm ? `No logs matching "${searchTerm}"` : 'No logs to display'}
          </div>
        ) : (
          filteredLogs.map(log => (
            <div key={log.id} className={`log-entry log-${log.level}`}>
              <span className="log-timestamp">
                {new Date(log.timestamp).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  second: '2-digit'
                })}
              </span>
              <span className="log-level">
                [{log.level.toUpperCase()}]
              </span>
              {log.source && (
                <span className="log-source">
                  [{log.source}]
                </span>
              )}
              <span className="log-message">
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Footer */}
      <div className="console-footer">
        <span>
          {filteredLogs.length} of {logs.length} logs shown
          {searchTerm && ` • Filter: "${searchTerm}"`}
        </span>
        <span>
          Press <kbd>Ctrl</kbd> + <kbd>`</kbd> to toggle console
        </span>
      </div>
    </div>
  );
};