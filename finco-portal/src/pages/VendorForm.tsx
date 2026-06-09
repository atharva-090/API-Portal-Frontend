import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StepperTabs from '@/components/shared/StepperTabs';
import FormInput from '@/components/shared/FormInput';
import FormSelect from '@/components/shared/FormSelect';
import FormCheckbox from '@/components/shared/FormCheckbox';
import { vendorApi } from '@/lib/api';
import {
  VENDOR_TYPES, VENDOR_STATUSES, COMPLIANCE_STATUSES,
  RISK_RATINGS, PAYMENT_TERMS, VENDOR_PRICING_MODELS,
} from '@/lib/constants';
import type { Vendor } from '@/lib/types';

const STEPS = [
  'Basic Information',
  'Contact Details',
  'Address Information',
  'Compliance & Legal Details',
  'Financial & Billing',
  'Service & API Details',
  'Internal Management',
];

function generateVendorId() {
  return 'VID' + Math.floor(Math.random() * 9000000 + 1000000);
}

const emptyForm: Record<string, unknown> = {
  vendor_name: '', vendor_legal_name: '', vendor_type: '', vendor_category: '',
  status: 'active', onboarding_date: '', description: '',
  contact_person_name: '', contact_designation: '', email: '', phone: '',
  alternate_phone: '', support_email: '', support_phone: '', website_url: '',
  address_line1: '', address_line2: '', city: '', state: '', country: 'India', pincode: '',
  pan_number: '', gst_number: '', cin: '', msme_registered: false,
  contract_start_date: '', contract_end_date: '', nda_signed: false,
  compliance_status: '', risk_rating: '',
  payment_terms: '', currency: 'INR', bank_account_name: '', bank_account_number: '',
  ifsc_swift: '', bank_name: '', billing_email: '', billing_contact_person: '',
  services_provided: '', api_integration_available: false, api_base_url: '',
  sla_percentage: '', rate_limit: '', pricing_model: '',
  sandbox_available: false, production_access: false,
  vendor_owner: '', business_unit: '', priority_vendor: false, tags: '', remarks: '',
};

export default function VendorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id) && id !== 'new';

  const [activeStep, setActiveStep] = useState(0);
  const [form, setForm] = useState<Record<string, unknown>>({ ...emptyForm });
  const [vendorId] = useState(generateVendorId);

  const { data: vendor } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => vendorApi.get(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (vendor) {
      const v: Record<string, unknown> = {};
      for (const key of Object.keys(emptyForm)) {
        v[key] = (vendor as unknown as Record<string, unknown>)[key] ?? emptyForm[key];
      }
      setForm(v);
    }
  }, [vendor]);

  const set = (key: string, value: unknown) => setForm(prev => ({ ...prev, [key]: value }));

  const mutation = useMutation({
    mutationFn: (data: Partial<Vendor>) =>
      isEdit ? vendorApi.update(id!, data) : vendorApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vendors'] });
      navigate('/vendors');
    },
  });

  const handleSubmit = () => {
    mutation.mutate(form as Partial<Vendor>);
  };

  const grid3: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 20,
  };
  const grid2: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 20,
  };
  const fullWidth: React.CSSProperties = {
    gridColumn: '1 / -1',
  };

  return (
    <PageWrapper title="Vendor Management">
      <div style={{
        backgroundColor: '#fff',
        borderRadius: 10,
        border: '1px solid #e8ecf1',
        overflow: 'hidden',
      }}>
        {/* Stepper */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <StepperTabs steps={STEPS} activeStep={activeStep} onStepClick={setActiveStep} />
        </div>

        {/* Form content */}
        <div style={{ padding: '28px 32px', minHeight: 360 }}>

          {/* Step 0: Basic Information */}
          {activeStep === 0 && (
            <div style={grid3}>
              <FormInput label="Vendor ID" value={isEdit ? (id?.slice(0, 12) || '') : vendorId} onChange={() => {}} disabled />
              <FormInput label="Vendor Name" required value={form.vendor_name as string} onChange={v => set('vendor_name', v)} />
              <FormInput label="Vendor Legal Name" value={form.vendor_legal_name as string} onChange={v => set('vendor_legal_name', v)} />
              <FormSelect label="Vendor Type" required value={form.vendor_type as string} onChange={v => set('vendor_type', v)}
                options={VENDOR_TYPES.map(t => ({ value: t.value, label: t.label }))} />
              <FormSelect label="Status" required value={form.status as string} onChange={v => set('status', v)}
                options={VENDOR_STATUSES.map(s => ({ value: s.value, label: s.label }))} />
              <FormInput label="Onboarding Date" type="date" value={form.onboarding_date as string} onChange={v => set('onboarding_date', v)} />
              <div style={fullWidth}>
                <FormInput label="Description / Notes" value={form.description as string} onChange={v => set('description', v)} rows={3} />
              </div>
            </div>
          )}

          {/* Step 1: Contact Details */}
          {activeStep === 1 && (
            <div style={grid3}>
              <FormInput label="Contact Person Name" required value={form.contact_person_name as string} onChange={v => set('contact_person_name', v)} />
              <FormInput label="Designation" value={form.contact_designation as string} onChange={v => set('contact_designation', v)} />
              <FormInput label="Email Address" required type="email" value={form.email as string} onChange={v => set('email', v)} />
              <FormInput label="Phone Number" required value={form.phone as string} onChange={v => set('phone', v)} />
              <FormInput label="Alternate Phone" value={form.alternate_phone as string} onChange={v => set('alternate_phone', v)} />
              <FormInput label="Support Email" type="email" value={form.support_email as string} onChange={v => set('support_email', v)} />
              <FormInput label="Support Phone" value={form.support_phone as string} onChange={v => set('support_phone', v)} />
              <FormInput label="Website URL" value={form.website_url as string} onChange={v => set('website_url', v)} placeholder="https://" />
            </div>
          )}

          {/* Step 2: Address Information */}
          {activeStep === 2 && (
            <div style={grid3}>
              <div style={fullWidth}>
                <FormInput label="Address Line 1" required value={form.address_line1 as string} onChange={v => set('address_line1', v)} />
              </div>
              <div style={fullWidth}>
                <FormInput label="Address Line 2" value={form.address_line2 as string} onChange={v => set('address_line2', v)} />
              </div>
              <FormInput label="City" required value={form.city as string} onChange={v => set('city', v)} />
              <FormInput label="State" required value={form.state as string} onChange={v => set('state', v)} />
              <FormInput label="Country" required value={form.country as string} onChange={v => set('country', v)} />
              <FormInput label="Pincode / ZIP" required value={form.pincode as string} onChange={v => set('pincode', v)} />
            </div>
          )}

          {/* Step 3: Compliance & Legal */}
          {activeStep === 3 && (
            <div style={grid3}>
              <FormInput label="PAN Number" value={form.pan_number as string} onChange={v => set('pan_number', v)} />
              <FormInput label="GST Number" value={form.gst_number as string} onChange={v => set('gst_number', v)} />
              <FormInput label="CIN" value={form.cin as string} onChange={v => set('cin', v)} />
              <FormCheckbox label="MSME Registered" checked={form.msme_registered as boolean} onChange={v => set('msme_registered', v)} />
              <FormInput label="Contract Start Date" type="date" value={form.contract_start_date as string} onChange={v => set('contract_start_date', v)} />
              <FormInput label="Contract End Date" type="date" value={form.contract_end_date as string} onChange={v => set('contract_end_date', v)} />
              <FormCheckbox label="NDA Signed" checked={form.nda_signed as boolean} onChange={v => set('nda_signed', v)} />
              <FormSelect label="Compliance Status" value={form.compliance_status as string} onChange={v => set('compliance_status', v)}
                options={COMPLIANCE_STATUSES.map(s => ({ value: s.value, label: s.label }))} />
              <FormSelect label="Risk Rating" value={form.risk_rating as string} onChange={v => set('risk_rating', v)}
                options={RISK_RATINGS.map(r => ({ value: r.value, label: r.label }))} />
            </div>
          )}

          {/* Step 4: Financial & Billing */}
          {activeStep === 4 && (
            <div style={grid3}>
              <FormSelect label="Payment Terms" value={form.payment_terms as string} onChange={v => set('payment_terms', v)}
                options={PAYMENT_TERMS.map(p => ({ value: p.value, label: p.label }))} />
              <FormInput label="Currency" value={form.currency as string} onChange={v => set('currency', v)} />
              <FormInput label="Bank Account Name" value={form.bank_account_name as string} onChange={v => set('bank_account_name', v)} />
              <FormInput label="Bank Account Number" value={form.bank_account_number as string} onChange={v => set('bank_account_number', v)} />
              <FormInput label="IFSC / SWIFT" value={form.ifsc_swift as string} onChange={v => set('ifsc_swift', v)} />
              <FormInput label="Bank Name" value={form.bank_name as string} onChange={v => set('bank_name', v)} />
              <FormInput label="Billing Email" type="email" value={form.billing_email as string} onChange={v => set('billing_email', v)} />
              <FormInput label="Billing Contact Person" value={form.billing_contact_person as string} onChange={v => set('billing_contact_person', v)} />
            </div>
          )}

          {/* Step 5: Service & API Details */}
          {activeStep === 5 && (
            <div style={grid3}>
              <div style={fullWidth}>
                <FormInput label="Services Provided (comma separated)" value={form.services_provided as string} onChange={v => set('services_provided', v)}
                  placeholder="KYC, Bank Verification, Document Verification" />
              </div>
              <FormCheckbox label="API Integration Available" checked={form.api_integration_available as boolean} onChange={v => set('api_integration_available', v)} />
              <div style={{ ...grid2, gridColumn: '2 / -1' }}>
                <FormInput label="API Base URL" value={form.api_base_url as string} onChange={v => set('api_base_url', v)} placeholder="https://api.vendor.com" />
              </div>
              <FormInput label="SLA (%)" type="number" value={form.sla_percentage as string} onChange={v => set('sla_percentage', v)} />
              <FormInput label="Rate Limit (req/min)" type="number" value={form.rate_limit as string} onChange={v => set('rate_limit', v)} />
              <FormSelect label="Pricing Model" value={form.pricing_model as string} onChange={v => set('pricing_model', v)}
                options={VENDOR_PRICING_MODELS.map(p => ({ value: p.value, label: p.label }))} />
              <FormCheckbox label="Sandbox Available" checked={form.sandbox_available as boolean} onChange={v => set('sandbox_available', v)} />
              <FormCheckbox label="Production Access" checked={form.production_access as boolean} onChange={v => set('production_access', v)} />
            </div>
          )}

          {/* Step 6: Internal Management */}
          {activeStep === 6 && (
            <div style={grid3}>
              <FormInput label="Vendor Owner" value={form.vendor_owner as string} onChange={v => set('vendor_owner', v)} />
              <FormInput label="Business Unit" value={form.business_unit as string} onChange={v => set('business_unit', v)} />
              <FormCheckbox label="Priority Vendor" checked={form.priority_vendor as boolean} onChange={v => set('priority_vendor', v)} />
              <FormInput label="Tags (comma separated)" value={form.tags as string} onChange={v => set('tags', v)} placeholder="fintech, kyc, critical" />
              <div style={{ gridColumn: '2 / -1' }}>
                <FormInput label="Remarks" value={form.remarks as string} onChange={v => set('remarks', v)} rows={3} />
              </div>
            </div>
          )}
        </div>

        {/* Bottom buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 32px',
          borderTop: '1px solid #f1f5f9',
        }}>
          <button
            onClick={() => {
              if (activeStep === 0) navigate('/vendors');
              else setActiveStep(s => s - 1);
            }}
            style={{
              padding: '9px 24px',
              fontSize: 13,
              fontWeight: 600,
              border: '1px solid #d1d5db',
              borderRadius: 8,
              backgroundColor: '#fff',
              color: '#374151',
              cursor: 'pointer',
            }}
          >
            Back
          </button>

          {activeStep < STEPS.length - 1 ? (
            <button
              onClick={() => setActiveStep(s => s + 1)}
              style={{
                padding: '9px 28px',
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
                borderRadius: 8,
                backgroundColor: '#1e3a5f',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Proceed
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={mutation.isPending}
              style={{
                padding: '9px 28px',
                fontSize: 13,
                fontWeight: 600,
                border: 'none',
                borderRadius: 8,
                backgroundColor: '#16a34a',
                color: '#fff',
                cursor: 'pointer',
                opacity: mutation.isPending ? 0.6 : 1,
              }}
            >
              {isEdit ? 'Update Vendor' : 'Save Vendor'}
            </button>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}
