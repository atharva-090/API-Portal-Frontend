import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Eye, Loader2, Upload } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import { apiApi, apiTestApi } from '@/lib/api';
import type { Api, ApiTestConfig, ApiTestLog, ApiTestFieldDef } from '@/lib/types';

const BRAND = '#2d5a8e';

export default function ApiTestPage() {
  const { apiId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDuration, setFilterDuration] = useState('custom');
  const [filterFrom, setFilterFrom] = useState('2020-01-01');
  const [filterTo, setFilterTo] = useState(new Date().toISOString().split('T')[0]);
  const [nameSearch, setNameSearch] = useState('');
  const [mobileSearch, setMobileSearch] = useState('');
  const [viewLog, setViewLog] = useState<ApiTestLog | null>(null);
  const [fileNames, setFileNames] = useState<Record<string, string>>({});

  // Fetch API details
  const { data: api } = useQuery<Api>({
    queryKey: ['api', apiId],
    queryFn: () => apiApi.get(apiId!),
    enabled: Boolean(apiId),
  });

  // Fetch test config (dynamic fields)
  const { data: config } = useQuery<ApiTestConfig>({
    queryKey: ['api-test-config', apiId],
    queryFn: () => apiTestApi.getConfig(apiId!),
    enabled: Boolean(apiId),
    retry: false,
  });

  // Fetch test logs
  const { data: logs = [], isLoading: logsLoading } = useQuery<ApiTestLog[]>({
    queryKey: ['api-test-logs', apiId, filterStatus, filterFrom, filterTo],
    queryFn: () => apiTestApi.getLogs(apiId!, {
      status: filterStatus !== 'all' ? filterStatus : undefined,
      from: filterFrom || undefined,
      to: filterTo || undefined,
    }),
    enabled: Boolean(apiId),
  });

  // Execute mutation
  const executeMutation = useMutation({
    mutationFn: (data: Record<string, string>) => apiTestApi.execute(apiId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-test-logs', apiId] });
      setFormValues({});
    },
  });

  const inputFields: ApiTestFieldDef[] = config?.input_fields || [];
  const responseFields: ApiTestFieldDef[] = config?.response_fields || [];

  const handleSubmit = () => {
    if (!inputFields.length) return;
    const missing = inputFields.filter(f => f.required && !formValues[f.key]?.trim());
    if (missing.length) return;
    executeMutation.mutate(formValues);
  };

  // Client-side search filtering on name/mobile columns
  const filteredLogs = useMemo(() => {
    let result = logs;
    if (nameSearch.trim()) {
      const q = nameSearch.toLowerCase();
      result = result.filter(l => {
        const rd = l.request_data as Record<string, unknown>;
        return Object.values(rd).some(v => String(v || '').toLowerCase().includes(q));
      });
    }
    if (mobileSearch.trim()) {
      const q = mobileSearch.toLowerCase();
      result = result.filter(l => {
        const rd = l.request_data as Record<string, unknown>;
        return Object.values(rd).some(v => String(v || '').toLowerCase().includes(q));
      });
    }
    return result;
  }, [logs, nameSearch, mobileSearch]);

  const displayName = api?.api_display_name || api?.api_name || 'API';

  /* Format a value for display — handles nested objects, arrays, booleans */
  const formatValue = (val: unknown): string => {
    if (val === null || val === undefined) return '—';
    if (typeof val === 'boolean') return val ? 'Yes' : 'No';
    if (Array.isArray(val)) {
      return val.map(v => typeof v === 'object' ? JSON.stringify(v) : String(v)).join(', ');
    }
    if (typeof val === 'object') {
      // Flatten object into readable string: "key1: val1, key2: val2"
      return Object.entries(val as Record<string, unknown>)
        .map(([k, v]) => `${k}: ${v}`)
        .join(', ');
    }
    return String(val);
  };

  /* Resolve a value from response data — supports dot notation like "address.city" */
  const resolveValue = (data: Record<string, unknown>, key: string): unknown => {
    if (key.includes('.')) {
      const parts = key.split('.');
      let current: unknown = data;
      for (const part of parts) {
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          current = (current as Record<string, unknown>)[part];
        } else {
          return undefined;
        }
      }
      return current;
    }
    return data[key];
  };

  /* Build detail popup rows — uses config fields if available, else shows all keys */
  const buildDetailRows = (data: Record<string, unknown>, fields: ApiTestFieldDef[]) => {
    const rows: { label: string; value: string }[] = [];

    if (fields.length > 0) {
      for (const field of fields) {
        const val = resolveValue(data, field.key);
        rows.push({ label: field.label, value: formatValue(val) });
      }
    } else {
      // Fallback: flatten all keys from response
      const flattenObj = (obj: Record<string, unknown>, prefix = '') => {
        for (const [k, v] of Object.entries(obj)) {
          const label = prefix ? `${prefix} > ${k}` : k;
          if (v && typeof v === 'object' && !Array.isArray(v)) {
            flattenObj(v as Record<string, unknown>, label);
          } else {
            rows.push({ label: label.replace(/_/g, ' '), value: formatValue(v) });
          }
        }
      };
      flattenObj(data);
    }

    return rows.map((row, i) => (
      <tr key={i} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8f9fb' }}>
        <td style={{
          padding: '12px 24px', fontWeight: 600, color: '#374151',
          width: '35%', borderBottom: '1px solid #f1f5f9',
          textTransform: 'capitalize',
        }}>
          {row.label}
        </td>
        <td style={{
          padding: '12px 24px', color: '#1a2332',
          borderBottom: '1px solid #f1f5f9',
          wordBreak: 'break-word', whiteSpace: 'pre-wrap',
        }}>
          {row.value}
        </td>
      </tr>
    ));
  };

  // Breadcrumb
  const breadcrumb = (
    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
      <span style={{ color: BRAND, cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/')}>FINCO</span>
      {' / '}
      <span style={{ color: BRAND, cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/api-service')}>API SERVICES</span>
      {' / '}
      <span style={{ color: '#1a2332', fontWeight: 600, textTransform: 'uppercase' }}>{displayName}</span>
    </div>
  );

  const selectStyle: React.CSSProperties = {
    padding: '8px 12px', fontSize: 13, border: '1px solid #d1d5db',
    borderRadius: 6, backgroundColor: '#fff', color: '#1a2332', outline: 'none',
    minWidth: 140,
  };
  const inputStyle: React.CSSProperties = {
    padding: '9px 14px', fontSize: 13, border: '1px solid #d1d5db',
    borderRadius: 6, backgroundColor: '#fff', color: '#1a2332', outline: 'none',
    width: '100%',
  };

  return (
    <PageWrapper title="API Service">
      {breadcrumb}

      {/* ── Test Form Section ── */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e0e6ed',
        padding: '24px 28px', marginBottom: 24,
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: BRAND, marginBottom: 20 }}>
          {displayName}
        </h3>

        {!config && (
          <div style={{ color: '#9ca3af', fontSize: 13, padding: '12px 0' }}>
            No test configuration found for this API. Seed the api_test_config table first.
          </div>
        )}

        {inputFields.length > 0 && (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(inputFields.filter(f => f.type !== 'file').length || 1, 3)}, 1fr)`,
              gap: 20, marginBottom: 20,
            }}>
              {inputFields.filter(f => f.type !== 'file').map(field => (
                <div key={field.key}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1a2332', marginBottom: 6 }}>
                    {field.label}{field.required && <span style={{ color: '#dc2626' }}>*</span>}
                  </label>
                  {field.type === 'select' && field.options ? (
                    <select
                      value={formValues[field.key] || ''}
                      onChange={e => setFormValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                      style={inputStyle}
                    >
                      <option value="">{field.label}</option>
                      {field.options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type || 'text'}
                      placeholder={field.label}
                      value={formValues[field.key] || ''}
                      onChange={e => setFormValues(prev => ({ ...prev, [field.key]: e.target.value }))}
                      style={inputStyle}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* File upload fields */}
            {inputFields.filter(f => f.type === 'file').map(field => (
              <div key={field.key} style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#1a2332', marginBottom: 8 }}>
                  {field.label}{field.required && <span style={{ color: '#dc2626' }}>*</span>}
                </label>
                <div
                  style={{
                    border: '2px dashed #d1d5db', borderRadius: 10,
                    padding: '32px 24px', textAlign: 'center',
                    backgroundColor: '#fafbfc', cursor: 'pointer',
                    transition: 'border-color 0.15s',
                  }}
                  onDragOver={e => { e.preventDefault(); (e.currentTarget as HTMLDivElement).style.borderColor = BRAND; }}
                  onDragLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = '#d1d5db'; }}
                  onDrop={e => {
                    e.preventDefault();
                    (e.currentTarget as HTMLDivElement).style.borderColor = '#d1d5db';
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      setFormValues(prev => ({ ...prev, [field.key]: file.name }));
                      setFileNames(prev => ({ ...prev, [field.key]: file.name }));
                    }
                  }}
                  onClick={() => {
                    const inp = document.getElementById(`file-input-${field.key}`) as HTMLInputElement;
                    inp?.click();
                  }}
                >
                  <input
                    id={`file-input-${field.key}`}
                    type="file"
                    accept={field.file_accept || '.pdf'}
                    style={{ display: 'none' }}
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setFormValues(prev => ({ ...prev, [field.key]: file.name }));
                        setFileNames(prev => ({ ...prev, [field.key]: file.name }));
                      }
                    }}
                  />
                  <div style={{
                    width: 48, height: 48, borderRadius: '50%',
                    backgroundColor: '#edf2f8', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 12px',
                  }}>
                    <Upload size={22} color={BRAND} strokeWidth={1.8} />
                  </div>

                  {fileNames[field.key] ? (
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>
                      {fileNames[field.key]}
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 14, color: '#1a2332' }}>
                        <span style={{ fontWeight: 600, color: BRAND }}>Click to upload</span> or drag and drop
                      </div>
                      <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Note: {field.file_hint || 'Only PDF Formats Are Allowed'}</div>
                      <div style={{ fontSize: 12, color: '#9ca3af' }}>{field.file_accept === '.jpg,.jpeg,.png' ? 'IMAGE' : 'PDF'} Limit: {field.file_limit || '15 MB'}</div>
                    </>
                  )}

                  {/* OR divider + Browse button */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    margin: '16px auto 0', maxWidth: 300,
                  }}>
                    <div style={{ flex: 1, height: 1, backgroundColor: '#d1d5db' }} />
                    <span style={{ fontSize: 12, color: '#9ca3af', fontWeight: 500 }}>OR</span>
                    <div style={{ flex: 1, height: 1, backgroundColor: '#d1d5db' }} />
                  </div>
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      const inp = document.getElementById(`file-input-${field.key}`) as HTMLInputElement;
                      inp?.click();
                    }}
                    style={{
                      marginTop: 12, padding: '9px 28px', fontSize: 13, fontWeight: 600,
                      backgroundColor: BRAND, color: '#fff', border: 'none',
                      borderRadius: 6, cursor: 'pointer',
                    }}
                  >
                    Browse Computer
                  </button>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={handleSubmit}
                disabled={executeMutation.isPending}
                style={{
                  padding: '10px 36px', fontSize: 14, fontWeight: 600,
                  backgroundColor: BRAND, color: '#fff', border: 'none',
                  borderRadius: 8, cursor: 'pointer',
                  opacity: executeMutation.isPending ? 0.6 : 1,
                }}
              >
                {executeMutation.isPending ? 'Sending...' : 'Send Link'}
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── Filters Section ── */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e0e6ed',
        padding: '16px 24px', marginBottom: 0,
        display: 'flex', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap',
      }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>Select Status</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={selectStyle}>
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>Duration</label>
          <select value={filterDuration} onChange={e => {
            setFilterDuration(e.target.value);
            const now = new Date();
            if (e.target.value === '7d') { setFilterFrom(new Date(now.getTime() - 7*86400000).toISOString().split('T')[0]); setFilterTo(now.toISOString().split('T')[0]); }
            else if (e.target.value === '30d') { setFilterFrom(new Date(now.getTime() - 30*86400000).toISOString().split('T')[0]); setFilterTo(now.toISOString().split('T')[0]); }
            else if (e.target.value === '90d') { setFilterFrom(new Date(now.getTime() - 90*86400000).toISOString().split('T')[0]); setFilterTo(now.toISOString().split('T')[0]); }
          }} style={selectStyle}>
            <option value="custom">Custom</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>From Date</label>
          <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} style={selectStyle} />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 4 }}>To Date</label>
          <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)} style={selectStyle} />
        </div>
      </div>

      {/* ── Results Table ── */}
      <div style={{
        backgroundColor: '#fff', borderRadius: '0 0 10px 10px', border: '1px solid #e0e6ed',
        borderTop: 'none', overflow: 'hidden',
      }}>
        {logsLoading ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 40, justifyContent: 'center', color: '#9ca3af' }}>
            <Loader2 size={16} className="animate-spin" /> Loading...
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fb', borderBottom: '2px solid #e0e6ed' }}>
                <th style={thStyle}>Sr No</th>
                <th style={thStyle}>Request Id</th>
                {/* Dynamic columns from input fields */}
                {inputFields.slice(0, 2).map(f => (
                  <th key={f.key} style={thStyle}>
                    <div>{f.label}</div>
                    <input
                      type="text"
                      placeholder=""
                      value={f.key === inputFields[0]?.key ? nameSearch : mobileSearch}
                      onChange={e => f.key === inputFields[0]?.key ? setNameSearch(e.target.value) : setMobileSearch(e.target.value)}
                      style={{
                        marginTop: 4, padding: '4px 8px', fontSize: 12,
                        border: '1px solid #d1d5db', borderRadius: 4, width: '80%',
                        outline: 'none',
                      }}
                    />
                  </th>
                ))}
                <th style={thStyle}>Date & Time</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>View</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5 + Math.min(inputFields.length, 2)} style={{ textAlign: 'center', padding: 32, color: '#9ca3af' }}>
                    No test executions found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, idx) => {
                  const rd = log.request_data as Record<string, unknown>;
                  const statusColor = log.status === 'completed' ? '#15803d'
                    : log.status === 'pending' ? '#d97706' : '#dc2626';
                  return (
                    <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={tdStyle}>{idx + 1}</td>
                      <td style={tdStyle}>{log.request_id}</td>
                      {inputFields.slice(0, 2).map(f => (
                        <td key={f.key} style={tdStyle}>{String(rd[f.key] || '—')}</td>
                      ))}
                      <td style={tdStyle}>
                        {new Date(log.executed_at).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        {' '}
                        {new Date(log.executed_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                      </td>
                      <td style={tdStyle}>
                        <span style={{ color: statusColor, fontWeight: 600, fontSize: 12 }}>
                          {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <button
                          onClick={() => setViewLog(log)}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: BRAND, padding: 4,
                          }}
                          title="View details"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Detail Popup Modal ── */}
      {viewLog && (
        <div
          style={{
            position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
          }}
          onClick={() => setViewLog(null)}
        >
          <div
            style={{
              backgroundColor: '#fff', borderRadius: 10, width: '90%', maxWidth: 560,
              maxHeight: '80vh', overflow: 'auto',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Popup header */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '16px 24px', borderBottom: '1px solid #e8ecf1',
            }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#1a2332' }}>Details</span>
              <button
                onClick={() => setViewLog(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Popup body — key/value table */}
            <div style={{ padding: 0 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <tbody>
                  {buildDetailRows(viewLog.response_data as Record<string, unknown>, responseFields)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}

/* ── Table cell styles ── */
const thStyle: React.CSSProperties = {
  padding: '12px 16px', textAlign: 'left', fontSize: 12,
  fontWeight: 700, color: '#374151', whiteSpace: 'nowrap',
};

const tdStyle: React.CSSProperties = {
  padding: '10px 16px', color: '#1a2332', whiteSpace: 'nowrap',
};
