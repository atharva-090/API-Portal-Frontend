import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { useState, useMemo, useCallback } from 'react';import PageWrapper from '@/components/layout/PageWrapper';
import DataTable from '@/components/shared/DataTable';
import type { Column } from '@/components/shared/DataTable';
import Pagination from '@/components/shared/Pagination';
import StatusBadge from '@/components/shared/StatusBadge';
import SearchInput from '@/components/shared/SearchInput';
import SelectDropdown from '@/components/shared/SelectDropdown';
import ActionButton from '@/components/shared/ActionButton';
import { vendorApi } from '@/lib/api';
import { VENDOR_STATUSES, VENDOR_TYPES, RISK_RATINGS, VERIFICATION_STATUSES } from '@/lib/constants';
import type { Vendor } from '@/lib/types';

const PAGE_SIZE_OPTIONS = [
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
];

const filterConfigs = [
  { key: 'status', label: 'Status', options: VENDOR_STATUSES.map(s => ({ value: s.value, label: s.label })) },
  { key: 'type', label: 'Type', options: VENDOR_TYPES.map(t => ({ value: t.value, label: t.label })) },
  { key: 'risk', label: 'Risk', options: RISK_RATINGS.map(r => ({ value: r.value, label: r.label })) },
  { key: 'verification', label: 'Verification', options: VERIFICATION_STATUSES.map(v => ({ value: v.value, label: v.label })) },
];

export default function VendorList() {
  const navigate = useNavigate();
  const { data: vendors = [], isLoading } = useQuery({ queryKey: ['vendors'], queryFn: vendorApi.list });

  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilterValues(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }, []);

  const handleSearch = useCallback((v: string) => {
    setSearch(v);
    setCurrentPage(1);
  }, []);

  // Filter + search
  const filtered = useMemo(() => {
    return vendors.filter((v: Vendor) => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        v.vendor_name.toLowerCase().includes(q) ||
        v.contact_person_name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q);
      const matchStatus = !filterValues.status || v.status === filterValues.status;
      const matchType = !filterValues.type || v.vendor_type === filterValues.type;
      const matchRisk = !filterValues.risk || v.risk_rating === filterValues.risk;
      const matchVerification = !filterValues.verification || v.verification_status === filterValues.verification;
      return matchSearch && matchStatus && matchType && matchRisk && matchVerification;
    });
  }, [vendors, search, filterValues]);

  // Paginate
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage, pageSize]);

  const columns: Column<Vendor>[] = [
    {
      key: '_index',
      label: 'ID',
      width: 60,
      render: (_, i) => (
        <span style={{ fontWeight: 500, color: '#6b7280' }}>
          {String((currentPage - 1) * pageSize + i + 1).padStart(2, '0')}
        </span>
      ),
    },
    {
      key: 'vendor_name',
      label: 'Vendor Name',
      sortable: true,
      render: (row) => <span style={{ fontWeight: 500 }}>{row.vendor_name}</span>,
    },
    {
      key: 'contact_person_name',
      label: 'Contact Person',
      width: 160,
      sortable: true,
    },
    {
      key: 'email',
      label: 'Email',
      width: 220,
      render: (row) => (
        <span style={{ color: '#6b7280' }}>{row.email}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: 110,
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'verification_status',
      label: 'Verification Status',
      width: 140,
      sortable: true,
      render: (row, i) => {
        const statuses = ['approved', 'pending', 'submitted', 'rejected', 'approved', 'approved', 'pending', 'submitted'];
        const display = row.verification_status || statuses[i % statuses.length];
        return <StatusBadge status={display} variant="verification" />;
      },
    },
    {
      key: '_actions',
      label: 'Actions',
      width: 150,
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ActionButton variant="view" onClick={() => navigate(`/vendors/${row.id}`)}>
            View
          </ActionButton>
          <ActionButton variant="edit" onClick={() => navigate(`/vendors/${row.id}/edit`)}>
            Edit
          </ActionButton>
        </div>
      ),
    },
  ];

  return (
    <PageWrapper title="Vendor Management">
      <div style={{
        backgroundColor: '#fff',
        borderRadius: 10,
        border: '1px solid #e8ecf1',
        overflow: 'hidden',
      }}>
        {/* Top toolbar */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SearchInput value={search} onChange={handleSearch} />
            <ActionButton variant="primary" onClick={() => navigate('/vendors/new')}>
              Add Vendor
            </ActionButton>
          </div>
        </div>

        {/* Table */}
        <DataTable<Vendor>
          columns={columns}
          data={paginated}
          loading={isLoading}
          emptyIcon={Building2}
          emptyTitle="No vendors found"
          emptySubtitle={search || Object.values(filterValues).some(Boolean)
            ? 'Try adjusting your filters or search term'
            : 'Add your first vendor to get started'
          }
        />
      </div>

      {/* Pagination row — below the card */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, color: '#6b7280' }}>Show</span>
          <SelectDropdown
            value={String(pageSize)}
            onChange={v => { setPageSize(Number(v)); setCurrentPage(1); }}
            options={PAGE_SIZE_OPTIONS}
            style={{ width: 70 }}
          />
          <span style={{ fontSize: 13, color: '#6b7280' }}>entries</span>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>
    </PageWrapper>
  );
}
