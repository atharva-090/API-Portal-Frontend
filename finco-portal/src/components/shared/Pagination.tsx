import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, totalItems, pageSize, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  // Build page numbers with ellipsis
  const pages: (number | '...')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  const btnBase: React.CSSProperties = {
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: 'none',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 4px',
    }}>
      <span style={{ fontSize: 12, color: '#6b7280' }}>
        Showing {start}-{end} from {totalItems}
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {/* Prev */}
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          style={{
            ...btnBase,
            backgroundColor: 'transparent',
            color: currentPage === 1 ? '#d1d5db' : '#3b82f6',
            cursor: currentPage === 1 ? 'default' : 'pointer',
          }}
        >
          <ChevronLeft size={16} />
        </button>

        {/* Pages */}
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} style={{ ...btnBase, cursor: 'default', color: '#9ca3af', backgroundColor: 'transparent' }}>
              ...
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              style={{
                ...btnBase,
                backgroundColor: p === currentPage ? '#3b82f6' : 'transparent',
                color: p === currentPage ? '#fff' : '#374151',
                border: p === currentPage ? 'none' : '1px solid #e5e7eb',
              }}
            >
              {p}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          style={{
            ...btnBase,
            backgroundColor: 'transparent',
            color: currentPage === totalPages ? '#d1d5db' : '#3b82f6',
            cursor: currentPage === totalPages ? 'default' : 'pointer',
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
