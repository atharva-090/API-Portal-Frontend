import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState, useCallback, useMemo } from 'react';
import { Plus, ArrowLeft, Settings, Activity, CheckCircle, Clock, Gauge, Eye } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import SearchInput from '@/components/shared/SearchInput';
import DataTable, { type Column } from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';
import StatCard from '@/components/shared/StatCard';
import { vendorApi, apiApi } from '@/lib/api';
import type { Api } from '@/lib/types';

const PAGE_SIZE = 5;

export default function VendorApiDashboard() {
  const { vendorId } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const handleSearch = useCallback((v: string) => { setSearch(v); setPage(1); }, []);

  const { data: vendor } = useQuery({
    queryKey: ['vendor', vendorId],
    queryFn: () => vendorApi.get(vendorId!),
    enabled: Boolean(vendorId),
  });

  const { data: apis = [], isLoading } = useQuery({
    queryKey: ['apis', vendorId],
    queryFn: () => apiApi.list(vendorId),
    enabled: Boolean(vendorId),
  });

  // Stats
  const stats = useMemo(() => {
    const activeApis = apis.filter(a => a.status === 'active');
    const totalHits = apis.reduce((s, a) => s + (a.requests_per_day || 0), 0);
    const avgResponse = activeApis.length > 0
      ? Math.round(activeApis.reduce((s, a) => s + (a.expected_response_time_ms || 0), 0) / activeApis.length)
      : 0;
    const successRate = activeApis.length > 0
      ? Math.round(activeApis.reduce((s, a) => s + (Number(a.sla_percentage) || 0), 0) / activeApis.length)
      : 0;
    const rateLimitUsage = apis.length > 0
      ? Math.round(apis.filter(a => a.rate_limit_enabled).length / apis.length * 100)
      : 0;
    return { totalHits, successRate, avgResponse, rateLimitUsage };
  }, [apis]);

  // Filter + paginate
  const filtered = useMemo(() =>
    apis.filter(a =>
      !search ||
      a.api_name.toLowerCase().includes(search.toLowerCase()) ||
      (a.api_display_name || '').toLowerCase().includes(search.toLowerCase())
    ),
    [apis, search]
  );

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: Column<Api>[] = [
    {
      key: 'index',
      label: 'Sr. No.',
      width: 70,
      render: (_row, i) => (
        <span style={{ fontWeight: 600, color: '#6b7280' }}>
          {String((page - 1) * PAGE_SIZE + i + 1).padStart(2, '0')}
        </span>
      ),
    },
    {
      key: 'api_name',
      label: 'Service Name',
      sortable: true,
      render: (row) => (
        <span style={{ fontWeight: 600, color: '#1a2332' }}>
          {row.api_display_name || row.api_name}
        </span>
      ),
    },
    {
      key: 'requests_per_day',
      label: 'Hits (last 24hrs)',
      sortable: true,
      render: (row) => (
        <span style={{ color: '#374151' }}>{row.requests_per_day || 0}</span>
      ),
    },
    {
      key: 'expected_response_time_ms',
      label: 'Avg Response Time',
      sortable: true,
      render: (row) => (
        <span style={{ color: '#374151' }}>{row.expected_response_time_ms ? `${row.expected_response_time_ms} ms` : '—'}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} variant="api" />,
    },
    {
      key: 'actions',
      label: 'Action',
      width: 140,
      render: (row) => (
        <button
          onClick={() => navigate(`/service-management/${vendorId}/apis/${row.id}`)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '4px 14px', fontSize: 12, fontWeight: 600,
            border: '1px solid #16a34a', borderRadius: 6,
            backgroundColor: 'transparent', color: '#16a34a', cursor: 'pointer',
          }}
          onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f0fdf4')}
          onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
        >
          <Eye size={13} /> View
        </button>
      ),
    },
  ];

  return (
    <PageWrapper title={vendor?.vendor_name || 'Vendor APIs'}>
      {/* Vendor header card */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8ecf1',
        padding: '16px 22px', marginBottom: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            onClick={() => navigate('/service-management')}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              fontSize: 13, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            backgroundColor: '#f0f4f8', border: '1px solid #e2e8f0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Settings size={20} color="#64748b" />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1a2332' }}>{vendor?.vendor_name}</div>
            <div style={{ marginTop: 2 }}>
              <StatusBadge status={vendor?.status || 'active'} />
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate(`/service-management/${vendorId}/apis/new`)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '9px 20px', fontSize: 13, fontWeight: 600,
            backgroundColor: '#1e3a5f', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer',
          }}
        >
          <Plus size={16} /> Create Service
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        <StatCard icon={Activity} value={stats.totalHits} label="Service Hits" iconBg="#eef2ff" iconColor="#4f46e5" />
        <StatCard icon={CheckCircle} value={`${stats.successRate}%`} label="Success Rate" iconBg="#f0fdf4" iconColor="#16a34a" />
        <StatCard icon={Clock} value={`${stats.avgResponse} ms`} label="Avg. Response Time" iconBg="#fef3c7" iconColor="#d97706" />
        <StatCard icon={Gauge} value={`${stats.rateLimitUsage}%`} label="Rate Limit Usage" iconBg="#fce4ec" iconColor="#e11d48" />
      </div>

      {/* Service Hits table section */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8ecf1',
        overflow: 'hidden',
      }}>
        {/* Table header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 20px', borderBottom: '1px solid #f1f5f9',
        }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#1a2332' }}>Service Hits</div>
          <SearchInput value={search} onChange={handleSearch} placeholder="Search..." />
        </div>

        {/* Table */}
        <DataTable<Api>
          columns={columns}
          data={paged}
          loading={isLoading}
          emptyIcon={Activity}
          emptyTitle="No APIs configured"
          emptySubtitle="Create your first API for this vendor"
        />

        {/* Pagination */}
        <Pagination
          currentPage={page}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </PageWrapper>
  );
}
