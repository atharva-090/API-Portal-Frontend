import { Eye, Pencil, Trash2, Plus } from 'lucide-react';
import type { ReactNode } from 'react';

type Variant = 'view' | 'edit' | 'delete' | 'primary';

interface ActionButtonProps {
  variant: Variant;
  onClick: () => void;
  children?: ReactNode;
}

const styles: Record<Variant, React.CSSProperties> = {
  view: {
    padding: '4px 14px',
    fontSize: 12,
    fontWeight: 600,
    border: '1px solid #16a34a',
    borderRadius: 6,
    backgroundColor: 'transparent',
    color: '#16a34a',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  },
  edit: {
    padding: '4px 8px',
    fontSize: 12,
    fontWeight: 500,
    border: 'none',
    borderRadius: 6,
    backgroundColor: 'transparent',
    color: '#6b7280',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  },
  delete: {
    padding: '4px 8px',
    fontSize: 12,
    fontWeight: 500,
    border: 'none',
    borderRadius: 6,
    backgroundColor: 'transparent',
    color: '#dc2626',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  },
  primary: {
    padding: '8px 18px',
    fontSize: 13,
    fontWeight: 600,
    border: 'none',
    borderRadius: 8,
    backgroundColor: '#1e3a5f',
    color: '#ffffff',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
};

const icons: Record<Variant, React.ReactNode> = {
  view: <Eye size={13} />,
  edit: <Pencil size={12} />,
  delete: <Trash2 size={12} />,
  primary: <Plus size={15} strokeWidth={2.5} />,
};

export default function ActionButton({ variant, onClick, children }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      style={styles[variant]}
      onMouseEnter={e => {
        if (variant === 'view') (e.currentTarget.style.backgroundColor = '#f0fdf4');
        if (variant === 'edit') (e.currentTarget.style.backgroundColor = '#f9fafb');
        if (variant === 'primary') (e.currentTarget.style.backgroundColor = '#2a5a8f');
      }}
      onMouseLeave={e => {
        if (variant === 'view') (e.currentTarget.style.backgroundColor = 'transparent');
        if (variant === 'edit') (e.currentTarget.style.backgroundColor = 'transparent');
        if (variant === 'primary') (e.currentTarget.style.backgroundColor = '#1e3a5f');
      }}
    >
      {icons[variant]}
      {children}
    </button>
  );
}
