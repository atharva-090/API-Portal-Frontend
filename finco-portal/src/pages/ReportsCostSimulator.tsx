import { useQuery } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import PageWrapper from '@/components/layout/PageWrapper';
import ReportsTabs from '@/components/shared/ReportsTabs';
import { apiApi, vendorApi } from '@/lib/api';

const cardStyle: React.CSSProperties = {
  backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', padding: '20px 24px',
};

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 13,
  border: '1px solid #e8ecf1', borderRadius: 6,
  backgroundColor: '#f8f9fb', color: '#1a2332', outline: 'none',
};

interface SimRow {
  api_id: string;
  api_name: string;
  vendor_name: string;
  cost_per_call: number;
  vendor_cost: number;
  monthly_volume: number;
}

const VOLUME_PRESETS = [1000, 5000, 10000, 25000, 50000, 100000];

export default function ReportsCostSimulator() {
  const { data: apis = [] } = useQuery({ queryKey: ['apis'], queryFn: () => apiApi.list() });
  const { data: vendors = [] } = useQuery({ queryKey: ['vendors'], queryFn: () => vendorApi.list() });

  const [rows, setRows] = useState<SimRow[]>([]);
  const [selectedApi, setSelectedApi] = useState('');

  const vendorMap = useMemo(() => {
    const m: Record<string, string> = {};
    vendors.forEach(v => { m[v.id] = v.vendor_name; });
    return m;
  }, [vendors]);

  const billableApis = apis.filter(a => a.cost_per_call && Number(a.cost_per_call) > 0);

  const addApi = () => {
    if (!selectedApi) return;
    if (rows.find(r => r.api_id === selectedApi)) return;
    const api = apis.find(a => a.id === selectedApi);
    if (!api) return;
    setRows(prev => [...prev, {
      api_id: api.id,
      api_name: api.api_display_name || api.api_name,
      vendor_name: vendorMap[api.vendor_id] || '',
      cost_per_call: Number(api.cost_per_call) || 0,
      vendor_cost: Number(api.vendor_cost) || 0,
      monthly_volume: 10000,
    }]);
    setSelectedApi('');
  };

  const updateVolume = (apiId: string, volume: number) => {
    setRows(prev => prev.map(r => r.api_id === apiId ? { ...r, monthly_volume: volume } : r));
  };

  const removeRow = (apiId: string) => {
    setRows(prev => prev.filter(r => r.api_id !== apiId));
  };

  // Calculations
  const totals = useMemo(() => {
    let revenue = 0, vendorCost = 0;
    rows.forEach(r => {
      revenue += r.cost_per_call * r.monthly_volume;
      vendorCost += r.vendor_cost * r.monthly_volume;
    });
    return { revenue, vendorCost, margin: revenue - vendorCost, marginPct: revenue > 0 ? ((revenue - vendorCost) / revenue * 100) : 0 };
  }, [rows]);

  // Chart data
  const chartData = rows.map(r => ({
    name: r.api_name.length > 18 ? r.api_name.slice(0, 18) + '…' : r.api_name,
    revenue: Math.round(r.cost_per_call * r.monthly_volume * 100) / 100,
    vendorCost: Math.round(r.vendor_cost * r.monthly_volume * 100) / 100,
    margin: Math.round((r.cost_per_call - r.vendor_cost) * r.monthly_volume * 100) / 100,
  }));

  // Volume scaling comparison
  const scalingData = useMemo(() => {
    if (rows.length === 0) return [];
    return VOLUME_PRESETS.map(vol => {
      let rev = 0, vc = 0;
      rows.forEach(r => {
        rev += r.cost_per_call * vol;
        vc += r.vendor_cost * vol;
      });
      return { volume: vol.toLocaleString(), revenue: Math.round(rev), vendorCost: Math.round(vc), margin: Math.round(rev - vc) };
    });
  }, [rows]);

  return (
    <PageWrapper title="Reports" subtitle="Cost Simulator">
      <ReportsTabs active="simulator" />

      {/* API Selector */}
      <div style={{ ...cardStyle, marginBottom: 18 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 14 }}>Add APIs to Simulate</div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select value={selectedApi} onChange={e => setSelectedApi(e.target.value)}
            style={{ ...inputStyle, flex: 1, maxWidth: 400, cursor: 'pointer' }}>
            <option value="">Select an API...</option>
            {billableApis.filter(a => !rows.find(r => r.api_id === a.id)).map(a => (
              <option key={a.id} value={a.id}>
                {a.api_display_name || a.api_name} — ₹{Number(a.cost_per_call).toFixed(2)}/call ({vendorMap[a.vendor_id] || ''})
              </option>
            ))}
          </select>
          <button onClick={addApi}
            style={{
              padding: '9px 20px', fontSize: 13, fontWeight: 600,
              backgroundColor: '#3b5998', color: '#fff', border: 'none',
              borderRadius: 6, cursor: 'pointer', whiteSpace: 'nowrap',
            }}>
            + Add API
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <>
          {/* Volume Sliders */}
          <div style={{ ...cardStyle, marginBottom: 18 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 14 }}>Monthly Volume per API</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {rows.map(r => (
                <div key={r.api_id} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 200, flexShrink: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: '#1a2332' }}>{r.api_name}</div>
                    <div style={{ fontSize: 11, color: '#9ca3af' }}>{r.vendor_name} · ₹{r.cost_per_call}/call</div>
                  </div>
                  <input type="range" min={100} max={200000} step={100} value={r.monthly_volume}
                    onChange={e => updateVolume(r.api_id, Number(e.target.value))}
                    style={{ flex: 1, accentColor: '#3b5998', cursor: 'pointer' }} />
                  <input type="number" value={r.monthly_volume}
                    onChange={e => updateVolume(r.api_id, Number(e.target.value) || 0)}
                    style={{ ...inputStyle, width: 110, textAlign: 'right' }} />
                  <button onClick={() => removeRow(r.api_id)}
                    style={{ padding: '4px 10px', fontSize: 11, color: '#ef4444', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: 4, cursor: 'pointer' }}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 18 }}>
            <div style={{ backgroundColor: '#eff6ff', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#1e40af', marginBottom: 4 }}>Monthly Revenue</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#1e40af', lineHeight: 1.1 }}>₹{totals.revenue.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ backgroundColor: '#fef2f2', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#991b1b', marginBottom: 4 }}>Vendor Cost</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#991b1b', lineHeight: 1.1 }}>₹{totals.vendorCost.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ backgroundColor: '#f0fdf4', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#166534', marginBottom: 4 }}>Projected Margin</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#166534', lineHeight: 1.1 }}>₹{totals.margin.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ backgroundColor: '#fefce8', borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 500, color: '#854d0e', marginBottom: 4 }}>Margin %</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: '#854d0e', lineHeight: 1.1 }}>{totals.marginPct.toFixed(1)}%</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
            {/* Per-API Comparison */}
            <div style={cardStyle}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Revenue vs Vendor Cost per API</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
                    formatter={(v: unknown) => `₹${Number(v || 0).toLocaleString('en-IN')}`} />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} barSize={24} />
                  <Bar dataKey="vendorCost" fill="#ef4444" name="Vendor Cost" radius={[4, 4, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Volume Scaling */}
            <div style={cardStyle}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>What-If: Volume Scaling</div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={scalingData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis dataKey="volume" tick={{ fontSize: 10, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12 }}
                    formatter={(v: unknown) => `₹${Number(v || 0).toLocaleString('en-IN')}`} />
                  <Legend />
                  <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} barSize={18} />
                  <Bar dataKey="vendorCost" fill="#ef4444" name="Vendor Cost" radius={[4, 4, 0, 0]} barSize={18} />
                  <Bar dataKey="margin" fill="#22c55e" name="Margin" radius={[4, 4, 0, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Breakdown Table */}
          <div style={cardStyle}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#374151', marginBottom: 16 }}>Detailed Breakdown</div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e8ecf1' }}>
                  {['API', 'Vendor', '₹/Call', 'Vendor ₹/Call', 'Volume', 'Revenue', 'Vendor Cost', 'Margin', 'Margin %'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 10px', fontSize: 11, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(r => {
                  const rev = r.cost_per_call * r.monthly_volume;
                  const vc = r.vendor_cost * r.monthly_volume;
                  const margin = rev - vc;
                  const pct = rev > 0 ? (margin / rev * 100).toFixed(1) : '0';
                  return (
                    <tr key={r.api_id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px', fontWeight: 500, color: '#1a2332' }}>{r.api_name}</td>
                      <td style={{ padding: '10px', color: '#6b7280' }}>{r.vendor_name}</td>
                      <td style={{ padding: '10px', color: '#1a2332' }}>₹{r.cost_per_call.toFixed(2)}</td>
                      <td style={{ padding: '10px', color: '#ef4444' }}>₹{r.vendor_cost.toFixed(2)}</td>
                      <td style={{ padding: '10px', color: '#6b7280' }}>{r.monthly_volume.toLocaleString()}</td>
                      <td style={{ padding: '10px', fontWeight: 600, color: '#1e40af' }}>₹{rev.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '10px', color: '#ef4444' }}>₹{vc.toLocaleString('en-IN')}</td>
                      <td style={{ padding: '10px', fontWeight: 600, color: '#22c55e' }}>₹{margin.toLocaleString('en-IN')}</td>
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
                {/* Totals row */}
                <tr style={{ borderTop: '2px solid #e8ecf1', backgroundColor: '#f8f9fb' }}>
                  <td colSpan={5} style={{ padding: '10px', fontWeight: 700, color: '#1a2332' }}>TOTAL</td>
                  <td style={{ padding: '10px', fontWeight: 700, color: '#1e40af' }}>₹{totals.revenue.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '10px', fontWeight: 700, color: '#ef4444' }}>₹{totals.vendorCost.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '10px', fontWeight: 700, color: '#22c55e' }}>₹{totals.margin.toLocaleString('en-IN')}</td>
                  <td style={{ padding: '10px', fontWeight: 700, color: '#854d0e' }}>{totals.marginPct.toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {rows.length === 0 && (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🧮</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Cost Simulator</div>
          <div style={{ fontSize: 13, color: '#9ca3af', maxWidth: 400, margin: '0 auto' }}>
            Select APIs above and adjust monthly volumes to see projected revenue, vendor costs, and margins in real-time.
          </div>
        </div>
      )}
    </PageWrapper>
  );
}
