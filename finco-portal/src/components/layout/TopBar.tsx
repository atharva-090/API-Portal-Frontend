import { Bell } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  return (
    <div
      style={{
        height: 56,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e8ecf1',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        flexShrink: 0,
      }}
    >
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#1a2332', lineHeight: 1.3 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.2 }}>{subtitle}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', cursor: 'pointer' }}>
          <Bell size={20} color="#6b7280" strokeWidth={1.8} />
          <div
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              width: 18,
              height: 18,
              backgroundColor: '#ef4444',
              borderRadius: '50%',
              fontSize: 9,
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              border: '2px solid #fff',
            }}
          >
            6
          </div>
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            backgroundColor: '#3b5998',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 14,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          S
        </div>
      </div>
    </div>
  );
}
