import { useNavigate } from 'react-router-dom';
import { Activity, Clock, DollarSign, Calculator, ShieldCheck } from 'lucide-react';

const tabs = [
  { key: 'usage', label: 'Usage & Metering', path: '/reports', icon: Activity },
  { key: 'latency', label: 'Latency', path: '/reports/latency', icon: Clock },
  { key: 'cost', label: 'Cost & Billing', path: '/reports/cost', icon: DollarSign },
  { key: 'simulator', label: 'Cost Simulator', path: '/reports/cost-simulator', icon: Calculator },
  { key: 'sla', label: 'SLA & Health', path: '/reports/sla', icon: ShieldCheck },
];

export default function ReportsTabs({ active }: { active: string }) {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex', gap: 0, marginBottom: 20,
      backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1',
      overflow: 'hidden',
    }}>
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = active === tab.key;
        return (
          <button key={tab.key} onClick={() => navigate(tab.path)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              padding: '12px 16px', fontSize: 13, fontWeight: isActive ? 600 : 500,
              color: isActive ? '#1e3a5f' : '#6b7280',
              backgroundColor: isActive ? '#eff6ff' : 'transparent',
              border: 'none', borderBottom: isActive ? '2px solid #3b5998' : '2px solid transparent',
              cursor: 'pointer', transition: 'all 0.15s',
            }}>
            <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
