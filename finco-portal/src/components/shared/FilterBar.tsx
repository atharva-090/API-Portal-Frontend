import SelectDropdown from './SelectDropdown';

interface FilterConfig {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

interface FilterBarProps {
  filters: FilterConfig[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  visible: boolean;
}

export default function FilterBar({ filters, values, onChange, visible }: FilterBarProps) {
  if (!visible) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 0',
        flexWrap: 'wrap',
      }}
    >
      {filters.map(f => (
        <div key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 500 }}>{f.label}:</span>
          <SelectDropdown
            value={values[f.key] || ''}
            onChange={v => onChange(f.key, v)}
            options={f.options}
            placeholder="All"
          />
        </div>
      ))}
    </div>
  );
}
