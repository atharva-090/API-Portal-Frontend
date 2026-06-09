import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Workflow } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';
import StepperTabs from '@/components/shared/StepperTabs';
import FormInput from '@/components/shared/FormInput';
import FormSelect from '@/components/shared/FormSelect';
import FormCheckbox from '@/components/shared/FormCheckbox';
import { apiApi, vendorApi } from '@/lib/api';
import {
  API_CATEGORIES, API_SUBCATEGORIES, API_STATUSES, ENVIRONMENTS, HTTP_METHODS,
  AUTH_TYPES, API_PRICING_MODELS, THROTTLING_STRATEGIES,
} from '@/lib/constants';
import type { Api } from '@/lib/types';

const STEPS = [
  'Basic Info',
  'Access & Endpoint',
  'Rate Limiting',
  'Pricing & Billing',
  'SLA & Monitoring',
  'Request / Response',
];

const emptyForm: Record<string, unknown> = {
  api_name: '', api_display_name: '', api_category: '', api_subcategory: '', api_version: 'v1.0',
  description: '', status: 'draft', environment: 'sandbox',
  public_endpoint_url: '', http_method: 'POST', auth_type: 'none',
  timeout_ms: '30000', retry_policy: '', idempotency_supported: false,
  rate_limit_enabled: false, requests_per_minute: '', requests_per_hour: '',
  requests_per_day: '', burst_limit: '', concurrency_limit: '', throttling_strategy: '',
  pricing_model: '', cost_per_call: '', currency: 'INR', minimum_billing_unit: '',
  vendor_cost: '', margin_percentage: '', is_billable: true, billing_category: '',
  expected_response_time_ms: '', sla_percentage: '', alert_threshold: '',
  circuit_breaker_enabled: false, health_check_url: '', is_critical: false,
  sample_request: '', sample_response: '',
  error_mapping_enabled: false, response_transformation_required: false,
  api_owner: '', product_owner: '', tags: '', remarks: '',
};

export default function ApiForm() {
  const { vendorId, id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id) && id !== 'new';

  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState<Record<string, unknown>>({ ...emptyForm });

  const { data: vendor } = useQuery({
    queryKey: ['vendor', vendorId],
    queryFn: () => vendorApi.get(vendorId!),
    enabled: Boolean(vendorId),
  });

  const { data: api } = useQuery({
    queryKey: ['api', id],
    queryFn: () => apiApi.get(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (api) {
      const f: Record<string, unknown> = {};
      for (const key of Object.keys(emptyForm)) {
        const val = (api as unknown as Record<string, unknown>)[key];
        if (key === 'sample_request' || key === 'sample_response') {
          f[key] = val ? JSON.stringify(val, null, 2) : '';
        } else {
          f[key] = val ?? emptyForm[key];
        }
      }
      setForm(f);
    }
  }, [api]);

  const set = (key: string, value: unknown) => setForm(prev => ({ ...prev, [key]: value }));

  const mutation = useMutation({
    mutationFn: (data: Partial<Api>) => {
      const payload = { ...data, vendor_id: vendorId };
      return isEdit ? apiApi.update(id!, payload) : apiApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apis'] });
      navigate(`/service-management/${vendorId}`);
    },
  });

  const handleSubmit = () => {
    const payload: Record<string, unknown> = { ...form };
    // Parse JSON fields
    try { if (payload.sample_request) payload.sample_request = JSON.parse(payload.sample_request as string); } catch { /* keep as string */ }
    try { if (payload.sample_response) payload.sample_response = JSON.parse(payload.sample_response as string); } catch { /* keep as string */ }
    mutation.mutate(payload as Partial<Api>);
  };

  const grid3: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 };
  const fullWidth: React.CSSProperties = { gridColumn: '1 / -1' };

  return (
    <PageWrapper title={isEdit ? 'Edit Service' : 'Create Service'}>
      <div style={{ backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', overflow: 'hidden' }}>

        {/* Header with vendor info + configure flow button */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '14px 24px', borderBottom: '1px solid #f1f5f9',
        }}>
          <div style={{ fontSize: 13, color: '#6b7280' }}>
            Vendor: <span style={{ fontWeight: 600, color: '#1a2332' }}>{vendor?.vendor_name || '—'}</span>
          </div>
          {isEdit && (
            <button
              onClick={() => navigate(`/service-management/${vendorId}/apis/${id}/canvas`)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 18px', fontSize: 13, fontWeight: 600,
                backgroundColor: '#0d9488', color: '#fff',
                border: 'none', borderRadius: 8, cursor: 'pointer',
              }}
            >
              <Workflow size={15} /> Configure Flow →
            </button>
          )}
        </div>

        {/* Stepper */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <StepperTabs steps={STEPS} activeStep={activeStep} onStepClick={setActiveStep} />
        </div>

        {/* Form content */}
        <div style={{ padding: '28px 32px', minHeight: 360 }}>

          {/* Step 0: Basic Info */}
          {activeStep === 0 && (
            <div style={grid3}>
              <FormInput label="Service Name" required value={form.api_name as string} onChange={v => set('api_name', v)} />
              <FormInput label="Display Name" value={form.api_display_name as string} onChange={v => set('api_display_name', v)} />
              <FormSelect label="Category" value={form.api_category as string} onChange={v => set('api_category', v)}
                options={API_CATEGORIES.map(c => ({ value: c.value, label: c.label }))} />
              <FormSelect label="Subcategory" value={form.api_subcategory as string} onChange={v => set('api_subcategory', v)}
                options={API_SUBCATEGORIES.map(s => ({ value: s.value, label: s.label }))} />
              <FormInput label="Version" value={form.api_version as string} onChange={v => set('api_version', v)} />
              <FormSelect label="Status" required value={form.status as string} onChange={v => set('status', v)}
                options={API_STATUSES.map(s => ({ value: s.value, label: s.label }))} />
              <FormSelect label="Environment" value={form.environment as string} onChange={v => set('environment', v)}
                options={ENVIRONMENTS.map(e => ({ value: e.value, label: e.label }))} />
              <div style={fullWidth}>
                <FormInput label="Description" value={form.description as string} onChange={v => set('description', v)} rows={3} />
              </div>
            </div>
          )}

          {/* Step 1: Access & Endpoint */}
          {activeStep === 1 && (
            <div style={grid3}>
              <div style={fullWidth}>
                <FormInput label="Public Endpoint URL" value={form.public_endpoint_url as string} onChange={v => set('public_endpoint_url', v)} placeholder="https://api.finco.com/v1/..." />
              </div>
              <FormSelect label="HTTP Method" value={form.http_method as string} onChange={v => set('http_method', v)}
                options={HTTP_METHODS.map(m => ({ value: m.value, label: m.label }))} />
              <FormSelect label="Auth Type" value={form.auth_type as string} onChange={v => set('auth_type', v)}
                options={AUTH_TYPES.map(a => ({ value: a.value, label: a.label }))} />
              <FormInput label="Timeout (ms)" type="number" value={form.timeout_ms as string} onChange={v => set('timeout_ms', v)} />
              <FormInput label="Retry Policy" value={form.retry_policy as string} onChange={v => set('retry_policy', v)} placeholder="e.g. 3 retries with backoff" />
              <FormCheckbox label="Idempotency Supported" checked={form.idempotency_supported as boolean} onChange={v => set('idempotency_supported', v)} />
            </div>
          )}

          {/* Step 2: Rate Limiting */}
          {activeStep === 2 && (
            <div style={grid3}>
              <FormCheckbox label="Enable Rate Limiting" checked={form.rate_limit_enabled as boolean} onChange={v => set('rate_limit_enabled', v)} />
              <div />
              <div />
              <FormInput label="Requests Per Minute" type="number" value={form.requests_per_minute as string} onChange={v => set('requests_per_minute', v)} />
              <FormInput label="Requests Per Hour" type="number" value={form.requests_per_hour as string} onChange={v => set('requests_per_hour', v)} />
              <FormInput label="Requests Per Day" type="number" value={form.requests_per_day as string} onChange={v => set('requests_per_day', v)} />
              <FormInput label="Burst Limit" type="number" value={form.burst_limit as string} onChange={v => set('burst_limit', v)} />
              <FormInput label="Concurrency Limit" type="number" value={form.concurrency_limit as string} onChange={v => set('concurrency_limit', v)} />
              <FormSelect label="Throttling Strategy" value={form.throttling_strategy as string} onChange={v => set('throttling_strategy', v)}
                options={THROTTLING_STRATEGIES.map(t => ({ value: t.value, label: t.label }))} />
            </div>
          )}

          {/* Step 3: Pricing & Billing */}
          {activeStep === 3 && (
            <div style={grid3}>
              <FormSelect label="Pricing Model" value={form.pricing_model as string} onChange={v => set('pricing_model', v)}
                options={API_PRICING_MODELS.map(p => ({ value: p.value, label: p.label }))} />
              <FormInput label="Cost Per Call (₹)" type="number" value={form.cost_per_call as string} onChange={v => set('cost_per_call', v)} />
              <FormInput label="Currency" value={form.currency as string} onChange={v => set('currency', v)} />
              <FormInput label="Min Billing Unit" type="number" value={form.minimum_billing_unit as string} onChange={v => set('minimum_billing_unit', v)} />
              <FormInput label="Vendor Cost (₹)" type="number" value={form.vendor_cost as string} onChange={v => set('vendor_cost', v)} />
              <FormInput label="Margin %" type="number" value={form.margin_percentage as string} onChange={v => set('margin_percentage', v)} />
              <FormCheckbox label="Is Billable" checked={form.is_billable as boolean} onChange={v => set('is_billable', v)} />
              <FormInput label="Billing Category" value={form.billing_category as string} onChange={v => set('billing_category', v)} />
            </div>
          )}

          {/* Step 4: SLA & Monitoring */}
          {activeStep === 4 && (
            <div style={grid3}>
              <FormInput label="Expected Response Time (ms)" type="number" value={form.expected_response_time_ms as string} onChange={v => set('expected_response_time_ms', v)} />
              <FormInput label="SLA %" type="number" value={form.sla_percentage as string} onChange={v => set('sla_percentage', v)} />
              <FormInput label="Alert Threshold" type="number" value={form.alert_threshold as string} onChange={v => set('alert_threshold', v)} />
              <FormCheckbox label="Circuit Breaker Enabled" checked={form.circuit_breaker_enabled as boolean} onChange={v => set('circuit_breaker_enabled', v)} />
              <FormInput label="Health Check URL" value={form.health_check_url as string} onChange={v => set('health_check_url', v)} placeholder="https://..." />
              <FormCheckbox label="Is Critical API" checked={form.is_critical as boolean} onChange={v => set('is_critical', v)} />
            </div>
          )}

          {/* Step 5: Request / Response */}
          {activeStep === 5 && (
            <div style={grid3}>
              <div style={fullWidth}>
                <FormInput label="Sample Request (JSON)" value={form.sample_request as string} onChange={v => set('sample_request', v)} rows={6} placeholder='{"key": "value"}' />
              </div>
              <div style={fullWidth}>
                <FormInput label="Sample Response (JSON)" value={form.sample_response as string} onChange={v => set('sample_response', v)} rows={6} placeholder='{"status": "success"}' />
              </div>
              <FormCheckbox label="Error Mapping Enabled" checked={form.error_mapping_enabled as boolean} onChange={v => set('error_mapping_enabled', v)} />
              <FormCheckbox label="Response Transformation Required" checked={form.response_transformation_required as boolean} onChange={v => set('response_transformation_required', v)} />
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 32px', borderTop: '1px solid #f1f5f9',
        }}>
          <button
            onClick={() => {
              if (activeStep === 0) navigate(`/service-management/${vendorId}`);
              else setActiveStep(s => s - 1);
            }}
            style={{
              padding: '9px 24px', fontSize: 13, fontWeight: 600,
              border: '1px solid #d1d5db', borderRadius: 8,
              backgroundColor: '#fff', color: '#374151', cursor: 'pointer',
            }}
          >
            Back
          </button>

          {activeStep < STEPS.length - 1 ? (
            <button
              onClick={() => setActiveStep(s => s + 1)}
              style={{
                padding: '9px 28px', fontSize: 13, fontWeight: 600,
                border: 'none', borderRadius: 8,
                backgroundColor: '#1e3a5f', color: '#fff', cursor: 'pointer',
              }}
            >
              Proceed
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={mutation.isPending}
              style={{
                padding: '9px 28px', fontSize: 13, fontWeight: 600,
                border: 'none', borderRadius: 8,
                backgroundColor: '#16a34a', color: '#fff', cursor: 'pointer',
                opacity: mutation.isPending ? 0.6 : 1,
              }}
            >
              {isEdit ? 'Update API' : 'Save API'}
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
