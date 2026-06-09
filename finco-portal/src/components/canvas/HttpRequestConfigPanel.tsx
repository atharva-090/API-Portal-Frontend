import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  X, ChevronDown, ChevronRight, Plus, Send, ExternalLink,
  Trash2, Shield, Terminal, Play, FileText,
} from 'lucide-react';
import { credentialApi } from '@/lib/api';
import type { Credential } from '@/lib/types';
import type { Node } from '@xyflow/react';
import JsonTreeTokens from './JsonTreeTokens';

/* ─── props ─── */
interface AncestorOutput {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  data: Record<string, unknown>;
}

interface HttpRequestConfigPanelProps {
  node: Node;
  inputData: Record<string, unknown> | null;
  outputData: Record<string, unknown> | null;
  ancestorOutputs: AncestorOutput[];
  onUpdate: (data: Record<string, unknown>) => void;
  onExecute: () => void;
  onClose: () => void;
}

/* ─── constants ─── */
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'] as const;

const AUTH_OPTIONS = [
  { value: 'none', label: 'None' },
  { value: 'basic_auth', label: 'Basic Auth' },
  { value: 'custom_auth', label: 'Custom Auth' },
  { value: 'digest_auth', label: 'Digest Auth' },
  { value: 'header_auth', label: 'Header Auth' },
  { value: 'bearer_auth', label: 'Bearer Auth' },
  { value: 'oauth1', label: 'OAuth1 API' },
  { value: 'oauth2', label: 'OAuth2 API' },
  { value: 'query_auth', label: 'Query Auth' },
  { value: 'api_key', label: 'API Key' },
  { value: 'jwt_auth', label: 'JWT Auth' },
];

const METHOD_COLORS: Record<string, string> = {
  GET: '#22c55e', POST: '#3b82f6', PUT: '#f59e0b', PATCH: '#a78bfa',
  DELETE: '#ef4444', HEAD: '#9ca3af', OPTIONS: '#9ca3af',
};

const OAUTH1_SIG_METHODS = ['HMAC-SHA1', 'HMAC-SHA256', 'HMAC-SHA512'];
const OAUTH2_GRANT_TYPES = [
  { value: 'authorization_code', label: 'Authorization Code' },
  { value: 'client_credentials', label: 'Client Credentials' },
  { value: 'pkce', label: 'PKCE' },
];
const JWT_ALGORITHMS = ['HS256', 'HS384', 'HS512', 'RS256', 'RS384', 'RS512'];

/* ─── shared styles ─── */
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '9px 12px', fontSize: 13,
  border: '1px solid #e8ecf1', borderRadius: 6,
  backgroundColor: '#f8f9fb', color: '#1a2332', outline: 'none',
};
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 500,
  color: '#6b7280', marginBottom: 5,
};

/* ─── Tooltip hints for fields ─── */
const FIELD_HINTS: Record<string, string> = {
  'Method': 'HTTP verb used for the request (GET to read, POST to create, etc.)',
  'URL': 'Full endpoint URL including protocol, e.g. https://api.example.com/v1/users',
  'Authentication': 'How the API verifies your identity — pick the method the API requires',
  'Send Query Parameters': 'Key-value pairs appended to the URL after "?" (e.g. ?page=1&limit=10)',
  'Send Headers': 'Metadata sent with the request, like Content-Type or Authorization',
  'Send Body': 'Data payload sent with POST/PUT/PATCH requests',
  'Body Content Type': 'Format of the request body — JSON is most common for REST APIs',
  'Ignore SSL Issues': 'Skip SSL certificate validation — useful for self-signed certs in dev',
  'Follow Redirects': 'Automatically follow HTTP 3xx redirect responses',
  'Max Redirects': 'Maximum number of redirects to follow before stopping',
  'Response Format': 'How to parse the response — Autodetect works for most APIs',
  'Never Error': 'Treat all HTTP status codes as success, even 4xx and 5xx',
  'Timeout (ms)': 'Max time to wait for a response before aborting (in milliseconds)',
  'Simulated Response': 'Mock response data returned during flow simulation',
  'Response Body (JSON)': 'The JSON payload this node returns during simulation',
  'Status Code': 'HTTP status code for the simulated response (200 = OK, 404 = Not Found)',
  'Delay (ms)': 'Artificial latency in milliseconds to simulate real API response time',
  'Node Name': 'Display name shown on the canvas node',
  'Notes': 'Internal notes about this node — not sent with the request',
  'Retry on Fail': 'Automatically retry the request if it fails',
  'Max Retries': 'Number of times to retry before giving up',
  'Content Type': 'MIME type of the raw body content, e.g. text/plain or text/xml',
};

/* ─── FieldLabel with hover tooltip ─── */
function FieldLabel({ text, hint }: { text: string; hint?: string }) {
  const [showHint, setShowHint] = useState(false);
  const resolvedHint = hint || FIELD_HINTS[text];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 5, position: 'relative' }}>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#6b7280' }}>{text}</span>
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
const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
  padding: '10px 0', cursor: 'pointer', userSelect: 'none',
};
const toggleTrack = (on: boolean): React.CSSProperties => ({
  width: 36, height: 20, borderRadius: 10, cursor: 'pointer',
  backgroundColor: on ? '#7c3aed' : '#d1d5db',
  position: 'relative', transition: '0.2s', flexShrink: 0,
});
const toggleThumb = (on: boolean): React.CSSProperties => ({
  width: 16, height: 16, borderRadius: '50%', backgroundColor: '#fff',
  position: 'absolute', top: 2, left: on ? 18 : 2, transition: '0.2s',
});

/* ─── Key/Value Repeater ─── */
function KVRepeater({ items, onChange, namePlaceholder = 'Name', valuePlaceholder = 'Value' }: {
  items: Array<{ name: string; value: string }>;
  onChange: (items: Array<{ name: string; value: string }>) => void;
  namePlaceholder?: string;
  valuePlaceholder?: string;
}) {
  const update = (idx: number, field: 'name' | 'value', val: string) => {
    const next = [...items];
    next[idx] = { ...next[idx], [field]: val };
    onChange(next);
  };
  const remove = (idx: number) => onChange(items.filter((_, i) => i !== idx));
  const add = () => onChange([...items, { name: '', value: '' }]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input style={{ ...inputStyle, flex: 1 }} placeholder={namePlaceholder}
            value={item.name} onChange={e => update(i, 'name', e.target.value)} />
          <input style={{ ...inputStyle, flex: 1 }} placeholder={valuePlaceholder}
            value={item.value} onChange={e => update(i, 'value', e.target.value)} />
          <button onClick={() => remove(i)}
            style={{ padding: 4, background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', flexShrink: 0 }}>
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button onClick={add}
        style={{
          display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px',
          fontSize: 12, color: '#6b7280', backgroundColor: 'transparent',
          border: '1px dashed #e8ecf1', borderRadius: 6, cursor: 'pointer', width: 'fit-content',
        }}>
        <Plus size={12} /> Add Parameter
      </button>
    </div>
  );
}

/* ─── Toggle component ─── */
function Toggle({ value, onChange, label, hint }: { value: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  const resolvedHint = hint || FIELD_HINTS[label];
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
        {resolvedHint && (
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <span
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 14, height: 14, borderRadius: '50%', fontSize: 9, fontWeight: 700, color: '#9ca3af', border: '1px solid #d1d5db', cursor: 'help', opacity: 0, transition: 'opacity 0.15s', lineHeight: 1 }}
              className="field-hint-icon"
              title={resolvedHint}
            >
              ?
            </span>
          </span>
        )}
      </div>
      <div style={toggleTrack(value)} onClick={() => onChange(!value)}>
        <div style={toggleThumb(value)} />
      </div>
    </div>
  );
}


/* ─── Credential Modal ─── */
function CredentialModal({ authType, onSave, onClose }: {
  authType: string; onSave: (cred: Credential) => void; onClose: () => void;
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
    custom_auth_json: '{\n  "headers": {},\n  "qs": {},\n  "body": {}\n}',
    oauth1_authorization_url: '', oauth1_access_token_url: '', oauth1_consumer_key: '',
    oauth1_consumer_secret: '', oauth1_request_token_url: '', oauth1_signature_method: 'HMAC-SHA1',
    oauth2_grant_type: 'authorization_code', oauth2_authorization_url: '', oauth2_access_token_url: '',
    oauth2_client_id: '', oauth2_client_secret: '', oauth2_scope: '', oauth2_auth_type: 'header',
    query_auth_name: '', query_auth_value: '',
  });
  const [activeTab, setActiveTab] = useState<'connection' | 'details'>('connection');
  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const mutation = useMutation({
    mutationFn: (data: Record<string, string>) =>
      credentialApi.create({ ...data, auth_type: authType } as unknown as Partial<Credential>),
    onSuccess: (cred) => { queryClient.invalidateQueries({ queryKey: ['credentials'] }); onSave(cred); },
  });

  const authLabel = AUTH_OPTIONS.find(a => a.value === authType)?.label || authType;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ width: 600, maxHeight: '80vh', backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e8ecf1', boxShadow: '0 12px 40px rgba(0,0,0,0.12)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e8ecf1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={18} color="#f97316" />
            <div>
              <input value={form.name} onChange={e => set('name', e.target.value)}
                style={{ fontSize: 14, fontWeight: 600, color: '#1a2332', backgroundColor: 'transparent', border: 'none', outline: 'none', width: 240 }} />
              <div style={{ fontSize: 11, color: '#9ca3af' }}>{authLabel}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button onClick={() => mutation.mutate(form)}
              style={{ padding: '6px 16px', fontSize: 12, fontWeight: 600, backgroundColor: '#f97316', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Save
            </button>
            <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}><X size={16} /></button>
          </div>
        </div>
        {/* Tabs */}
        <div style={{ display: 'flex', padding: '0 18px', borderBottom: '1px solid #e8ecf1' }}>
          {(['connection', 'details'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '10px 16px', fontSize: 12, fontWeight: 500, color: activeTab === tab ? '#1a2332' : '#9ca3af', backgroundColor: 'transparent', border: 'none', borderBottom: activeTab === tab ? '2px solid #f97316' : '2px solid transparent', cursor: 'pointer', textTransform: 'capitalize' }}>
              {tab}
            </button>
          ))}
        </div>
        {/* Body */}
        <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {activeTab === 'connection' && (
            <>
              {authType === 'basic_auth' && (<>
                <div><label style={labelStyle}>User</label><input style={inputStyle} value={form.username} onChange={e => set('username', e.target.value)} /></div>
                <div><label style={labelStyle}>Password</label><input style={inputStyle} type="password" value={form.password} onChange={e => set('password', e.target.value)} /></div>
              </>)}
              {authType === 'digest_auth' && (<>
                <div><label style={labelStyle}>User</label><input style={inputStyle} value={form.username} onChange={e => set('username', e.target.value)} /></div>
                <div><label style={labelStyle}>Password</label><input style={inputStyle} type="password" value={form.password} onChange={e => set('password', e.target.value)} /></div>
              </>)}
              {authType === 'header_auth' && (<>
                <div><label style={labelStyle}>Header Name</label><input style={inputStyle} value={form.header_name} onChange={e => set('header_name', e.target.value)} placeholder="Authorization" /></div>
                <div><label style={labelStyle}>Header Value</label><input style={inputStyle} value={form.header_value} onChange={e => set('header_value', e.target.value)} /></div>
              </>)}
              {authType === 'bearer_auth' && (
                <div><label style={labelStyle}>Token</label><input style={inputStyle} type="password" value={form.bearer_token} onChange={e => set('bearer_token', e.target.value)} /></div>
              )}
              {authType === 'api_key' && (<>
                <div><label style={labelStyle}>Key Name</label><input style={inputStyle} value={form.api_key_name} onChange={e => set('api_key_name', e.target.value)} /></div>
                <div><label style={labelStyle}>Key Value</label><input style={inputStyle} type="password" value={form.api_key_value} onChange={e => set('api_key_value', e.target.value)} /></div>
                <div><label style={labelStyle}>Location</label>
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.api_key_location} onChange={e => set('api_key_location', e.target.value)}>
                    <option value="header">Header</option><option value="query">Query Parameter</option>
                  </select>
                </div>
              </>)}
              {authType === 'jwt_auth' && (<>
                <div><label style={labelStyle}>JWT Secret</label><input style={inputStyle} type="password" value={form.jwt_secret} onChange={e => set('jwt_secret', e.target.value)} /></div>
                <div><label style={labelStyle}>Algorithm</label>
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.jwt_algorithm} onChange={e => set('jwt_algorithm', e.target.value)}>
                    {JWT_ALGORITHMS.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              </>)}
              {authType === 'custom_auth' && (
                <div><label style={labelStyle}>Custom Auth JSON</label>
                  <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                    value={form.custom_auth_json} onChange={e => set('custom_auth_json', e.target.value)} rows={8}
                    placeholder={'{\n  "headers": { "X-AUTH": "key" },\n  "qs": { "token": "abc" }\n}'} />
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>Define headers, body, and/or qs (query string) for authentication.</div>
                </div>
              )}
              {authType === 'query_auth' && (<>
                <div><label style={labelStyle}>Parameter Name</label><input style={inputStyle} value={form.query_auth_name} onChange={e => set('query_auth_name', e.target.value)} placeholder="api_key" /></div>
                <div><label style={labelStyle}>Parameter Value</label><input style={inputStyle} type="password" value={form.query_auth_value} onChange={e => set('query_auth_value', e.target.value)} /></div>
              </>)}
              {authType === 'oauth1' && (<>
                <div><label style={labelStyle}>Authorization URL</label><input style={inputStyle} value={form.oauth1_authorization_url} onChange={e => set('oauth1_authorization_url', e.target.value)} placeholder="https://api.example.com/oauth1/authorize" /></div>
                <div><label style={labelStyle}>Access Token URL</label><input style={inputStyle} value={form.oauth1_access_token_url} onChange={e => set('oauth1_access_token_url', e.target.value)} placeholder="https://api.example.com/oauth1/token" /></div>
                <div><label style={labelStyle}>Consumer Key</label><input style={inputStyle} value={form.oauth1_consumer_key} onChange={e => set('oauth1_consumer_key', e.target.value)} /></div>
                <div><label style={labelStyle}>Consumer Secret</label><input style={inputStyle} type="password" value={form.oauth1_consumer_secret} onChange={e => set('oauth1_consumer_secret', e.target.value)} /></div>
                <div><label style={labelStyle}>Request Token URL</label><input style={inputStyle} value={form.oauth1_request_token_url} onChange={e => set('oauth1_request_token_url', e.target.value)} placeholder="https://api.example.com/oauth1/request" /></div>
                <div><label style={labelStyle}>Signature Method</label>
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.oauth1_signature_method} onChange={e => set('oauth1_signature_method', e.target.value)}>
                    {OAUTH1_SIG_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </>)}
              {authType === 'oauth2' && (<>
                <div><label style={labelStyle}>Grant Type</label>
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.oauth2_grant_type} onChange={e => set('oauth2_grant_type', e.target.value)}>
                    {OAUTH2_GRANT_TYPES.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}
                  </select>
                </div>
                {(form.oauth2_grant_type === 'authorization_code' || form.oauth2_grant_type === 'pkce') && (
                  <div><label style={labelStyle}>Authorization URL</label><input style={inputStyle} value={form.oauth2_authorization_url} onChange={e => set('oauth2_authorization_url', e.target.value)} placeholder="https://api.example.com/oauth2/authorize" /></div>
                )}
                <div><label style={labelStyle}>Access Token URL</label><input style={inputStyle} value={form.oauth2_access_token_url} onChange={e => set('oauth2_access_token_url', e.target.value)} placeholder="https://api.example.com/oauth2/token" /></div>
                <div><label style={labelStyle}>Client ID</label><input style={inputStyle} value={form.oauth2_client_id} onChange={e => set('oauth2_client_id', e.target.value)} /></div>
                <div><label style={labelStyle}>Client Secret</label><input style={inputStyle} type="password" value={form.oauth2_client_secret} onChange={e => set('oauth2_client_secret', e.target.value)} /></div>
                <div><label style={labelStyle}>Scope</label><input style={inputStyle} value={form.oauth2_scope} onChange={e => set('oauth2_scope', e.target.value)} placeholder="read write" /></div>
                <div><label style={labelStyle}>Authentication</label>
                  <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.oauth2_auth_type} onChange={e => set('oauth2_auth_type', e.target.value)}>
                    <option value="header">Header</option><option value="body">Body</option>
                  </select>
                </div>
              </>)}
            </>
          )}
          {activeTab === 'details' && (
            <div><label style={labelStyle}>Credential Name</label><input style={inputStyle} value={form.name} onChange={e => set('name', e.target.value)} /></div>
          )}
        </div>
      </div>
    </div>
  );
}


/* ─── Import cURL Modal ─── */
function ImportCurlModal({ onImport, onClose }: {
  onImport: (parsed: Record<string, unknown>) => void; onClose: () => void;
}) {
  const [curlText, setCurlText] = useState('');

  const parseCurl = () => {
    try {
      const text = curlText.trim();
      const result: Record<string, unknown> = { method: 'GET', url: '', headers: [] as Array<{ name: string; value: string }>, bodyJson: '' };

      // Extract method
      const methodMatch = text.match(/-X\s+(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)/i);
      if (methodMatch) result.method = methodMatch[1].toUpperCase();
      else if (text.includes('--data') || text.includes('-d ')) result.method = 'POST';

      // Extract URL
      const urlMatch = text.match(/curl\s+(?:(?:-[A-Za-z]+\s+\S+\s+)*)?['"]?(https?:\/\/[^\s'"]+)['"]?/i)
        || text.match(/['"]?(https?:\/\/[^\s'"]+)['"]?/);
      if (urlMatch) result.url = urlMatch[1];

      // Extract headers
      const headerRegex = /-H\s+['"]([^'"]+)['"]/gi;
      const headers: Array<{ name: string; value: string }> = [];
      let hMatch;
      while ((hMatch = headerRegex.exec(text)) !== null) {
        const colonIdx = hMatch[1].indexOf(':');
        if (colonIdx > 0) {
          headers.push({ name: hMatch[1].slice(0, colonIdx).trim(), value: hMatch[1].slice(colonIdx + 1).trim() });
        }
      }
      if (headers.length > 0) { result.headers = headers; result.sendHeaders = true; result.headersMode = 'fields'; }

      // Extract body
      const bodyMatch = text.match(/(?:--data-raw|--data|-d)\s+['"](.+?)['"]\s*(?:-|$|\s)/s)
        || text.match(/(?:--data-raw|--data|-d)\s+['"](.+)['"]/s);
      if (bodyMatch) {
        result.bodyJson = bodyMatch[1];
        result.sendBody = true;
        result.bodyContentType = 'json';
        result.bodyMode = 'json';
        if (!methodMatch) result.method = 'POST';
      }

      onImport(result);
    } catch {
      onImport({});
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ width: 600, backgroundColor: '#ffffff', borderRadius: 12, border: '1px solid #e8ecf1', boxShadow: '0 12px 40px rgba(0,0,0,0.12)', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid #e8ecf1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Terminal size={16} color="#f97316" />
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>Import cURL Command</span>
          </div>
          <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
            value={curlText} onChange={e => setCurlText(e.target.value)} rows={8}
            placeholder="curl -X POST 'https://api.example.com/v1/data' \&#10;  -H 'Content-Type: application/json' \&#10;  -d '{&quot;key&quot;: &quot;value&quot;}'" />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={onClose}
              style={{ padding: '8px 18px', fontSize: 12, fontWeight: 600, color: '#6b7280', backgroundColor: 'transparent', border: '1px solid #e8ecf1', borderRadius: 6, cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={parseCurl}
              style={{ padding: '8px 18px', fontSize: 12, fontWeight: 600, color: '#fff', backgroundColor: '#f97316', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Import
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


const NODE_TYPE_COLORS: Record<string, string> = {
  webhook: '#7c3aed', httpRequest: '#f97316', respond: '#22c55e',
};

/* ─── Side Panel (INPUT / OUTPUT) ─── */
function SidePanel({ title, data, emptyText, showMockLink, onSetMock, ancestorOutputs }: {
  title: string; data: Record<string, unknown> | null; emptyText: string;
  showMockLink?: boolean; onSetMock?: () => void;
  ancestorOutputs?: AncestorOutput[];
}) {
  const [viewMode, setViewMode] = useState<'schema' | 'table' | 'json'>('json');
  const hasData = data && Object.keys(data).length > 0;
  const showTokens = title === 'Input' && ancestorOutputs && ancestorOutputs.length > 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Panel header */}
      <div style={{ padding: '10px 14px', borderBottom: '1px solid #e8ecf1', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.8 }}>{title}</span>
        <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 4, overflow: 'hidden' }}>
          {(['schema', 'table', 'json'] as const).map(mode => (
            <button key={mode} onClick={() => setViewMode(mode)}
              style={{ padding: '3px 8px', fontSize: 10, fontWeight: 500, color: viewMode === mode ? '#1a2332' : '#9ca3af', backgroundColor: viewMode === mode ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer', textTransform: 'capitalize' }}>
              {mode}
            </button>
          ))}
        </div>
      </div>
      {/* Panel body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        {/* Recursive JSON tree tokens */}
        {showTokens && (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, paddingLeft: 4 }}>
              Drag into fields ↓
            </div>
            {ancestorOutputs!.map(ancestor => (
              <div key={ancestor.nodeId} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, paddingLeft: 4 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: NODE_TYPE_COLORS[ancestor.nodeType] || '#9ca3af' }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>{ancestor.nodeLabel}</span>
                  <span style={{ fontSize: 10, color: '#9ca3af' }}>
                    {typeof ancestor.data === 'object' && ancestor.data ? `${Object.keys(ancestor.data).length} keys` : ''}
                  </span>
                </div>
                <JsonTreeTokens nodeLabel={ancestor.nodeLabel} data={ancestor.data} />
              </div>
            ))}
            <div style={{ borderBottom: '1px solid #e8ecf1', marginTop: 8 }} />
          </div>
        )}

        {!hasData ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: showTokens ? 'auto' : '100%', gap: 8, paddingTop: showTokens ? 10 : 0 }}>
            <FileText size={24} color="#e8ecf1" />
            <span style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center' }}>{emptyText}</span>
          </div>
        ) : viewMode === 'json' ? (
          <pre style={{ fontSize: 11, color: '#6b7280', fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all', margin: 0, lineHeight: 1.6 }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        ) : viewMode === 'schema' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {Object.entries(data).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: 11, color: '#1a2332', fontFamily: 'monospace' }}>{key}</span>
                <span style={{ fontSize: 10, color: '#9ca3af' }}>{String(typeof val)}</span>
              </div>
            ))}
          </div>
        ) : (
          <table style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '4px 6px', color: '#9ca3af', borderBottom: '1px solid #e8ecf1', fontWeight: 600 }}>Key</th>
                <th style={{ textAlign: 'left', padding: '4px 6px', color: '#9ca3af', borderBottom: '1px solid #e8ecf1', fontWeight: 600 }}>Value</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data).map(([key, val]) => (
                <tr key={key}>
                  <td style={{ padding: '4px 6px', color: '#6b7280', fontFamily: 'monospace', borderBottom: '1px solid #f1f5f9' }}>{key}</td>
                  <td style={{ padding: '4px 6px', color: '#1a2332', fontFamily: 'monospace', borderBottom: '1px solid #f1f5f9', wordBreak: 'break-all' }}>{typeof val === 'object' ? JSON.stringify(val) : String(val ?? '')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {/* Mock link */}
      {showMockLink && (
        <div style={{ padding: '8px 14px', borderTop: '1px solid #e8ecf1' }}>
          <button onClick={onSetMock}
            style={{ fontSize: 11, color: '#7c3aed', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
            set mock data
          </button>
        </div>
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════ */

/* ─── Drop handler for input fields ─── */
function useDroppable(currentValue: string, onUpdate: (val: string) => void) {
  const [dragOver, setDragOver] = useState(false);
  return {
    dragOver,
    dropProps: {
      onDragOver: (e: React.DragEvent) => { e.preventDefault(); setDragOver(true); },
      onDragLeave: () => setDragOver(false),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const expr = e.dataTransfer.getData('text/plain');
        if (expr) {
          const target = e.target as HTMLInputElement | HTMLTextAreaElement;
          const start = target.selectionStart || currentValue.length;
          const newVal = currentValue.slice(0, start) + expr + currentValue.slice(start);
          onUpdate(newVal);
        }
      },
    },
    dropStyle: {
      borderColor: dragOver ? '#f59e0b' : '#e8ecf1',
      backgroundColor: dragOver ? '#fffbeb' : '#f8f9fb',
    } as React.CSSProperties,
  };
}

export default function HttpRequestConfigPanel({
  node, inputData, outputData, ancestorOutputs, onUpdate, onExecute, onClose,
}: HttpRequestConfigPanelProps) {
  const data = node.data as Record<string, unknown>;
  const [activeTab, setActiveTab] = useState<'parameters' | 'settings'>('parameters');
  const [authDropdownOpen, setAuthDropdownOpen] = useState(false);
  const [credDropdownOpen, setCredDropdownOpen] = useState(false);
  const [showCredModal, setShowCredModal] = useState(false);
  const [showCurlModal, setShowCurlModal] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [simSectionOpen, setSimSectionOpen] = useState(true);

  const method = (data.method as string) || 'GET';

  // Droppable URL field
  const urlDrop = useDroppable((data.url as string) || '', val => onUpdate({ url: val }));

  const selectedAuth = (data.authType as string) || 'none';
  const selectedCredId = (data.credentialId as string) || '';

  const { data: credentials = [] } = useQuery({ queryKey: ['credentials'], queryFn: credentialApi.list });
  const matchingCreds = credentials.filter((c: Credential) => c.auth_type === selectedAuth);
  const selectedCred = credentials.find((c: Credential) => c.id === selectedCredId);

  const queryParams = (data.queryParams as Array<{ name: string; value: string }>) || [];
  const headers = (data.headers as Array<{ name: string; value: string }>) || [];
  const bodyFields = (data.bodyFields as Array<{ name: string; value: string }>) || [];

  const handleCurlImport = useCallback((parsed: Record<string, unknown>) => {
    onUpdate(parsed);
    setShowCurlModal(false);
  }, [onUpdate]);

  const showBodyByDefault = ['POST', 'PUT', 'PATCH'].includes(method);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.2)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{
        width: '95vw', maxWidth: 1300, height: '88vh',
        backgroundColor: '#ffffff', borderRadius: 12,
        border: '1px solid #e8ecf1', boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}>

        {/* ── TOP BAR ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '10px 16px', borderBottom: '1px solid #e8ecf1', backgroundColor: '#f1f5f9', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Send size={14} color="#fff" />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>{data.label as string}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 6, overflow: 'hidden' }}>
              {(['parameters', 'settings'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{ padding: '6px 16px', fontSize: 12, fontWeight: 500, color: activeTab === tab ? '#1a2332' : '#9ca3af', backgroundColor: activeTab === tab ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer', textTransform: 'capitalize' }}>
                  {tab}
                </button>
              ))}
            </div>
            <button onClick={onExecute}
              style={{ padding: '6px 14px', fontSize: 11, fontWeight: 600, backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Play size={12} /> Execute step
            </button>
            <button style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
              Docs <ExternalLink size={12} />
            </button>
            <button onClick={onClose} style={{ padding: 4, background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer' }}><X size={16} /></button>
          </div>
        </div>

        {/* ── 3-PANEL BODY ── */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

          {/* LEFT — INPUT */}
          <div style={{ width: 280, borderRight: '1px solid #e8ecf1', flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <SidePanel title="Input" data={inputData} emptyText="No input data" ancestorOutputs={ancestorOutputs} />

          </div>

          {/* CENTER — PARAMETERS / SETTINGS */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 18 }}>

            {activeTab === 'parameters' && (
              <>
                {/* Import cURL */}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button onClick={() => setShowCurlModal(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px', fontSize: 11, fontWeight: 600, color: '#6b7280', backgroundColor: 'transparent', border: '1px solid #e8ecf1', borderRadius: 6, cursor: 'pointer' }}>
                    <Terminal size={12} /> Import cURL
                  </button>
                </div>

                {/* Method */}
                <div>
                  <FieldLabel text="Method" />
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {METHODS.map(m => (
                      <button key={m} onClick={() => onUpdate({ method: m })}
                        style={{
                          padding: '6px 14px', fontSize: 11, fontWeight: 700, borderRadius: 6, cursor: 'pointer',
                          border: method === m ? `2px solid ${METHOD_COLORS[m]}` : '1px solid #e8ecf1',
                          backgroundColor: method === m ? `${METHOD_COLORS[m]}20` : '#f8f9fb',
                          color: method === m ? METHOD_COLORS[m] : '#9ca3af',
                        }}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* URL */}
                <div>
                  <FieldLabel text="URL" />
                  <input style={{ ...inputStyle, ...urlDrop.dropStyle }} value={(data.url as string) || ''} onChange={e => onUpdate({ url: e.target.value })}
                    placeholder="https://api.example.com/v1/resource"
                    {...urlDrop.dropProps} />
                </div>

                {/* Authentication */}
                <div>
                  <FieldLabel text="Authentication" />
                  <div style={{ position: 'relative' }}>
                    <button onClick={() => { setAuthDropdownOpen(!authDropdownOpen); setCredDropdownOpen(false); }}
                      style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderColor: authDropdownOpen ? '#f97316' : '#e8ecf1' }}>
                      <span>{AUTH_OPTIONS.find(a => a.value === selectedAuth)?.label || 'None'}</span>
                      <ChevronDown size={14} color="#9ca3af" style={{ transform: authDropdownOpen ? 'rotate(180deg)' : 'none', transition: '0.15s' }} />
                    </button>
                    {authDropdownOpen && (
                      <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 30, backgroundColor: '#f8f9fb', border: '1px solid #e8ecf1', borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', overflow: 'hidden', maxHeight: 280, overflowY: 'auto' }}>
                        <div style={{ fontSize: 10, color: '#9ca3af', padding: '8px 14px', borderBottom: '1px solid #ffffff' }}>Generic Credential Type</div>
                        {AUTH_OPTIONS.map(opt => (
                          <button key={opt.value}
                            onClick={() => { onUpdate({ authType: opt.value, credentialId: '' }); setAuthDropdownOpen(false); }}
                            style={{ width: '100%', padding: '9px 14px', fontSize: 13, fontWeight: 500, textAlign: 'left', border: 'none', cursor: 'pointer', color: '#1a2332', backgroundColor: selectedAuth === opt.value ? '#e8ecf1' : 'transparent', borderBottom: '1px solid #f1f5f9' }}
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
                    <FieldLabel text={`Credential for ${AUTH_OPTIONS.find(a => a.value === selectedAuth)?.label}`} hint="Select or create a credential to authenticate this request" />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <div style={{ flex: 1, position: 'relative' }}>
                        <button onClick={() => { setCredDropdownOpen(!credDropdownOpen); setAuthDropdownOpen(false); }}
                          style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderColor: credDropdownOpen ? '#f97316' : '#e8ecf1', color: selectedCred ? '#1a2332' : '#9ca3af' }}>
                          <span>{selectedCred?.name || 'Select Credential'}</span>
                          <ChevronDown size={14} color="#9ca3af" />
                        </button>
                        {credDropdownOpen && (
                          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, zIndex: 30, backgroundColor: '#f8f9fb', border: '1px solid #e8ecf1', borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                            <button onClick={() => { setCredDropdownOpen(false); setShowCredModal(true); }}
                              style={{ width: '100%', padding: '10px 14px', fontSize: 13, fontWeight: 600, textAlign: 'left', color: '#1a2332', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 6 }}
                              onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                              <Plus size={14} /> Create new credential
                            </button>
                            {matchingCreds.map((c: Credential) => (
                              <button key={c.id}
                                onClick={() => { onUpdate({ credentialId: c.id }); setCredDropdownOpen(false); }}
                                style={{ width: '100%', padding: '10px 14px', fontSize: 13, fontWeight: 500, textAlign: 'left', color: '#374151', border: 'none', cursor: 'pointer', backgroundColor: selectedCredId === c.id ? '#e8ecf1' : 'transparent', borderBottom: '1px solid #f1f5f9' }}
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
                      {!selectedCred && (
                        <div style={{ display: 'flex', alignItems: 'center', color: '#ef4444', fontSize: 18 }} title="No credential selected">⚠</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Send Query Parameters */}
                <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 16 }}>
                  <Toggle label="Send Query Parameters" value={Boolean(data.sendQueryParams)} onChange={v => onUpdate({ sendQueryParams: v })} />
                  {Boolean(data.sendQueryParams) && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 4, overflow: 'hidden', width: 'fit-content' }}>
                        {(['fields', 'json'] as const).map(mode => (
                          <button key={mode} onClick={() => onUpdate({ queryParamsMode: mode })}
                            style={{ padding: '4px 12px', fontSize: 11, fontWeight: 500, color: (data.queryParamsMode || 'fields') === mode ? '#1a2332' : '#9ca3af', backgroundColor: (data.queryParamsMode || 'fields') === mode ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer' }}>
                            {mode === 'fields' ? 'Using Fields Below' : 'Using JSON'}
                          </button>
                        ))}
                      </div>
                      {(data.queryParamsMode || 'fields') === 'fields' ? (
                        <KVRepeater items={queryParams} onChange={items => onUpdate({ queryParams: items })} />
                      ) : (
                        <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                          value={(data.queryParamsJson as string) || '{}'} onChange={e => onUpdate({ queryParamsJson: e.target.value })} rows={4} />
                      )}
                    </div>
                  )}
                </div>

                {/* Send Headers */}
                <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 16 }}>
                  <Toggle label="Send Headers" value={Boolean(data.sendHeaders)} onChange={v => onUpdate({ sendHeaders: v })} />
                  {Boolean(data.sendHeaders) && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 4, overflow: 'hidden', width: 'fit-content' }}>
                        {(['fields', 'json'] as const).map(mode => (
                          <button key={mode} onClick={() => onUpdate({ headersMode: mode })}
                            style={{ padding: '4px 12px', fontSize: 11, fontWeight: 500, color: (data.headersMode || 'fields') === mode ? '#1a2332' : '#9ca3af', backgroundColor: (data.headersMode || 'fields') === mode ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer' }}>
                            {mode === 'fields' ? 'Using Fields Below' : 'Using JSON'}
                          </button>
                        ))}
                      </div>
                      {(data.headersMode || 'fields') === 'fields' ? (
                        <KVRepeater items={headers} onChange={items => onUpdate({ headers: items })} namePlaceholder="Header Name" valuePlaceholder="Header Value" />
                      ) : (
                        <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                          value={(data.headersJson as string) || '{}'} onChange={e => onUpdate({ headersJson: e.target.value })} rows={4} />
                      )}
                    </div>
                  )}
                </div>

                {/* Send Body */}
                <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 16 }}>
                  <Toggle label="Send Body" value={data.sendBody !== undefined ? Boolean(data.sendBody) : showBodyByDefault} onChange={v => onUpdate({ sendBody: v })} />
                  {(data.sendBody !== undefined ? Boolean(data.sendBody) : showBodyByDefault) && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div>
                        <FieldLabel text="Body Content Type" />
                        <select style={{ ...inputStyle, cursor: 'pointer' }}
                          value={(data.bodyContentType as string) || 'json'}
                          onChange={e => onUpdate({ bodyContentType: e.target.value })}>
                          <option value="json">JSON</option>
                          <option value="form_urlencoded">Form URLencoded</option>
                          <option value="form_data">Form-Data</option>
                          <option value="raw">Raw</option>
                        </select>
                      </div>

                      {((data.bodyContentType as string) || 'json') === 'json' && (
                        <div>
                          <div style={{ display: 'flex', gap: 0, backgroundColor: '#f8f9fb', borderRadius: 4, overflow: 'hidden', width: 'fit-content', marginBottom: 8 }}>
                            {(['fields', 'json'] as const).map(mode => (
                              <button key={mode} onClick={() => onUpdate({ bodyMode: mode })}
                                style={{ padding: '4px 12px', fontSize: 11, fontWeight: 500, color: (data.bodyMode || 'json') === mode ? '#1a2332' : '#9ca3af', backgroundColor: (data.bodyMode || 'json') === mode ? '#e8ecf1' : 'transparent', border: 'none', cursor: 'pointer' }}>
                                {mode === 'fields' ? 'Using Fields Below' : 'Using JSON'}
                              </button>
                            ))}
                          </div>
                          {(data.bodyMode || 'json') === 'fields' ? (
                            <KVRepeater items={bodyFields} onChange={items => onUpdate({ bodyFields: items })} />
                          ) : (
                            <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                              value={(data.bodyJson as string) || '{}'} onChange={e => onUpdate({ bodyJson: e.target.value })} rows={6} />
                          )}
                        </div>
                      )}

                      {((data.bodyContentType as string)) === 'form_urlencoded' && (
                        <KVRepeater items={bodyFields} onChange={items => onUpdate({ bodyFields: items })} />
                      )}

                      {((data.bodyContentType as string)) === 'form_data' && (
                        <KVRepeater items={bodyFields} onChange={items => onUpdate({ bodyFields: items })} />
                      )}

                      {((data.bodyContentType as string)) === 'raw' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div>
                            <FieldLabel text="Content Type" />
                            <input style={inputStyle} value={(data.bodyRawContentType as string) || 'text/plain'}
                              onChange={e => onUpdate({ bodyRawContentType: e.target.value })} />
                          </div>
                          <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                            value={(data.bodyRaw as string) || ''} onChange={e => onUpdate({ bodyRaw: e.target.value })} rows={6}
                            placeholder="Raw body content..." />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Options (collapsible) */}
                <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 12 }}>
                  <div style={sectionHeaderStyle} onClick={() => setOptionsOpen(!optionsOpen)}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#6b7280' }}>Options</span>
                    {optionsOpen ? <ChevronDown size={14} color="#9ca3af" /> : <ChevronRight size={14} color="#9ca3af" />}
                  </div>
                  {optionsOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingTop: 4 }}>
                      <Toggle label="Ignore SSL Issues" value={Boolean(data.ignoreSsl)} onChange={v => onUpdate({ ignoreSsl: v })} />
                      <Toggle label="Follow Redirects" value={data.followRedirects !== false} onChange={v => onUpdate({ followRedirects: v })} />
                      {data.followRedirects !== false && (
                        <div>
                          <FieldLabel text="Max Redirects" />
                          <input style={inputStyle} type="number" value={(data.maxRedirects as number) || 21}
                            onChange={e => onUpdate({ maxRedirects: Number(e.target.value) })} />
                        </div>
                      )}
                      <div>
                        <FieldLabel text="Response Format" />
                        <select style={{ ...inputStyle, cursor: 'pointer' }} value={(data.responseFormat as string) || 'autodetect'}
                          onChange={e => onUpdate({ responseFormat: e.target.value })}>
                          <option value="autodetect">Autodetect</option>
                          <option value="json">JSON</option>
                          <option value="text">Text</option>
                          <option value="file">File</option>
                        </select>
                      </div>
                      <Toggle label="Never Error" value={Boolean(data.neverError)} onChange={v => onUpdate({ neverError: v })} />
                      <div>
                        <FieldLabel text="Timeout (ms)" />
                        <input style={inputStyle} type="number" value={(data.timeout as number) || 30000}
                          onChange={e => onUpdate({ timeout: Number(e.target.value) })} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Simulated Response (FINCO-specific) */}
                <div style={{ borderTop: '1px solid #e8ecf1', paddingTop: 12 }}>
                  <div style={sectionHeaderStyle} onClick={() => setSimSectionOpen(!simSectionOpen)}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#ef4444' }}>Simulated Response</span>
                    {simSectionOpen ? <ChevronDown size={14} color="#9ca3af" /> : <ChevronRight size={14} color="#9ca3af" />}
                  </div>
                  {simSectionOpen && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 4 }}>
                      <div>
                        <FieldLabel text="Response Body (JSON)" />
                        <textarea style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12, resize: 'vertical' }}
                          value={(data.simulatedResponse as string) || '{}'} onChange={e => onUpdate({ simulatedResponse: e.target.value })} rows={6} />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                          <FieldLabel text="Status Code" />
                          <input style={inputStyle} type="number" value={(data.statusCode as number) || 200}
                            onChange={e => onUpdate({ statusCode: Number(e.target.value) })} />
                        </div>
                        <div>
                          <FieldLabel text="Delay (ms)" />
                          <input style={inputStyle} type="number" value={(data.delay as number) || 500}
                            onChange={e => onUpdate({ delay: Number(e.target.value) })} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === 'settings' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <FieldLabel text="Node Name" />
                  <input style={inputStyle} value={(data.label as string) || ''} onChange={e => onUpdate({ label: e.target.value })} />
                </div>
                <div>
                  <FieldLabel text="Notes" />
                  <textarea style={{ ...inputStyle, resize: 'vertical' }}
                    value={(data.notes as string) || ''} onChange={e => onUpdate({ notes: e.target.value })} rows={4}
                    placeholder="Add notes about this node..." />
                </div>
                <Toggle label="Retry on Fail" value={Boolean(data.retryOnFail)} onChange={v => onUpdate({ retryOnFail: v })} />
                {Boolean(data.retryOnFail) && (
                  <div>
                    <FieldLabel text="Max Retries" />
                    <input style={inputStyle} type="number" value={(data.maxRetries as number) || 3}
                      onChange={e => onUpdate({ maxRetries: Number(e.target.value) })} />
                  </div>
                )}
                <div>
                  <FieldLabel text="Timeout (ms)" />
                  <input style={inputStyle} type="number" value={(data.timeout as number) || 30000}
                    onChange={e => onUpdate({ timeout: Number(e.target.value) })} />
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — OUTPUT */}
          <div style={{ width: 300, borderLeft: '1px solid #e8ecf1', flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <SidePanel title="Output" data={outputData} emptyText={'No output data\nExecute step to see results'} showMockLink onSetMock={() => setSimSectionOpen(true)} />
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCredModal && (
        <CredentialModal authType={selectedAuth}
          onSave={(cred) => { onUpdate({ credentialId: cred.id }); setShowCredModal(false); }}
          onClose={() => setShowCredModal(false)} />
      )}
      {showCurlModal && (
        <ImportCurlModal onImport={handleCurlImport} onClose={() => setShowCurlModal(false)} />
      )}
    </div>
  );
}
