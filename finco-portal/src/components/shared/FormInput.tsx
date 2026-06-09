interface FormInputProps {
  label: string;
  required?: boolean;
  type?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 500,
  color: '#374151',
  marginBottom: 6,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '9px 12px',
  fontSize: 13,
  border: '1px solid #d1d5db',
  borderRadius: 8,
  backgroundColor: '#fff',
  color: '#374151',
  outline: 'none',
  transition: 'border-color 0.15s',
};

export default function FormInput({
  label,
  required,
  type = 'text',
  value,
  onChange,
  placeholder = 'Enter',
  disabled,
  rows,
}: FormInputProps) {
  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#93c5fd';
  };
  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.target.style.borderColor = '#d1d5db';
  };

  return (
    <div>
      <label style={labelStyle}>
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>
      {rows ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          style={{ ...inputStyle, resize: 'vertical' }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            ...inputStyle,
            backgroundColor: disabled ? '#f9fafb' : '#fff',
            color: disabled ? '#9ca3af' : '#374151',
          }}
          onFocus={handleFocus}
          onBlur={handleBlur}
        />
      )}
    </div>
  );
}
