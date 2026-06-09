import { Handle, Position, type NodeProps } from '@xyflow/react';
import { CheckCircle } from 'lucide-react';

export default function RespondNode({ data }: NodeProps) {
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
        border: `2px solid ${status === 'running' ? '#facc15' : status === 'success' ? '#22c55e' : '#22c55e'}`,
        boxShadow: status ? `0 0 20px ${glowColor}` : '0 2px 12px rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
        cursor: 'pointer',
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}>
        <CheckCircle size={28} color="#22c55e" />

        <div style={{
          position: 'absolute', top: -8, right: -12,
          backgroundColor: '#22c55e', color: '#fff',
          fontSize: 8, fontWeight: 700, padding: '2px 6px',
          borderRadius: 4, letterSpacing: 0.5,
        }}>
          {(data.statusCode as number) || 200}
        </div>

        <Handle type="target" position={Position.Left}
          style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#d1d5db', border: '2px solid #9ca3af', left: -5 }} />
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#1a2332', textAlign: 'center', maxWidth: 120 }}>
        {data.label as string}
      </div>
    </div>
  );
}
