interface FormSelectProps {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export default function FormSelect({
  label,
  required,
  value,
  onChange,
  options,
  placeholder = 'Select',
}: FormSelectProps) {
  return (
    <div>
      <label style={{
        display: 'block',
        fontSize: 13,
        fontWeight: 500,
        color: '#374151',
        marginBottom: 6,
      }}>
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '9px 12px',
          fontSize: 13,
          border: '1px solid #d1d5db',
          borderRadius: 8,
          backgroundColor: '#fff',
          color: value ? '#374151' : '#9ca3af',
          outline: 'none',
          cursor: 'pointer',
          appearance: 'auto',
        }}
        onFocus={e => (e.target.style.borderColor = '#93c5fd')}
        onBlur={e => (e.target.style.borderColor = '#d1d5db')}
      >
        <option value="">{placeholder}</option>
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
