import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import PageWrapper from '@/components/layout/PageWrapper';
import { apiApi } from '@/lib/api';

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const apiList = [
  { name: 'Bank A/C Verify', color: '#f472b6' },
  { name: 'CKYC Verify', color: '#c084fc' },
  { name: 'CIN Verify', color: '#d4a574' },
  { name: 'Consent Status', color: '#93c5fd' },
  { name: 'DigiLocker', color: '#f87171' },
  { name: 'Doc List', color: '#86efac' },
  { name: 'Download Doc', color: '#6366f1' },
  { name: 'Driving License', color: '#fbbf24' },
  { name: 'PAN Verify', color: '#34d399' },
  { name: 'Aadhaar OTP', color: '#fb923c' },
  { name: 'GST Verify', color: '#a78bfa' },
  { name: 'Voter ID', color: '#f9a8d4' },
  { name: 'Passport OCR', color: '#67e8f9' },
];

const monthlyData: Record<string, { name: string; calls: number; color: string }[]> = {};
MONTHS.forEach(m => {
  monthlyData[m] = apiList.map(a => ({
    name: a.name,
    calls: Math.floor(Math.random() * 180) + 20,
    color: a.color,
  }));
});

export default function Dashboard() {
  const { data: apis = [] } = useQuery({
    queryKey: ['apis'],
    queryFn: () => apiApi.list(),
  });
  const [selectedMonth, setSelectedMonth] = useState('February');

  const activeApis = apis.filter(a => a.status === 'active').length;
  const data = monthlyData[selectedMonth];

  const stats = [
    { label: 'Active Services', value: activeApis || 25, bg: '#fce4ec', color: '#c62828' },
    { label: 'Total Service Hits', value: 194, bg: '#e8f5e9', color: '#2e7d32' },
    { label: 'Total Success', value: 296, bg: '#e8f5e9', color: '#2e7d32' },
    { label: 'Total Failure', value: 36, bg: '#f3e5f5', color: '#6a1b9a' },
  ];

  return (
    <PageWrapper title="Dashboard" subtitle="FINCO">
      {/* Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 14,
        marginBottom: 18,
      }}>
        {stats.map(s => (
          <div key={s.label} style={{
            backgroundColor: s.bg,
            borderRadius: 10,
            padding: '14px 12px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: s.color, marginBottom: 2 }}>
              {s.label}
            </div>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color, lineHeight: 1.1 }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Chart Card */}
      <div style={{
        backgroundColor: '#fff',
        borderRadius: 10,
        border: '1px solid #e8ecf1',
        padding: '20px 24px',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>Select Month</span>
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              style={{
                padding: '5px 10px',
                fontSize: 13,
                border: '1px solid #d1d5db',
                borderRadius: 6,
                backgroundColor: '#fff',
                color: '#374151',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#374151' }}>API Usage</div>
        </div>

        {/* Chart — each bar is one API, showing monthly total calls */}
        <ResponsiveContainer width="100%" height={340}>
          <BarChart
            data={data}
            barSize={30}
            margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: '#6b7280' }}
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={55}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#fff',
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                fontSize: 12,
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                padding: '8px 14px',
              }}
              formatter={(value) => [`${value} calls`, 'Total']}
              cursor={{ fill: 'rgba(0,0,0,0.03)' }}
            />
            <Bar dataKey="calls" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </PageWrapper>
  );
}
