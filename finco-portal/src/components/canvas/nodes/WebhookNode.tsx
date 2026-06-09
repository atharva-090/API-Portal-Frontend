import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Webhook } from 'lucide-react';

export default function WebhookNode({ data }: NodeProps) {
  const status = data._status as string | undefined;

  const glowColor = status === 'running' ? 'rgba(250,204,21,0.5)'
    : status === 'success' ? 'rgba(34,197,94,0.5)' : 'none';

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
    }}>
      <div style={{
        width: 72, height: 72, borderRadius: 20,
        backgroundColor: '#ffffff',
        border: `2px solid ${status === 'running' ? '#facc15' : status === 'success' ? '#22c55e' : '#7c3aed'}`,
        boxShadow: status ? `0 0 20px ${glowColor}` : '0 2px 12px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        cursor: 'pointer',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}>
        <Webhook size={28} color="#7c3aed" />

        <div style={{
          position: 'absolute', top: -8, right: -12,
          backgroundColor: '#7c3aed', color: '#fff',
          fontSize: 8, fontWeight: 700, padding: '2px 6px',
          borderRadius: 4, letterSpacing: 0.5,
        }}>
          {(data.method as string) || 'POST'}
        </div>

        <div style={{
          position: 'absolute', top: -6, left: -6,
          width: 16, height: 16, borderRadius: '50%',
          backgroundColor: '#ef4444', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: 9,
        }}>
          ⚡
        </div>

        <Handle
          type="source"
          position={Position.Right}
          style={{
            width: 10, height: 10, borderRadius: '50%',
            backgroundColor: '#d1d5db', border: '2px solid #9ca3af',
            right: -5,
          }}
        />
      </div>

      <div style={{
        fontSize: 11, fontWeight: 600, color: '#1a2332',
        textAlign: 'center', maxWidth: 120,
      }}>
        {data.label as string}
      </div>
    </div>
  );
}
