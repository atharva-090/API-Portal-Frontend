import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';
import PageWrapper from '@/components/layout/PageWrapper';
import ReportsTabs from '@/components/shared/ReportsTabs';
import { usageApi, vendorApi } from '@/lib/api';

const PERIOD_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '60', label: 'Last 60 days' },
  { value: '90', label: 'Last 90 days' },
];

const cardStyle: React.CSSProperties = {
  backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1',
  padding: '20px 24px',
};

const statCardStyle = (bg: string): React.CSSProperties => ({
  backgroundColor: bg, borderRadius: 10, padding: '16px 18px',
});

export default function ReportsUsage() {
  const [days, setDays] = useState('30');
  const [vendorFilter, setVendorFilter] = useState('');

  const params = { days: Number(days), vendor_id: vendorFilter || undefined };

  const { data: summary } = useQuery({
    queryKey: ['usage-summary', params],
    queryFn: () => usageApi.summary(params),
  });
  const { data: daily = [] } = useQuery({
    queryKey: ['usage-daily', params],
    queryFn: () => usageApi.daily(params),
  });
  const { data: byApi = [] } = useQuery({
    queryKey: ['usage-by-api', params],
    queryFn: () => usageApi.byApi(params),
  });
  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorApi.list(),
  });

  const top10 = byApi.slice(0, 10);
  const BAR_COLORS = ['#3b82f6','#8b5cf6','#f59e0b','#ef4444','#22c55e','#ec4899','#14b8a6','#f97316','#6366f1','#64748b'];

  const stats = [
    { label: 'Total Calls', value: summary?.total_calls?.toLocaleString() ?? '—', bg: '#eff6ff', color: '#1e40af' },
    { label: 'Success Rate', value: summary ? `${summary.success_rate}%` : '—', bg: '#f0fdf4', color: '#166534' },
    { label: 'Errors', value: summary?.error_calls?.toLocaleString() ?? '—', bg: '#fef2f2', color: '#991b1b' },
    { label: 'Avg Latency', value: summary ? `${summary.avg_response_time}ms` : '—', bg: '#fefce8', color: '#854d0e' },
  ];

  return (
    <PageWrapper title="Reports" subtitle="Usage & Metering">
      <ReportsTabs active="usage" />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, alignItems: 'center' }}>
        <select value={days} onChange={e => setDays(e.target.value)}
          style={{ padding: '7px 12px', fontSize: 13, border: '1px solid #d1d5db', borderRadius: 6, backgroundColor: '#fff', color: '#374151', outline: 'none', cursor: 'pointer' }}>
          {PERIOD_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select value={vendorFilter} onChange={e => setVendorFilter(e.target.value)}
          style={{ padding: '7px 12px', fontSize: 13, border: '1px solid #d1d5db', borderRadius: 6, backgroundColor: '#fff', color: '#374151', outline: 'none', cursor: 'pointer' }}>
          <option value="">All Vendors</option>
          {vendors.filter(v => v.status === 'active').map(v => (
            <option key={v.id} value={v.id}>{v.vendor_name}</option>
          ))}
        </select>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 18 }}>
        {stats.map(s => (
          <div key={s.label} style={statCardStyle(s.bg)}>
            <div style={{ fontSize: 12, fontWeight: 500, color: s.color, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Daily Usage Trend */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Daily API Calls</div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false}
              tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
              labelFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} />
            <Area type="monotone" dataKey="success" stackId="1" stroke="#22c55e" fill="#bbf7d0" name="Success" />
            <Area type="monotone" dataKey="errors" stackId="1" stroke="#ef4444" fill="#fecaca" name="Errors" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top 10 APIs by Volume */}
      <div style={{ ...cardStyle }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Top APIs by Call Volume</div>
        {top10.length > 0 ? (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={top10} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="api_name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={140} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
                formatter={(v: unknown) => [Number(v || 0).toLocaleString(), 'Calls']} />
              <Bar dataKey="total_calls" radius={[0, 4, 4, 0]} barSize={22}>
                {top10.map((_, i) => <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data available</div>
        )}
      </div>
    </PageWrapper>
  );
}
