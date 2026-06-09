import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, ChevronDown, Plus, Shield, ExternalLink, Webhook, Copy, Check } from 'lucide-react';
import { credentialApi } from '@/lib/api';
import type { Credential } from '@/lib/types';

interface WebhookConfigPanelProps {
  nodeLabel: string;
  data: Record<string, unknown>;
  onUpdate: (data: Record<string, unknown>) => void;
  onClose: () => void;
}

const AUTH_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'basic_auth', label: 'Basic Auth' },
  { value: 'header_auth', label: 'Header Auth' },
  { value: 'jwt_auth', label: 'JWT Auth', highlight: true },
  { value: 'api_key', label: 'API Key' },
  { value: 'bearer_token', label: 'Bearer Token' },
];

const DOMAIN_OPTIONS = [
  { value: 'all', label: 'All', desc: 'Allow all requests when used in the HTTP Request node' },
  { value: 'specific', label: 'Specific Domains', desc: 'Restrict requests to specific domains' },
  { value: 'none', label: 'None', desc: 'Block all requests when used in the HTTP Request node' },
];

const JWT_ALGORITHMS = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512'];

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '10px 14px', fontSize: 13,
  border: '1px solid #e8ecf1', borderRadius: 6,
  backgroundColor: '#f8f9fb', color: '#1a2332', outline: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 13, fontWeight: 500,
  color: '#6b7280', marginBottom: 6,
};

/* ─── Tooltip hints for webhook fields ─── */
const WEBHOOK_HINTS: Record<string, string> = {
  'HTTP Method': 'HTTP verb this webhook listens for (POST is most common for webhooks)',
  'Path': 'URL path where the webhook will receive requests, e.g. /api/v1/webhook',
  'Authentication': 'How incoming requests are verified — pick the method your caller uses',
  'Respond': 'Controls when and how the webhook sends a response back to the caller',
  'Node Name': 'Display name shown on the canvas node',
  'Environment': 'Whether this webhook runs in sandbox (testing) or production mode',
  'Timeout (ms)': 'Max time to wait before the webhook times out (in milliseconds)',
  'Content Type': 'Expected format of incoming request bodies',
};

/* ─── FieldLabel with hover tooltip ─── */
function WebhookFieldLabel({ text, hint }: { text: string; hint?: string }) {
  const [showHint, setShowHint] = useState(false);
  const resolvedHint = hint || WEBHOOK_HINTS[text];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6, position: 'relative' }}>
      <span style={{ fontSize: 13, fontWeight: 500, color: '#6b7280' }}>{text}</span>
      {resolvedHint && (
        <span
          onMouseEnter={() => setShowHint(true)}
          onMouseLeave={() => setShowHint(false)}
          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: '50%', fontSize: 9, fontWeight: 700, color: '#9ca3af', border: '1px solid #d1d5db', cursor: 'help', opacity: 0, transition: 'opacity 0.15s', lineHeight: 1 }}
          className="field-hint-icon"
        >
          ?
        </span>
      )}
      {showHint && resolvedHint && (
        <div style={{
          position: 'absolute', left: 0, top: '100%', marginTop: 4, zIndex: 50,
          padding: '6px 10px', borderRadius: 6, fontSize: 11, lineHeight: 1.4,
          color: '#374151', backgroundColor: '#ffffff',
          border: '1px solid #e8ecf1', boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          maxWidth: 260, whiteSpace: 'normal', pointerEvents: 'none',
        }}>
          {resolvedHint}
        </div>
      )}
    </div>
  );
}

// ── Credential Modal (nested inside webhook popup) ──
function CredentialModal({
  authType, onSave, onClose,
}: {
  authType: string;
  onSave: (cred: Credential) => void;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({
    name: 'Unnamed credential',
    username: '', password: '',
    header_name: '', header_value: '',
    jwt_secret: '', jwt_algorithm: 'HS256',
    api_key_name: 'x-api-key', api_key_value: '', api_key_location: 'header',
    bearer_token: '',
    allowed_domains: 'all', domain_list: '',
  });
  const [activeTab, setActiveTab] = useState<'connection' | 'sharing' | 'details'>('connection');
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) =>
      credentialApi.create({ ...data, auth_type: authType } as unknown as Partial<Credential>),
    onSuccess: (cred) => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
      onSave(cred);
    },
  });

  const authLabel = AUTH_OPTIONS.find(a => a.value === authType)?.label || authType;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.25)',
    }}>
      <div style={{
        width: 580, maxHeight: '75vh', backgroundColor: '#ffffff',
        borderRadius: 12, border: '1px solid #e8ecf1',
        boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 18px', borderBottom: '1px solid #e8ecf1',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={18} color="#a78bfa" />
            <div>
              <input value={form.name} onChange={e => set('name', e.target.value)}
                style={{ fontSize: 14, fontWeight: 600, color: '#1a2332', backgroundColor: 'transparent', border: 'none', outline: 'none', width: 220 }} />
              <div style={{ fontSize: 11, color: '#9ca3af' }}>{authLabel}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={() => mutation.mutate(form)}
              style={{ padding: '6px 16px', fontSize: 12, fontWeight: 600, backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Save
            </button>
            <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', padding: '0 18px', borderBottom: '1px solid #e8ecf1' }}>
          {(['connection', 'sharing', 'details'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 16px', fontSize: 12, fontWeight: 500,
                color: activeTab === tab ? '#1a2332' : '#9ca3af',
                backgroundColor: 'transparent', border: 'none',
                borderBottom: activeTab === tab ? '2px solid #a78bfa' : '2px solid transparent',
                cursor: 'pointer', textTransform: 'capitalize',
              }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activeTab === 'connection' && (
            <>
              {/* Info banner */}
              <div style={{
                padding: '10px 14px', borderRadius: 6,
                backgroundColor: 'rgba(217,119,6,0.15)', border: '1px solid rgba(217,119,6,0.3)',
                fontSize: 12, color: '#92400e',
              }}>
                Need help filling out these fields? <span style={{ color: '#3b5998', cursor: 'pointer', fontWeight: 600 }}>Open docs</span>
              </div>

              {authType === 'basic_auth' && (
                <>
                  <div><label style={labelStyle}>User</label><input style={inputStyle} value={form.username} onChange={e => set('username', e.target.value)} /></div>
                  <div><label style={labelStyle}>Password</label><input style={inputStyle} type="password" value={form.password} onChange={e => set('password', e.target.value)} /></div>
                </>
              )}
              {authType === 'header_auth' && (
                <>
                  <div><label style={labelStyle}>Header Name</label><input style={inputStyle} value={form.header_name} onChange={e => set('header_name', e.target.value)} placeholder="Authorization" /></div>
                  <div><label style={labelStyle}>Header Value</label><input style={inputStyle} value={form.header_value} onChange={e => set('header_value', e.target.value)} /></div>
                </>
              )}
              {authType === 'jwt_auth' && (
                <>
                  <div><label style={labelStyle}>JWT Secret</label><input style={inputStyle} type="password" value={form.jwt_secret} onChange={e => set('jwt_secret', e.target.value)} /></div>
                  <div><label style={labelStyle}>Algorithm</label>
                    <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.jwt_algorithm} onChange={e => set('jwt_algorithm', e.target.value)}>
                      {JWT_ALGORITHMS.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </>
              )}
              {authType === 'api_key' && (
                <>
                  <div><label style={labelStyle}>Key Name</label><input style={inputStyle} value={form.api_key_name} onChange={e => set('api_key_name', e.target.value)} /></div>
                  <div><label style={labelStyle}>Key Value</label><input style={inputStyle} type="password" value={form.api_key_value} onChange={e => set('api_key_value', e.target.value)} /></div>
                  <div><label style={labelStyle}>Location</label>
                    <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.api_key_location} onChange={e => set('api_key_location', e.target.value)}>
                      <option value="header">Header</option><option value="query">Query Parameter</option>
                    </select>
                  </div>
                </>
              )}
              {authType === 'bearer_token' && (
                <div><label style={labelStyle}>Token</label><input style={inputStyle} type="password" value={form.bearer_token} onChange={e => set('bearer_token', e.target.value)} /></div>
              )}

              <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 14 }}>
                <label style={labelStyle}>Allowed HTTP Request Domains</label>
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.allowed_domains} onChange={e => set('allowed_domains', e.target.value)}>
                  {DOMAIN_OPTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{DOMAIN_OPTIONS.find(d => d.value === form.allowed_domains)?.desc}</div>
              </div>
              {form.allowed_domains === 'specific' && (
                <div><label style={labelStyle}>Allowed Domains</label><input style={inputStyle} value={form.domain_list} onChange={e => set('domain_list', e.target.value)} placeholder="example.com, *.subdomain.com" /></div>
              )}
            </>
          )}
          {activeTab === 'sharing' && (
            <div style={{ fontSize: 13, color: '#9ca3af', padding: 20, textAlign: 'center' }}>Credential sharing is not available in this prototype.</div>
          )}
          {activeTab === 'details' && (
            <div><label style={labelStyle}>Credential Name</label><input style={inputStyle} value={form.name} onChange={e => set('name', e.target.value)} /></div>
          )}
        </div>
      </div>
    </div>
  );
}


// ── Main Webhook Config Popup (n8n style) ──
export default function WebhookConfigPanel({ nodeLabel, data, onUpdate, onClose }: WebhookConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<'parameters' | 'settings'>('parameters');
  const [urlMode, setUrlMode] = useState<'test' | 'production'>('test');
  const [authDropdownOpen, setAuthDropdownOpen] = useState(false);
  const [credDropdownOpen, setCredDropdownOpen] = useState(false);
  const [showCredModal, setShowCredModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedAuth = (data.authType as string) || 'none';
  const selectedCredId = (data.credentialId as string) || '';

  const { data: credentials = [] } = useQuery({
    queryKey: ['credentials'],
    queryFn: credentialApi.list,
  });

  const matchingCreds = credentials.filter((c: Credential) => c.auth_type === selectedAuth);
  const selectedCred = credentials.find((c: Credential) => c.id === selectedCredId);

  const webhookUrl = (data.url as string) || '/api/v1/webhook';
  const fullUrl = urlMode === 'test'
    ? `http://localhost:5173/webhook-test/${webhookUrl}`
    : `http://localhost:5173/webhook/${webhookUrl}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.2)',
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: 720, maxHeight: '85vh',
        backgroundColor: '#ffffff', borderRadius: 12,
        border: '1px solid #e8ecf1',
        boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>

        {/* ── Top bar ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 18px', borderBottom: '1px solid #e8ecf1',
          backgroundColor: '#f1f5f9',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: 8,
              backgroundColor: '#7c3aed', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Webhook size={14} color="#fff" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>
              {nodeLabel}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Parameters / Settings tabs */}
            <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 6, overflow: 'hidden' }}>
              {(['parameters', 'settings'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{
                    padding: '6px 16px', fontSize: 12, fontWeight: 500,
                    color: activeTab === tab ? '#1a2332' : '#9ca3af',
                    backgroundColor: activeTab === tab ? '#e8ecf1' : 'transparent',
                    border: 'none', cursor: 'pointer', textTransform: 'capitalize',
                  }}>
                  {tab}
                </button>
              ))}
            </div>
            {/* Listen button */}
            <button style={{
              padding: '6px 14px', fontSize: 11, fontWeight: 600,
              backgroundColor: '#ef4444', color: '#fff',
              border: 'none', borderRadius: 6, cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#fff' }} />
              Listen for test event
            </button>
            {/* Docs link */}
            <button style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
              Docs <ExternalLink size={12} />
            </button>
            <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

          {activeTab === 'parameters' && (
            <>
              {/* Webhook URLs section */}
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#ef4444', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#ef4444' }} />
                  Webhook URLs
                </div>

                {/* Test / Production toggle */}
                <div style={{ display: 'flex', gap: 0, marginBottom: 10, backgroundColor: '#f8f9fb', borderRadius: 6, overflow: 'hidden', width: 'fit-content' }}>
                  {(['test', 'production'] as const).map(mode => (
                    <button key={mode} onClick={() => setUrlMode(mode)}
                      style={{
                        padding: '7px 16px', fontSize: 12, fontWeight: 500,
                        color: urlMode === mode ? '#1a2332' : '#9ca3af',
                        backgroundColor: urlMode === mode ? '#e8ecf1' : 'transparent',
                        border: 'none', cursor: 'pointer', textTransform: 'capitalize',
                      }}>
                      {mode === 'test' ? 'Test URL' : 'Production URL'}
                    </button>
                  ))}
                </div>

                {/* URL display */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '10px 14px', backgroundColor: '#f8f9fb',
                  borderRadius: 6, border: '1px solid #e8ecf1',
                }}>
                  <span style={{
                    padding: '3px 8px', fontSize: 10, fontWeight: 700,
                    backgroundColor: '#7c3aed', color: '#fff', borderRadius: 4,
                  }}>
                    {(data.method as string) || 'POST'}
                  </span>
                  <span style={{ fontSize: 12, color: '#6b7280', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fullUrl}
                  </span>
                  <button onClick={handleCopy}
                    style={{ padding: '4px 8px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}>
                    {copied ? <Check size={14} color="#22c55e" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              {/* HTTP Method */}
              <div>
                <WebhookFieldLabel text="HTTP Method" />
                <select style={{ ...inputStyle, cursor: 'pointer' }}
                  value={(data.method as string) || 'POST'}
                  onChange={e => onUpdate({ method: e.target.value })}>
                  {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>

              {/* Path */}
              <div>
                <WebhookFieldLabel text="Path" />
                <input style={inputStyle}
                  value={(data.url as string) || ''}
                  onChange={e => onUpdate({ url: e.target.value })}
                  placeholder="/api/v1/webhook" />
              </div>

              {/* Authentication — n8n style dropdown */}
              <div>
                <WebhookFieldLabel text="Authentication" />
                <div style={{ position: 'relative' }}>
                  <button onClick={() => { setAuthDropdownOpen(!authDropdownOpen); setCredDropdownOpen(false); }}
                    style={{
                      ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      cursor: 'pointer', borderColor: authDropdownOpen ? '#7c3aed' : '#e8ecf1',
                    }}>
                    <span>{AUTH_OPTIONS.find(a => a.value === selectedAuth)?.label || 'None'}</span>
                    <ChevronDown size={14} color="#9ca3af" style={{ transform: authDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.15s' }} />
                  </button>
                  {authDropdownOpen && (
                    <div style={{
                      position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 30,
                      backgroundColor: '#f8f9fb', border: '1px solid #e8ecf1', borderRadius: 6,
                      boxShadow: '0 8px 24px rgba(0,0,0,0.2)', overflow: 'hidden',
                    }}>
                      <div style={{ fontSize: 10, color: '#9ca3af', padding: '8px 14px', borderBottom: '1px solid #ffffff' }}>
                        Parameter: "authentication"
                      </div>
                      {AUTH_OPTIONS.map(opt => (
                        <button key={opt.value}
                          onClick={() => { onUpdate({ authType: opt.value, credentialId: '' }); setAuthDropdownOpen(false); }}
                          style={{
                            width: '100%', padding: '10px 14px', fontSize: 13, fontWeight: 600,
                            textAlign: 'left', border: 'none', cursor: 'pointer',
                            color: opt.highlight ? '#ef4444' : '#1a2332',
                            backgroundColor: selectedAuth === opt.value ? '#e8ecf1' : 'transparent',
                            borderBottom: '1px solid #f1f5f9',
                          }}
                          onMouseEnter={e => { if (selectedAuth !== opt.value) e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                          onMouseLeave={e => { if (selectedAuth !== opt.value) e.currentTarget.style.backgroundColor = 'transparent'; }}>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Credential selector */}
              {selectedAuth !== 'none' && (
                <div>
                  <WebhookFieldLabel text={`Credential for ${AUTH_OPTIONS.find(a => a.value === selectedAuth)?.label}`} hint="Select or create a credential to verify incoming requests" />
                  <div style={{ position: 'relative', display: 'flex', gap: 8 }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <button onClick={() => { setCredDropdownOpen(!credDropdownOpen); setAuthDropdownOpen(false); }}
                        style={{
                          ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          cursor: 'pointer', borderColor: credDropdownOpen ? '#7c3aed' : '#e8ecf1',
                          color: selectedCred ? '#1a2332' : '#9ca3af',
                        }}>
                        <span>{selectedCred?.name || 'Select Credential'}</span>
                        <ChevronDown size={14} color="#9ca3af" />
                      </button>
                      {credDropdownOpen && (
                        <div style={{
                          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 30,
                          backgroundColor: '#f8f9fb', border: '1px solid #e8ecf1', borderRadius: 6,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.2)', overflow: 'hidden',
                        }}>
                          <button onClick={() => { setCredDropdownOpen(false); setShowCredModal(true); }}
                            style={{
                              width: '100%', padding: '10px 14px', fontSize: 13, fontWeight: 600,
                              textAlign: 'left', color: '#1a2332', backgroundColor: 'transparent',
                              border: 'none', cursor: 'pointer', borderBottom: '1px solid #f1f5f9',
                              display: 'flex', alignItems: 'center', gap: 6,
                            }}
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                            <Plus size={14} /> Create new credential
                          </button>
                          {matchingCreds.map((c: Credential) => (
                            <button key={c.id}
                              onClick={() => { onUpdate({ credentialId: c.id }); setCredDropdownOpen(false); }}
                              style={{
                                width: '100%', padding: '10px 14px', fontSize: 13, fontWeight: 500,
                                textAlign: 'left', color: '#374151', border: 'none', cursor: 'pointer',
                                backgroundColor: selectedCredId === c.id ? '#e8ecf1' : 'transparent',
                                borderBottom: '1px solid #f1f5f9',
                              }}
                              onMouseEnter={e => { if (selectedCredId !== c.id) e.currentTarget.style.backgroundColor = '#f1f5f9'; }}
                              onMouseLeave={e => { if (selectedCredId !== c.id) e.currentTarget.style.backgroundColor = 'transparent'; }}>
                              {c.name}
                            </button>
                          ))}
                          {matchingCreds.length === 0 && (
                            <div style={{ padding: '10px 14px', fontSize: 12, color: '#9ca3af' }}>No credentials yet</div>
                          )}
                        </div>
                      )}
                    </div>
                    {/* Warning triangle if no credential selected */}
                    {!selectedCred && (
                      <div style={{ display: 'flex', alignItems: 'center', color: '#ef4444', fontSize: 18 }} title="No credential selected">⚠</div>
                    )}
                  </div>
                </div>
              )}

              {/* Respond */}
              <div>
                <WebhookFieldLabel text="Respond" />
                <select style={{ ...inputStyle, cursor: 'pointer' }}
                  value={(data.respondMode as string) || 'respond_node'}
                  onChange={e => onUpdate({ respondMode: e.target.value })}>
                  <option value="respond_node">Using &quot;Respond to Webhook&quot; Node</option>
                  <option value="immediately">Immediately</option>
                  <option value="last_node">When Last Node Finishes</option>
                </select>
                <div style={{
                  marginTop: 8, padding: '10px 14px', borderRadius: 6,
                  backgroundColor: 'rgba(217,119,6,0.12)', border: '1px solid rgba(217,119,6,0.25)',
                  fontSize: 12, color: '#92400e', lineHeight: 1.5,
                }}>
                  Insert a &quot;Respond to Webhook&quot; node to control when and how you respond.{' '}
                  <span style={{ color: '#3b5998', cursor: 'pointer', fontWeight: 600 }}>More details</span>
                </div>
              </div>

              {/* Options */}
              <div>
                <label style={{ ...labelStyle, color: '#9ca3af' }}>Options</label>
                <div style={{ fontSize: 13, color: '#9ca3af' }}>No properties</div>
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <WebhookFieldLabel text="Node Name" />
                <input style={inputStyle} value={data.label as string} onChange={e => onUpdate({ label: e.target.value })} />
              </div>
              <div>
                <WebhookFieldLabel text="Environment" />
                <select style={{ ...inputStyle, cursor: 'pointer' }}
                  value={(data.environment as string) || 'sandbox'}
                  onChange={e => onUpdate({ environment: e.target.value })}>
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div>
                <WebhookFieldLabel text="Timeout (ms)" />
                <input style={inputStyle} type="number"
                  value={(data.timeout as number) || 30000}
                  onChange={e => onUpdate({ timeout: Number(e.target.value) })} />
              </div>
              <div>
                <WebhookFieldLabel text="Content Type" />
                <select style={{ ...inputStyle, cursor: 'pointer' }}
                  value={(data.contentType as string) || 'application/json'}
                  onChange={e => onUpdate({ contentType: e.target.value })}>
                  <option value="application/json">application/json</option>
                  <option value="application/xml">application/xml</option>
                  <option value="multipart/form-data">multipart/form-data</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Credential modal */}
      {showCredModal && (
        <CredentialModal
          authType={selectedAuth}
          onSave={(cred) => { onUpdate({ credentialId: cred.id }); setShowCredModal(false); }}
          onClose={() => setShowCredModal(false)}
        />
      )}
    </div>
  );
}
