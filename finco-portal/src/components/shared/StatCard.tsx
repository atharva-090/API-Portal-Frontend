import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  icon: LucideIcon;
  value: string | number;
  label: string;
  iconBg?: string;
  iconColor?: string;
}

export default function StatCard({ icon: Icon, value, label, iconBg = '#f0f4f8', iconColor = '#64748b' }: StatCardProps) {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      backgroundColor: '#fff',
      borderRadius: 12,
      border: '1px solid #e8ecf1',
      padding: '16px 18px',
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10,
        backgroundColor: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={18} color={iconColor} />
      </div>
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: '#1e3a5f', lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500, marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}
