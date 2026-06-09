interface SelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  style?: React.CSSProperties;
}

export default function SelectDropdown({
  value,
  onChange,
  options,
  placeholder,
  style,
}: SelectDropdownProps) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        padding: '7px 12px',
        fontSize: 13,
        border: '1px solid #d1d5db',
        borderRadius: 8,
        backgroundColor: '#fff',
        color: '#374151',
        outline: 'none',
        cursor: 'pointer',
        ...style,
      }}
      onFocus={e => (e.target.style.borderColor = '#93c5fd')}
      onBlur={e => (e.target.style.borderColor = '#d1d5db')}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}
