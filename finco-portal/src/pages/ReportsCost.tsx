import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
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
  backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', padding: '20px 24px',
};

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#22c55e', '#ec4899', '#14b8a6', '#f97316'];

const CATEGORY_COLORS: Record<string, string> = {
  kyc: '#3b82f6', bank_verification: '#22c55e', document_verification: '#f59e0b',
  fraud: '#ef4444', other: '#9ca3af',
};

export default function ReportsCost() {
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

  // Vendor cost aggregation
  const vendorCosts: Record<string, { name: string; cost: number; vendorCost: number; margin: number }> = {};
  byApi.forEach(a => {
    if (!vendorCosts[a.vendor_id]) vendorCosts[a.vendor_id] = { name: a.vendor_name, cost: 0, vendorCost: 0, margin: 0 };
    vendorCosts[a.vendor_id].cost += Number(a.total_cost);
    vendorCosts[a.vendor_id].vendorCost += Number(a.total_vendor_cost);
    vendorCosts[a.vendor_id].margin += Number(a.margin);
  });
  const vendorCostList = Object.values(vendorCosts).sort((a, b) => b.cost - a.cost);

  // Category breakdown
  const catCosts: Record<string, number> = {};
  byApi.forEach(a => {
    const cat = a.api_category || 'other';
    catCosts[cat] = (catCosts[cat] || 0) + Number(a.total_cost);
  });
  const catData = Object.entries(catCosts).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 })).sort((a, b) => b.value - a.value);

  // Top expensive APIs
  const topExpensive = [...byApi].sort((a, b) => Number(b.total_cost) - Number(a.total_cost)).slice(0, 6);

  const marginPct = summary && Number(summary.total_cost) > 0
    ? ((Number(summary.total_cost) - Number(summary.total_vendor_cost)) / Number(summary.total_cost) * 100).toFixed(1)
    : '0';

  const stats = [
    { label: 'Total Revenue', value: summary ? `₹${Number(summary.total_cost).toLocaleString('en-IN')}` : '—', bg: '#eff6ff', color: '#1e40af' },
    { label: 'Vendor Cost', value: summary ? `₹${Number(summary.total_vendor_cost).toLocaleString('en-IN')}` : '—', bg: '#fef2f2', color: '#991b1b' },
    { label: 'Margin', value: summary ? `₹${Number(summary.total_margin).toLocaleString('en-IN')}` : '—', bg: '#f0fdf4', color: '#166534' },
    { label: 'Margin %', value: `${marginPct}%`, bg: '#fefce8', color: '#854d0e' },
  ];

  return (
    <PageWrapper title="Reports" subtitle="Cost & Billing">
      <ReportsTabs active="cost" />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18 }}>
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
          <div key={s.label} style={{ backgroundColor: s.bg, borderRadius: 10, padding: '16px 18px' }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: s.color, marginBottom: 4 }}>{s.label}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1.1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Cost Trend */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Daily Cost Trend (₹)</div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false}
              tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
              labelFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              formatter={(v: unknown) => [`₹${Number(v || 0).toFixed(2)}`, '']} />
            <Legend />
            <Area type="monotone" dataKey="cost" stroke="#3b82f6" fill="#dbeafe" name="Revenue" />
            <Area type="monotone" dataKey="vendor_cost" stroke="#ef4444" fill="#fecaca" name="Vendor Cost" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Cost by Category (Pie) */}
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Cost by Category</div>
          {catData.length > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer width="55%" height={200}>
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                    {catData.map((entry, i) => (
                      <Cell key={i} fill={CATEGORY_COLORS[entry.name] || PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: unknown) => `₹${Number(v || 0).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {catData.map((c, i) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: CATEGORY_COLORS[c.name] || PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span style={{ fontSize: 12, color: '#6b7280', flex: 1, textTransform: 'capitalize' }}>{c.name.replace('_', ' ')}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#1a2332' }}>₹{c.value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ padding: 30, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data</div>
          )}
        </div>

        {/* Top Expensive APIs */}
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Most Expensive APIs</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {topExpensive.map((api, i) => (
              <div key={api.api_id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 0', borderBottom: i < topExpensive.length - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#1a2332' }}>{api.api_display_name || api.api_name}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{api.vendor_name} · {api.total_calls.toLocaleString()} calls</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>₹{Number(api.total_cost).toFixed(2)}</div>
                  <div style={{ fontSize: 10, color: '#22c55e' }}>Margin: ₹{Number(api.margin).toFixed(2)}</div>
                </div>
              </div>
            ))}
            {topExpensive.length === 0 && (
              <div style={{ padding: 30, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data</div>
            )}
          </div>
        </div>
      </div>

      {/* Vendor Cost Table */}
      <div style={cardStyle}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Cost by Vendor</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e8ecf1' }}>
              {['Vendor', 'Revenue (₹)', 'Vendor Cost (₹)', 'Margin (₹)', 'Margin %'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {vendorCostList.map(v => {
              const pct = v.cost > 0 ? ((v.margin / v.cost) * 100).toFixed(1) : '0';
              return (
                <tr key={v.name} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 500, color: '#1a2332' }}>{v.name}</td>
                  <td style={{ padding: '10px', color: '#1a2332' }}>₹{v.cost.toFixed(2)}</td>
                  <td style={{ padding: '10px', color: '#ef4444' }}>₹{v.vendorCost.toFixed(2)}</td>
                  <td style={{ padding: '10px', color: '#22c55e', fontWeight: 600 }}>₹{v.margin.toFixed(2)}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                      backgroundColor: Number(pct) >= 25 ? '#f0fdf4' : '#fefce8',
                      color: Number(pct) >= 25 ? '#22c55e' : '#854d0e',
                    }}>{pct}%</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {vendorCostList.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data available</div>
        )}
      </div>
    </PageWrapper>
  );
}
