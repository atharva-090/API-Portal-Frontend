import { useState } from 'react';
import { X, Send, CheckCircle, Play, FileText } from 'lucide-react';
import type { Node } from '@xyflow/react';
import JsonTreeTokens from './JsonTreeTokens';

interface AncestorOutput {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  data: Record<string, unknown>;
}

interface NodeConfigPanelProps {
  node: Node;
  inputData: Record<string, unknown> | null;
  outputData: Record<string, unknown> | null;
  ancestorOutputs: AncestorOutput[];
  onUpdate: (data: Record<string, unknown>) => void;
  onExecute: () => void;
  onClose: () => void;
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', fontSize: 13,
  border: '1px solid #e8ecf1', borderRadius: 6,
  backgroundColor: '#f8f9fb', color: '#1a2332', outline: 'none',
};

const NODE_HINTS: Record<string, string> = {
  'Node Name': 'Display name shown on the canvas node',
  'Status Code': 'HTTP status code returned in the response (200 = OK, 404 = Not Found)',
  'Content Type': 'Format of the response body, e.g. application/json',
  'Response Body (JSON)': 'The JSON payload sent back as the final response',
  'Response Headers (JSON)': 'Custom HTTP headers included in the response',
};

function NodeFieldLabel({ text, hint }: { text: string; hint?: string }) {
  const [showHint, setShowHint] = useState(false);
  const resolvedHint = hint || NODE_HINTS[text];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6, position: 'relative' }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: '#6b7280' }}>{text}</span>
      {resolvedHint && (
        <span onMouseEnter={() => setShowHint(true)} onMouseLeave={() => setShowHint(false)}
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: '50%', fontSize: 9, fontWeight: 700, color: '#9ca3af', border: '1px solid #d1d5db', cursor: 'help', opacity: 0, transition: 'opacity 0.15s', lineHeight: 1 }}
          className="field-hint-icon">?</span>
      )}
      {showHint && resolvedHint && (
        <div style={{ position: 'absolute', left: 0, top: '100%', marginTop: 4, zIndex: 50, padding: '6px 10px', borderRadius: 6, fontSize: 11, lineHeight: 1.4, color: '#374151', backgroundColor: '#ffffff', border: '1px solid #e8ecf1', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', maxWidth: 260, whiteSpace: 'normal', pointerEvents: 'none' }}>
          {resolvedHint}
        </div>
      )}
    </div>
  );
}

const NODE_TYPE_COLORS: Record<string, string> = {
  webhook: '#7c3aed',
  httpRequest: '#f97316',
  respond: '#22c55e',
};

/* ─── Side Panel (INPUT / OUTPUT with recursive JSON tree tokens) ─── */
function SidePanel({ title, data, emptyText, ancestorOutputs }: {
  title: string;
  data: Record<string, unknown> | null;
  emptyText: string;
  ancestorOutputs?: AncestorOutput[];
}) {
  const [viewMode, setViewMode] = useState<'schema' | 'table' | 'json'>('json');
  const hasData = data && Object.keys(data).length > 0;
  const showTokens = title === 'Input' && ancestorOutputs && ancestorOutputs.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '10px 14px', borderBottom: '1px solid #e8ecf1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8 }}>{title}</span>
        <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 4, overflow: 'hidden' }}>
          {(['schema', 'table', 'json'] as const).map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              style={{ padding: '3px 8px', fontSize: 10, fontWeight: 500, color: viewMode === mode ? '#1a2332' : '#9ca3af', backgroundColor: viewMode === mode ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer', textTransform: 'capitalize' }}>
              {mode}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        {/* Recursive JSON tree tokens from ancestor nodes */}
        {showTokens && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, paddingLeft: 4 }}>
              Drag into fields ↓
            </div>
            {ancestorOutputs!.map(ancestor => (
              <div key={ancestor.nodeId} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, paddingLeft: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: NODE_TYPE_COLORS[ancestor.nodeType] || '#9ca3af' }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>{ancestor.nodeLabel}</span>
                  <span style={{ fontSize: 10, color: '#9ca3af' }}>
                    {typeof ancestor.data === 'object' && ancestor.data ? `${Object.keys(ancestor.data).length} keys` : ''}
                  </span>
                </div>
                <JsonTreeTokens nodeLabel={ancestor.nodeLabel} data={ancestor.data} />
              </div>
            ))}
            <div style={{ borderBottom: '1px solid #e8ecf1', marginTop: 8 }} />
          </div>
        )}

        {!hasData ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: showTokens ? 'auto' : '100%', gap: 8, paddingTop: 20 }}>
            <FileText size={24} color="#e8ecf1" />
            <span style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center' }}>{emptyText}</span>
          </div>
        ) : viewMode === 'json' ? (
          <pre style={{ fontSize: 11, color: '#6b7280', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0, lineHeight: 1.6 }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        ) : viewMode === 'schema' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {Object.entries(data!).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: 11, color: '#1a2332', fontFamily: 'monospace' }}>{key}</span>
                <span style={{ fontSize: 10, color: '#9ca3af' }}>{String(typeof val)}</span>
              </div>
            ))}
          </div>
        ) : (
          <table style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={{ textAlign: 'left', padding: '4px 6px', color: '#9ca3af', borderBottom: '1px solid #e8ecf1', fontWeight: 600 }}>Key</th>
              <th style={{ textAlign: 'left', padding: '4px 6px', color: '#9ca3af', borderBottom: '1px solid #e8ecf1', fontWeight: 600 }}>Value</th>
            </tr></thead>
            <tbody>
              {Object.entries(data!).map(([key, val]) => (
                <tr key={key}>
                  <td style={{ padding: '4px 6px', color: '#6b7280', fontFamily: 'monospace', borderBottom: '1px solid #f1f5f9' }}>{key}</td>
                  <td style={{ padding: '4px 6px', color: '#1a2332', fontFamily: 'monospace', borderBottom: '1px solid #f1f5f9', wordBreak: 'break-all' }}>{typeof val === 'object' ? JSON.stringify(val) : String(val ?? '')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const nodeIcons: Record<string, { icon: typeof Send; color: string }> = {
  httpRequest: { icon: Send, color: '#f97316' },
  respond: { icon: CheckCircle, color: '#22c55e' },
};

/* ─── Droppable input field ─── */
function DroppableInput({ value, onChange, style: extraStyle, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <input
      {...rest}
      value={value}
      onChange={onChange}
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        e.preventDefault();
        setDragOver(false);
        const expr = e.dataTransfer.getData('text/plain');
        if (expr) {
          const target = e.target as HTMLInputElement;
          const start = target.selectionStart || (value as string || '').length;
          const current = (value as string) || '';
          const newVal = current.slice(0, start) + expr + current.slice(start);
          onChange({ target: { value: newVal } } as React.ChangeEvent<HTMLInputElement>);
        }
      }}
      style={{
        ...inputStyle,
        ...extraStyle,
        borderColor: dragOver ? '#f59e0b' : '#e8ecf1',
        backgroundColor: dragOver ? '#fffbeb' : '#f8f9fb',
      }}
    />
  );
}

/* ─── Droppable textarea ─── */
function DroppableTextarea({ value, onChange, style: extraStyle, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void }) {
  const [dragOver, setDragOver] = useState(false);
  return (
    <textarea
      {...rest}
      value={value}
      onChange={onChange}
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => {
        e.preventDefault();
        setDragOver(false);
        const expr = e.dataTransfer.getData('text/plain');
        if (expr) {
          const target = e.target as HTMLTextAreaElement;
          const start = target.selectionStart || (value as string || '').length;
          const current = (value as string) || '';
          const newVal = current.slice(0, start) + expr + current.slice(start);
          onChange({ target: { value: newVal } } as React.ChangeEvent<HTMLTextAreaElement>);
        }
      }}
      style={{
        ...inputStyle,
        fontFamily: 'monospace',
        fontSize: 12,
        resize: 'vertical' as const,
        ...extraStyle,
        borderColor: dragOver ? '#f59e0b' : '#e8ecf1',
        backgroundColor: dragOver ? '#fffbeb' : '#f8f9fb',
      }}
    />
  );
}

export default function NodeConfigPanel({ node, inputData, outputData, ancestorOutputs, onUpdate, onExecute, onClose }: NodeConfigPanelProps) {
  const data = node.data as Record<string, unknown>;
  const nodeInfo = nodeIcons[node.type || ''] || { icon: Send, color: '#64748b' };
  const Icon = nodeInfo.icon;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.25)',
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: '95vw', maxWidth: 1200, height: '88vh',
        backgroundColor: '#ffffff', borderRadius: 12,
        border: '1px solid #e8ecf1',
        boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 18px', borderBottom: '1px solid #e8ecf1',
          backgroundColor: '#f8f9fb', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              backgroundColor: nodeInfo.color, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon size={14} color="#fff" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>
              {data.label as string}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={onExecute}
              style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Play size={12} /> Execute step
            </button>
            <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* 3-panel body */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* LEFT — INPUT */}
          <div style={{ width: 260, borderRight: '1px solid #e8ecf1', flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <SidePanel title="Input" data={inputData} emptyText="No input data" ancestorOutputs={ancestorOutputs} />
          </div>

          {/* CENTER — PARAMETERS */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <NodeFieldLabel text="Node Name" />
              <DroppableInput value={data.label as string} onChange={e => onUpdate({ label: e.target.value })} />
            </div>

            {/* Respond node fields */}
            {node.type === 'respond' && (
              <>
                <div>
                  <NodeFieldLabel text="Status Code" />
                  <DroppableInput type="number" value={(data.statusCode as number) || 200} onChange={e => onUpdate({ statusCode: Number(e.target.value) })} />
                </div>
                <div>
                  <NodeFieldLabel text="Content Type" />
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={(data.contentType as string) || 'application/json'} onChange={e => onUpdate({ contentType: e.target.value })}>
                    <option value="application/json">application/json</option>
                    <option value="application/xml">application/xml</option>
                  </select>
                </div>
                <div>
                  <NodeFieldLabel text="Response Body (JSON)" />
                  <DroppableTextarea
                    value={(data.responseBody as string) || '{}'}
                    onChange={e => onUpdate({ responseBody: e.target.value })}
                    rows={6}
                  />
                </div>
                <div>
                  <NodeFieldLabel text="Response Headers (JSON)" />
                  <DroppableTextarea
                    value={(data.responseHeaders as string) || '{}'}
                    onChange={e => onUpdate({ responseHeaders: e.target.value })}
                    rows={3}
                  />
                </div>
              </>
            )}

          </div>

          {/* RIGHT — OUTPUT */}
          <div style={{ width: 280, borderLeft: '1px solid #e8ecf1', flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <SidePanel title="Output" data={outputData} emptyText={'No output data\nExecute step to see results'} />
          </div>
        </div>
      </div>
    </div>
  );
}
