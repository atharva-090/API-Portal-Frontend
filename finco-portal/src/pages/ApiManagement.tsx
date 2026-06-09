import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Network, Plus } from 'lucide-react';
import { useState, useCallback } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import SearchInput from '@/components/shared/SearchInput';
import VendorApiCard from '@/components/shared/VendorApiCard';
import { vendorApi, apiApi } from '@/lib/api';
import type { Vendor, Api } from '@/lib/types';

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function ApiManagement() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const { data: vendors = [] } = useQuery({ queryKey: ['vendors'], queryFn: vendorApi.list });
  const { data: apis = [] } = useQuery({ queryKey: ['apis'], queryFn: () => apiApi.list() });

  const handleSearch = useCallback((v: string) => setSearch(v), []);

  // Show active + inactive + onboarding vendors (not blacklisted)
  const visibleVendors = vendors
    .filter((v: Vendor) => v.status !== 'blacklisted')
    .filter((v: Vendor) =>
      !search || v.vendor_name.toLowerCase().includes(search.toLowerCase())
    );

  const getApiCount = (vendorId: string) =>
    apis.filter((a: Api) => a.vendor_id === vendorId).length;

  const getVendorSla = (vendorId: string) => {
    const vendorApis = apis.filter((a: Api) => a.vendor_id === vendorId && a.sla_percentage);
    if (vendorApis.length === 0) return '0%';
    const avg = vendorApis.reduce((sum: number, a: Api) => sum + (Number(a.sla_percentage) || 0), 0) / vendorApis.length;
    return `${Math.round(avg)}%`;
  };

  const getVendorRateLimit = (vendorId: string) => {
    const vendorApis = apis.filter((a: Api) => a.vendor_id === vendorId && a.requests_per_hour);
    if (vendorApis.length === 0) return '0/hr';
    const total = vendorApis.reduce((sum: number, a: Api) => sum + (Number(a.requests_per_hour) || 0), 0);
    if (total >= 1000) return `${Math.round(total / 1000)}k/hr`;
    return `${total}/hr`;
  };

  const getLastUpdated = (vendorId: string) => {
    const vendorApis = apis.filter((a: Api) => a.vendor_id === vendorId);
    if (vendorApis.length === 0) {
      const vendor = vendors.find((v: Vendor) => v.id === vendorId);
      return vendor ? timeAgo(vendor.updated_at) : '—';
    }
    const latest = vendorApis.sort((a: Api, b: Api) =>
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )[0];
    return timeAgo(latest.updated_at);
  };

  return (
    <PageWrapper title="Service Management">
      {/* Toolbar: search + create */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 24,
      }}>
        <SearchInput value={search} onChange={handleSearch} placeholder="Search..." />
        <button
          onClick={() => navigate('/service-management/create')}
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

      {/* Vendor cards grid */}
      {visibleVendors.length === 0 ? (
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, border: '1px solid #e8ecf1',
          padding: 48, textAlign: 'center',
        }}>
          <Network size={40} color="#9ca3af" style={{ margin: '0 auto 12px' }} />
          <div style={{ fontSize: 14, color: '#6b7280', fontWeight: 500 }}>
            {search ? 'No vendors match your search.' : 'No vendors available. Add vendors first to manage their APIs.'}
          </div>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
        }}>
          {visibleVendors.map((v: Vendor) => (
            <VendorApiCard
              key={v.id}
              vendorName={v.vendor_name}
              status={v.status}
              apiCount={getApiCount(v.id)}
              slaPercentage={getVendorSla(v.id)}
              rateLimit={getVendorRateLimit(v.id)}
              lastUpdated={getLastUpdated(v.id)}
              onClick={() => navigate(`/service-management/${v.id}`)}
            />
          ))}
        </div>
      )}
    </PageWrapper>
  );
}
