import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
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

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getHeatmapColor(latency: number, max: number): string {
  if (!latency || !max) return '#f0fdf4';
  const ratio = latency / max;
  if (ratio < 0.25) return '#bbf7d0';
  if (ratio < 0.5) return '#fef08a';
  if (ratio < 0.75) return '#fdba74';
  return '#fca5a5';
}

export default function ReportsLatency() {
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
  const { data: heatmap = [] } = useQuery({
    queryKey: ['usage-heatmap', { days: Number(days) }],
    queryFn: () => usageApi.heatmap({ days: Number(days) }),
  });
  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorApi.list(),
  });

  // Build heatmap grid: 7 days x 24 hours
  const maxLatency = Math.max(...heatmap.map(h => h.avg_latency), 1);
  const heatGrid: Record<string, { avg_latency: number; call_count: number }> = {};
  heatmap.forEach(h => { heatGrid[`${h.day_of_week}-${h.hour}`] = h; });

  // Slowest APIs
  const slowest = [...byApi].sort((a, b) => b.avg_latency - a.avg_latency).slice(0, 8);

  // SLA breaches
  const slaBreaches = byApi.filter(a => a.expected_response_time_ms && a.avg_latency > a.expected_response_time_ms);

  const stats = [
    { label: 'Avg Latency', value: summary ? `${summary.avg_response_time}ms` : '—', bg: '#eff6ff', color: '#1e40af' },
    { label: 'P95 Latency', value: summary ? `${summary.p95_response_time}ms` : '—', bg: '#fefce8', color: '#854d0e' },
    { label: 'P99 Latency', value: summary ? `${summary.p99_response_time}ms` : '—', bg: '#fef2f2', color: '#991b1b' },
    { label: 'SLA Breaches', value: slaBreaches.length, bg: slaBreaches.length > 0 ? '#fef2f2' : '#f0fdf4', color: slaBreaches.length > 0 ? '#991b1b' : '#166534' },
  ];

  return (
    <PageWrapper title="Reports" subtitle="Latency">
      <ReportsTabs active="latency" />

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

      {/* Latency Trend */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Latency Trend (Avg ms)</div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false}
              tickFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} unit="ms" />
            <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
              labelFormatter={v => new Date(v).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              formatter={(v: unknown) => [`${Number(v || 0)}ms`, 'Avg Latency']} />
            <Legend />
            <Line type="monotone" dataKey="avg_latency" stroke="#3b82f6" strokeWidth={2} dot={false} name="Avg Latency" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Heatmap */}
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Latency Heatmap (Hour × Day)</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ fontSize: 10, color: '#9ca3af', padding: 4, textAlign: 'left' }}></th>
                  {Array.from({ length: 24 }, (_, h) => (
                    <th key={h} style={{ fontSize: 9, color: '#9ca3af', padding: '2px 3px', textAlign: 'center', fontWeight: 500 }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DAY_LABELS.map((dayLabel, dayIdx) => (
                  <tr key={dayIdx}>
                    <td style={{ fontSize: 10, color: '#6b7280', padding: '2px 6px 2px 0', fontWeight: 500 }}>{dayLabel}</td>
                    {Array.from({ length: 24 }, (_, h) => {
                      const cell = heatGrid[`${dayIdx}-${h}`];
                      return (
                        <td key={h} title={cell ? `${cell.avg_latency}ms (${cell.call_count} calls)` : 'No data'}
                          style={{
                            width: 18, height: 18, padding: 1,
                          }}>
                          <div style={{
                            width: '100%', height: 16, borderRadius: 2,
                            backgroundColor: cell ? getHeatmapColor(cell.avg_latency, maxLatency) : '#f8f9fb',
                          }} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
              <span style={{ fontSize: 10, color: '#9ca3af' }}>Low</span>
              {['#bbf7d0', '#fef08a', '#fdba74', '#fca5a5'].map(c => (
                <div key={c} style={{ width: 16, height: 10, borderRadius: 2, backgroundColor: c }} />
              ))}
              <span style={{ fontSize: 10, color: '#9ca3af' }}>High</span>
            </div>
          </div>
        </div>

        {/* Slowest APIs */}
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Slowest APIs</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {slowest.map((api, i) => {
              const breached = api.expected_response_time_ms && api.avg_latency > api.expected_response_time_ms;
              return (
                <div key={api.api_id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 0', borderBottom: i < slowest.length - 1 ? '1px solid #f1f5f9' : 'none',
                }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#1a2332' }}>{api.api_display_name || api.api_name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>{api.vendor_name}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: breached ? '#ef4444' : '#1a2332' }}>
                      {api.avg_latency}ms
                    </div>
                    <div style={{ fontSize: 10, color: '#9ca3af' }}>
                      P95: {api.p95_latency}ms · P99: {api.p99_latency}ms
                    </div>
                    {breached && (
                      <span style={{ fontSize: 9, fontWeight: 600, color: '#ef4444', backgroundColor: '#fef2f2', padding: '1px 6px', borderRadius: 4 }}>
                        SLA BREACH
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {slowest.length === 0 && (
              <div style={{ padding: 30, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data</div>
            )}
          </div>
        </div>
      </div>

      {/* Per-API Latency Table */}
      <div style={cardStyle}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Per-API Latency Breakdown</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e8ecf1' }}>
                {['Service Name', 'Vendor', 'Calls', 'Avg', 'P95', 'P99', 'SLA Target', 'Status'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {byApi.map(api => {
                const breached = api.expected_response_time_ms && api.avg_latency > api.expected_response_time_ms;
                return (
                  <tr key={api.api_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px', fontWeight: 500, color: '#1a2332' }}>{api.api_display_name || api.api_name}</td>
                    <td style={{ padding: '10px', color: '#6b7280' }}>{api.vendor_name}</td>
                    <td style={{ padding: '10px', color: '#6b7280' }}>{api.total_calls.toLocaleString()}</td>
                    <td style={{ padding: '10px', fontWeight: 600, color: breached ? '#ef4444' : '#1a2332' }}>{api.avg_latency}ms</td>
                    <td style={{ padding: '10px', color: '#6b7280' }}>{api.p95_latency}ms</td>
                    <td style={{ padding: '10px', color: '#6b7280' }}>{api.p99_latency}ms</td>
                    <td style={{ padding: '10px', color: '#6b7280' }}>{api.expected_response_time_ms ? `${api.expected_response_time_ms}ms` : '—'}</td>
                    <td style={{ padding: '10px' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                        backgroundColor: breached ? '#fef2f2' : '#f0fdf4',
                        color: breached ? '#ef4444' : '#22c55e',
                      }}>
                        {breached ? 'Breach' : 'OK'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {byApi.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data available</div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
