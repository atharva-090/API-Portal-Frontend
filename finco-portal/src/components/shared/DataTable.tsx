import { useState } from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface Column<T> {
  key: string;
  label: string;
  width?: number | string;
  sortable?: boolean;
  render?: (row: T, index: number) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export default function DataTable<T extends object>({
  columns,
  data,
  loading = false,
  emptyIcon: EmptyIcon,
  emptyTitle = 'No data found',
  emptySubtitle,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = sortKey
    ? [...data].sort((a, b) => {
        const av = String((a as Record<string, unknown>)[sortKey] ?? '');
        const bv = String((b as Record<string, unknown>)[sortKey] ?? '');
        const cmp = av.localeCompare(bv);
        return sortDir === 'asc' ? cmp : -cmp;
      })
    : data;

  const headerStyle: React.CSSProperties = {
    padding: '10px 16px',
    fontSize: 11,
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'left',
    whiteSpace: 'nowrap',
    borderBottom: '1px solid #e8ecf1',
    backgroundColor: '#f8fafc',
    userSelect: 'none',
  };

  const cellStyle: React.CSSProperties = {
    padding: '12px 16px',
    fontSize: 13,
    color: '#374151',
    borderBottom: '1px solid #f1f5f9',
  };

  // Loading skeleton
  if (loading) {
    return (
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {columns.map(col => (
              <th key={col.key} style={{ ...headerStyle, width: col.width }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, ri) => (
            <tr key={ri}>
              {columns.map(col => (
                <td key={col.key} style={cellStyle}>
                  <div
                    style={{
                      height: 14,
                      borderRadius: 4,
                      backgroundColor: '#f1f5f9',
                      width: '70%',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div style={{ padding: '60px 20px', textAlign: 'center' }}>
        {EmptyIcon && <EmptyIcon size={40} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />}
        <div style={{ fontSize: 14, fontWeight: 600, color: '#64748b', marginBottom: 4 }}>{emptyTitle}</div>
        {emptySubtitle && <div style={{ fontSize: 12, color: '#9ca3af' }}>{emptySubtitle}</div>}
      </div>
    );
  }

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          {columns.map(col => (
            <th
              key={col.key}
              style={{ ...headerStyle, width: col.width, cursor: col.sortable ? 'pointer' : 'default' }}
              onClick={() => col.sortable && handleSort(col.key)}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {col.label}
                {col.sortable && sortKey === col.key && (
                  sortDir === 'asc'
                    ? <ArrowUp size={12} color="#3b82f6" />
                    : <ArrowDown size={12} color="#3b82f6" />
                )}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row, ri) => (
          <tr
            key={ri}
            style={{ backgroundColor: ri % 2 === 1 ? '#fafbfc' : '#fff' }}
            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f0f4ff')}
            onMouseLeave={e => (e.currentTarget.style.backgroundColor = ri % 2 === 1 ? '#fafbfc' : '#fff')}
          >
            {columns.map(col => (
              <td key={col.key} style={cellStyle}>
                {col.render ? col.render(row, ri) : String((row as Record<string, unknown>)[col.key] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
