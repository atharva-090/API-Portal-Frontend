import { Search } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchInput({ value, onChange, placeholder = 'Search...' }: SearchInputProps) {
  const [local, setLocal] = useState(value);

  useEffect(() => { setLocal(value); }, [value]);

  useEffect(() => {
    const t = setTimeout(() => onChange(local), 300);
    return () => clearTimeout(t);
  }, [local, onChange]);

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <Search
        size={15}
        color="#9ca3af"
        style={{ position: 'absolute', left: 10, pointerEvents: 'none' }}
      />
      <input
        type="text"
        value={local}
        onChange={e => setLocal(e.target.value)}
        placeholder={placeholder}
        style={{
          padding: '7px 12px 7px 32px',
          fontSize: 13,
          border: '1px solid #d1d5db',
          borderRadius: 8,
          backgroundColor: '#fff',
          color: '#374151',
          outline: 'none',
          width: 200,
        }}
        onFocus={e => (e.target.style.borderColor = '#93c5fd')}
        onBlur={e => (e.target.style.borderColor = '#d1d5db')}
      />
    </div>
  );
}
