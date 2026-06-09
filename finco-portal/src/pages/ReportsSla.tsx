import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  RadialBarChart, RadialBar,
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

function getHealthColor(rate: number): string {
  if (rate >= 99.5) return '#22c55e';
  if (rate >= 98) return '#f59e0b';
  return '#ef4444';
}

function getHealthLabel(rate: number): string {
  if (rate >= 99.5) return 'Healthy';
  if (rate >= 98) return 'Degraded';
  return 'Critical';
}

function getHealthBg(rate: number): string {
  if (rate >= 99.5) return '#f0fdf4';
  if (rate >= 98) return '#fefce8';
  return '#fef2f2';
}

export default function ReportsSla() {
  const [days, setDays] = useState('30');
  const [vendorFilter, setVendorFilter] = useState('');

  const params = { days: Number(days), vendor_id: vendorFilter || undefined };

  const { data: summary } = useQuery({
    queryKey: ['usage-summary', params],
    queryFn: () => usageApi.summary(params),
  });
  const { data: byApi = [] } = useQuery({
    queryKey: ['usage-by-api', params],
    queryFn: () => usageApi.byApi(params),
  });
  const { data: vendors = [] } = useQuery({
    queryKey: ['vendors'],
    queryFn: () => vendorApi.list(),
  });

  const overallRate = summary?.success_rate ?? 0;

  // SLA compliance: compare actual success_rate vs sla_target
  const slaApis = byApi.filter(a => a.sla_target).map(a => ({
    ...a,
    sla_met: Number(a.success_rate) >= Number(a.sla_target),
    gap: Number(a.success_rate) - Number(a.sla_target),
  }));
  const slaMet = slaApis.filter(a => a.sla_met).length;
  const slaBreached = slaApis.filter(a => !a.sla_met).length;

  // Latency breaches
  const latencyBreaches = byApi.filter(a => a.expected_response_time_ms && a.avg_latency > a.expected_response_time_ms);

  // Critical APIs health
  const _criticalApis = byApi.filter(a => {
    const api = byApi.find(x => x.api_id === a.api_id);
    return api && Number(api.total_calls) > 0;
  });

  // Error type breakdown (from byApi error counts)
  const _totalErrors = byApi.reduce((sum, a) => sum + a.error_calls, 0);

  const stats = [
    { label: 'Overall Uptime', value: `${overallRate}%`, bg: getHealthBg(overallRate), color: getHealthColor(overallRate) },
    { label: 'SLA Compliant', value: `${slaMet}/${slaApis.length}`, bg: '#f0fdf4', color: '#166534' },
    { label: 'SLA Breaches', value: slaBreached, bg: slaBreached > 0 ? '#fef2f2' : '#f0fdf4', color: slaBreached > 0 ? '#991b1b' : '#166534' },
    { label: 'Latency Breaches', value: latencyBreaches.length, bg: latencyBreaches.length > 0 ? '#fef2f2' : '#f0fdf4', color: latencyBreaches.length > 0 ? '#991b1b' : '#166534' },
  ];

  // Radial chart data for overall health
  const radialData = [{ name: 'Uptime', value: overallRate, fill: getHealthColor(overallRate) }];

  return (
    <PageWrapper title="Reports" subtitle="SLA & Health">
      <ReportsTabs active="sla" />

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

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 18, marginBottom: 18 }}>
        {/* Overall Health Gauge */}
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 8 }}>System Health</div>
          <RadialBarChart width={200} height={200} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
            startAngle={180} endAngle={0} data={radialData} barSize={14}>
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#f1f5f9' }} />
          </RadialBarChart>
          <div style={{ marginTop: -40, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: getHealthColor(overallRate) }}>{overallRate}%</div>
            <div style={{
              fontSize: 12, fontWeight: 600, padding: '3px 12px', borderRadius: 20, display: 'inline-block',
              backgroundColor: getHealthBg(overallRate), color: getHealthColor(overallRate),
            }}>
              {getHealthLabel(overallRate)}
            </div>
          </div>
        </div>

        {/* Per-API Health Grid */}
        <div style={cardStyle}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>API Health Status</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
            {byApi.map(api => {
              const rate = Number(api.success_rate);
              const latBreached = api.expected_response_time_ms && api.avg_latency > api.expected_response_time_ms;
              return (
                <div key={api.api_id} style={{
                  padding: '12px 14px', borderRadius: 8, border: '1px solid #e8ecf1',
                  backgroundColor: '#f8f9fb',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#1a2332' }}>{api.api_display_name || api.api_name}</div>
                      <div style={{ fontSize: 10, color: '#9ca3af' }}>{api.vendor_name}</div>
                    </div>
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%',
                      backgroundColor: getHealthColor(rate),
                      boxShadow: `0 0 6px ${getHealthColor(rate)}40`,
                    }} />
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11 }}>
                    <div>
                      <span style={{ color: '#9ca3af' }}>Uptime: </span>
                      <span style={{ fontWeight: 600, color: getHealthColor(rate) }}>{rate}%</span>
                    </div>
                    <div>
                      <span style={{ color: '#9ca3af' }}>Avg: </span>
                      <span style={{ fontWeight: 600, color: latBreached ? '#ef4444' : '#1a2332' }}>{api.avg_latency}ms</span>
                    </div>
                    <div>
                      <span style={{ color: '#9ca3af' }}>Calls: </span>
                      <span style={{ fontWeight: 500, color: '#6b7280' }}>{api.total_calls.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {byApi.length === 0 && (
            <div style={{ padding: 30, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No data</div>
          )}
        </div>
      </div>

      {/* SLA Compliance Table */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>SLA Compliance Details</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e8ecf1' }}>
              {['Service Name', 'Vendor', 'SLA Target', 'Actual Uptime', 'Gap', 'Avg Latency', 'Target Latency', 'Status'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slaApis.map(api => (
              <tr key={api.api_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '10px', fontWeight: 500, color: '#1a2332' }}>{api.api_display_name || api.api_name}</td>
                <td style={{ padding: '10px', color: '#6b7280' }}>{api.vendor_name}</td>
                <td style={{ padding: '10px', color: '#6b7280' }}>{api.sla_target}%</td>
                <td style={{ padding: '10px', fontWeight: 600, color: getHealthColor(Number(api.success_rate)) }}>{api.success_rate}%</td>
                <td style={{ padding: '10px', fontWeight: 600, color: api.gap >= 0 ? '#22c55e' : '#ef4444' }}>
                  {api.gap >= 0 ? '+' : ''}{api.gap.toFixed(2)}%
                </td>
                <td style={{ padding: '10px', color: '#6b7280' }}>{api.avg_latency}ms</td>
                <td style={{ padding: '10px', color: '#6b7280' }}>{api.expected_response_time_ms ? `${api.expected_response_time_ms}ms` : '—'}</td>
                <td style={{ padding: '10px' }}>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
                    backgroundColor: api.sla_met ? '#f0fdf4' : '#fef2f2',
                    color: api.sla_met ? '#22c55e' : '#ef4444',
                  }}>
                    {api.sla_met ? 'Compliant' : 'Breached'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {slaApis.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>No APIs with SLA targets configured</div>
        )}
      </div>

      {/* Error Summary */}
      <div style={cardStyle}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Error Distribution by API</div>
        {byApi.filter(a => a.error_calls > 0).length > 0 ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byApi.filter(a => a.error_calls > 0).sort((a, b) => b.error_calls - a.error_calls).slice(0, 10)}
              layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="api_name" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} width={140} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
                formatter={(v: number | undefined) => [v ?? 0, 'Errors']} />
              <Bar dataKey="error_calls" radius={[0, 4, 4, 0]} barSize={18}>
                {byApi.filter(a => a.error_calls > 0).sort((a, b) => b.error_calls - a.error_calls).slice(0, 10).map((_, i) => (
                  <Cell key={i} fill={i < 3 ? '#ef4444' : '#fca5a5'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: '#22c55e', fontSize: 13 }}>No errors in this period 🎉</div>
        )}
      </div>
    </PageWrapper>
  );
}
