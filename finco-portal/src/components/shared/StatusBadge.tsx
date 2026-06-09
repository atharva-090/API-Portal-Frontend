const vendorColors: Record<string, { bg: string; color: string }> = {
  active:      { bg: '#dcfce7', color: '#16a34a' },
  inactive:    { bg: '#ffedd5', color: '#ea580c' },
  blacklisted: { bg: '#fee2e2', color: '#dc2626' },
  onboarding:  { bg: '#fef9c3', color: '#ca8a04' },
};

const apiColors: Record<string, { bg: string; color: string }> = {
  active:     { bg: '#dcfce7', color: '#16a34a' },
  inactive:   { bg: '#fee2e2', color: '#dc2626' },
  draft:      { bg: '#f1f5f9', color: '#64748b' },
  deprecated: { bg: '#fef9c3', color: '#ca8a04' },
};

const verificationColors: Record<string, { bg: string; color: string }> = {
  approved:  { bg: '#dcfce7', color: '#16a34a' },
  rejected:  { bg: '#fee2e2', color: '#dc2626' },
  pending:   { bg: '#fef9c3', color: '#ca8a04' },
  submitted: { bg: '#dbeafe', color: '#1d4ed8' },
};

interface StatusBadgeProps {
  status: string;
  variant?: 'vendor' | 'api' | 'verification';
}

export default function StatusBadge({ status, variant = 'vendor' }: StatusBadgeProps) {
  const map = variant === 'api' ? apiColors : variant === 'verification' ? verificationColors : vendorColors;
  const s = map[status] || { bg: '#f1f5f9', color: '#64748b' };

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 12px',
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 600,
        backgroundColor: s.bg,
        color: s.color,
        textTransform: 'capitalize',
        lineHeight: '18px',
      }}
    >
      {status}
    </span>
  );
}
