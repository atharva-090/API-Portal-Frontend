import { Settings, ChevronRight, Activity, Gauge } from 'lucide-react';
import StatusBadge from './StatusBadge';

interface VendorApiCardProps {
  vendorName: string;
  status: string;
  apiCount: number;
  slaPercentage: string;
  rateLimit: string;
  lastUpdated: string;
  onClick: () => void;
}

export default function VendorApiCard({
  vendorName,
  status,
  apiCount,
  slaPercentage,
  rateLimit,
  lastUpdated,
  onClick,
}: VendorApiCardProps) {
  return (
    <div
      style={{
        backgroundColor: '#fff',
        borderRadius: 12,
        border: '1px solid #e8ecf1',
        padding: '20px 22px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        transition: 'box-shadow 0.2s, border-color 0.2s',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.06)';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#c7d2e0';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLDivElement).style.borderColor = '#e8ecf1';
      }}
    >
      {/* Top row: icon + name + status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          backgroundColor: '#f0f4f8', border: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Settings size={18} color="#64748b" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#1a2332', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {vendorName}
          </div>
          <div style={{ marginTop: 2 }}>
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Activity size={13} color="#9ca3af" />
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
            {apiCount} Service{apiCount !== 1 ? 's' : ''}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Gauge size={13} color="#9ca3af" />
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
            {slaPercentage}  {rateLimit}
          </span>
        </div>
      </div>

      {/* Bottom row: last updated + manage button */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderTop: '1px solid #f1f5f9', paddingTop: 12,
      }}>
        <span style={{ fontSize: 11, color: '#9ca3af' }}>
          Last Updated : {lastUpdated}
        </span>
        <button
          onClick={onClick}
          style={{
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '6px 14px', fontSize: 12, fontWeight: 600,
            backgroundColor: '#fff', color: '#1e3a5f',
            border: '1.5px solid #1e3a5f', borderRadius: 8,
            cursor: 'pointer', transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#1e3a5f';
            (e.currentTarget as HTMLButtonElement).style.color = '#fff';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = '#fff';
            (e.currentTarget as HTMLButtonElement).style.color = '#1e3a5f';
          }}
        >
          Manage Services <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
