import { useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Send, X } from 'lucide-react';

export default function HttpRequestNode({ id, data }: NodeProps) {
  const status = data._status as string | undefined;
  const [hovered, setHovered] = useState(false);

  const glowColor = status === 'running' ? 'rgba(250,204,21,0.5)'
    : status === 'success' ? 'rgba(34,197,94,0.5)' : 'none';

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{
        width: 72, height: 72, borderRadius: 20,
        backgroundColor: '#ffffff',
        border: `2px solid ${status === 'running' ? '#facc15' : status === 'success' ? '#22c55e' : '#f97316'}`,
        boxShadow: status ? `0 0 20px ${glowColor}` : '0 2px 12px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        cursor: 'pointer',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}>
        <Send size={26} color="#f97316" />

        {data.method ? (
          <div style={{
            position: 'absolute', top: -8, right: -12,
            backgroundColor: '#f97316', color: '#fff',
            fontSize: 8, fontWeight: 700, padding: '2px 6px',
            borderRadius: 4, letterSpacing: 0.5,
          }}>
            {String(data.method)}
          </div>
        ) : null}

        {/* Delete button on hover */}
        {hovered && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('delete-node', { detail: { nodeId: id } }));
            }}
            onMouseDown={(e) => e.stopPropagation()}
            style={{
              position: 'absolute', top: -10, left: -10,
              width: 20, height: 20, borderRadius: '50%',
              backgroundColor: '#ef4444', color: '#fff', border: '2px solid #fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', padding: 0, lineHeight: 1,
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
              zIndex: 10,
            }}
          >
            <X size={10} />
          </button>
        )}

        <Handle type="target" position={Position.Left}
          style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#d1d5db', border: '2px solid #9ca3af', left: -5 }} />
        <Handle type="source" position={Position.Right}
          style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#d1d5db', border: '2px solid #9ca3af', right: -5 }} />
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#1a2332', textAlign: 'center', maxWidth: 120 }}>
        {String(data.label)}
      </div>
    </div>
  );
}
