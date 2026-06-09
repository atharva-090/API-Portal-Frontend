import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Pencil, ArrowLeft, ClipboardList, X } from 'lucide-react';
import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StepperTabs from '@/components/shared/StepperTabs';
import StatusBadge from '@/components/shared/StatusBadge';
import { vendorApi } from '@/lib/api';

const STEPS = [
  'Basic Information',
  'Contact Details',
  'Address Information',
  'Compliance & Legal',
  'Financial & Billing',
  'Service & API',
  'Internal',
  'Decision',
];

const AUDIT_LOG = [
  { name: 'Priya Sharma', role: 'Compliance Officer', decision: 'Submitted', remark: 'Initial documents verified and submitted for review.', dateTime: '2024-08-12 09:14 AM' },
  { name: 'Rahul Mehta', role: 'Risk Analyst', decision: 'Pending', remark: 'Awaiting GST certificate and PAN verification from vendor.', dateTime: '2024-08-13 11:32 AM' },
  { name: 'Ankit Patel', role: 'Senior Analyst', decision: 'Submitted', remark: 'All documents received. Forwarded to legal team for NDA review.', dateTime: '2024-08-15 02:45 PM' },
  { name: 'Neha Gupta', role: 'Legal Counsel', decision: 'Approved', remark: 'NDA signed and verified. Legal clearance granted.', dateTime: '2024-08-17 04:10 PM' },
  { name: 'Vikram Singh', role: 'Head of Procurement', decision: 'Approved', remark: 'Final approval granted. Vendor onboarding can proceed.', dateTime: '2024-08-19 10:05 AM' },
];

const decisionColors: Record<string, { bg: string; color: string }> = {
  Approved:  { bg: '#dcfce7', color: '#16a34a' },
  Rejected:  { bg: '#fee2e2', color: '#dc2626' },
  Pending:   { bg: '#fef9c3', color: '#ca8a04' },
  Submitted: { bg: '#dbeafe', color: '#1d4ed8' },
};

function AuditLogModal({ onClose }: { onClose: () => void }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, width: 860, maxHeight: '80vh',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        overflow: 'hidden',
      }}>
        {/* Modal header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 24px', borderBottom: '1px solid #e8ecf1',
        }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1a2332' }}>Audit Log</div>
            <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Decision history for this vendor</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        {/* Table */}
        <div style={{ overflowY: 'auto', flex: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Name', 'Role', 'Decision', 'Remark', 'Date & Time'].map(h => (
                  <th key={h} style={{
                    padding: '10px 16px', fontSize: 11, fontWeight: 600,
                    color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5,
                    textAlign: 'left', borderBottom: '1px solid #e8ecf1',
                    backgroundColor: '#f8fafc', whiteSpace: 'nowrap',
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AUDIT_LOG.map((row, i) => {
                const dc = decisionColors[row.decision] || { bg: '#f1f5f9', color: '#64748b' };
                return (
                  <tr key={i} style={{ backgroundColor: i % 2 === 1 ? '#fafbfc' : '#fff' }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 500, color: '#1a2332', borderBottom: '1px solid #f1f5f9' }}>{row.name}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#6b7280', borderBottom: '1px solid #f1f5f9' }}>{row.role}</td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: dc.bg, color: dc.color }}>
                        {row.decision}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#374151', borderBottom: '1px solid #f1f5f9', maxWidth: 280 }}>{row.remark}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#9ca3af', borderBottom: '1px solid #f1f5f9', whiteSpace: 'nowrap' }}>{row.dateTime}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div style={{ padding: '12px 24px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{
            padding: '8px 20px', fontSize: 13, fontWeight: 600,
            border: '1px solid #d1d5db', borderRadius: 8,
            background: '#fff', color: '#374151', cursor: 'pointer',
          }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | number | boolean | null | undefined | string[] }) {
  let display: React.ReactNode = '—';
  if (value === true) display = 'Yes';
  else if (value === false) display = 'No';
  else if (Array.isArray(value)) display = value.join(', ') || '—';
  else if (value !== null && value !== undefined && value !== '') display = String(value);

  return (
    <div>
      <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: '#374151', fontWeight: 500, minHeight: 20 }}>
        {display}
      </div>
    </div>
  );
}

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [decision, setDecision] = useState('');
  const [decisionSubmitted, setDecisionSubmitted] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  const { data: vendor, isLoading } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => vendorApi.get(id!),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <PageWrapper title="Vendor Management">
        <div style={{ backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: '#9ca3af' }}>Loading vendor details...</div>
        </div>
      </PageWrapper>
    );
  }

  if (!vendor) {
    return (
      <PageWrapper title="Vendor Management">
        <div style={{ backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: '#6b7280', fontWeight: 600 }}>Vendor not found</div>
        </div>
      </PageWrapper>
    );
  }

  const grid: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '20px 28px',
  };

  return (
    <PageWrapper title="Vendor Management">
      <div style={{ backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e8ecf1', overflow: 'hidden' }}>

        {/* Header bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 24px', borderBottom: '1px solid #f1f5f9',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => navigate('/vendors')}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                fontSize: 13, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer',
              }}
            >
              <ArrowLeft size={16} /> Back
            </button>
            <div style={{ width: 1, height: 20, backgroundColor: '#e5e7eb' }} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#1a2332' }}>{vendor.vendor_name}</div>
              <div style={{ fontSize: 11, color: '#9ca3af' }}>
                {vendor.vendor_type?.replace(/_/g, ' ')} • ID: {vendor.id?.slice(0, 8)}
              </div>
            </div>
            <StatusBadge status={vendor.status} />
          </div>
          <button
            onClick={() => navigate(`/vendors/${id}/edit`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 18px', fontSize: 13, fontWeight: 600,
              backgroundColor: '#1e3a5f', color: '#fff', border: 'none',
              borderRadius: 8, cursor: 'pointer',
            }}
          >
            <Pencil size={14} /> Edit Vendor
          </button>
        </div>

        {/* Stepper */}
        <div style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <StepperTabs steps={STEPS} activeStep={activeStep} onStepClick={setActiveStep} />
        </div>

        {/* Content */}
        <div style={{ padding: '28px 32px', minHeight: 300 }}>

          {/* Step 0: Basic Information */}
          {activeStep === 0 && (
            <div style={grid}>
              <Field label="Vendor Name" value={vendor.vendor_name} />
              <Field label="Legal Name" value={vendor.vendor_legal_name} />
              <Field label="Vendor Type" value={vendor.vendor_type?.replace(/_/g, ' ')} />
              <Field label="Category" value={vendor.vendor_category} />
              <Field label="Status" value={vendor.status} />
              <Field label="Onboarding Date" value={vendor.onboarding_date} />
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Description" value={vendor.description} />
              </div>
            </div>
          )}

          {/* Step 1: Contact Details */}
          {activeStep === 1 && (
            <div style={grid}>
              <Field label="Contact Person" value={vendor.contact_person_name} />
              <Field label="Designation" value={vendor.contact_designation} />
              <Field label="Email" value={vendor.email} />
              <Field label="Phone" value={vendor.phone} />
              <Field label="Alternate Phone" value={vendor.alternate_phone} />
              <Field label="Support Email" value={vendor.support_email} />
              <Field label="Support Phone" value={vendor.support_phone} />
              <Field label="Website" value={vendor.website_url} />
            </div>
          )}

          {/* Step 2: Address */}
          {activeStep === 2 && (
            <div style={grid}>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Address Line 1" value={vendor.address_line1} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Address Line 2" value={vendor.address_line2} />
              </div>
              <Field label="City" value={vendor.city} />
              <Field label="State" value={vendor.state} />
              <Field label="Country" value={vendor.country} />
              <Field label="Pincode" value={vendor.pincode} />
            </div>
          )}

          {/* Step 3: Compliance & Legal */}
          {activeStep === 3 && (
            <div style={grid}>
              <Field label="PAN Number" value={vendor.pan_number} />
              <Field label="GST Number" value={vendor.gst_number} />
              <Field label="CIN" value={vendor.cin} />
              <Field label="MSME Registered" value={vendor.msme_registered} />
              <Field label="Contract Start Date" value={vendor.contract_start_date} />
              <Field label="Contract End Date" value={vendor.contract_end_date} />
              <Field label="NDA Signed" value={vendor.nda_signed} />
              <Field label="Compliance Status" value={vendor.compliance_status} />
              <Field label="Risk Rating" value={vendor.risk_rating} />
            </div>
          )}

          {/* Step 4: Financial & Billing */}
          {activeStep === 4 && (
            <div style={grid}>
              <Field label="Payment Terms" value={vendor.payment_terms?.replace(/_/g, ' ')} />
              <Field label="Currency" value={vendor.currency} />
              <Field label="Bank Account Name" value={vendor.bank_account_name} />
              <Field label="Bank Account Number" value={vendor.bank_account_number} />
              <Field label="IFSC / SWIFT" value={vendor.ifsc_swift} />
              <Field label="Bank Name" value={vendor.bank_name} />
              <Field label="Billing Email" value={vendor.billing_email} />
              <Field label="Billing Contact Person" value={vendor.billing_contact_person} />
            </div>
          )}

          {/* Step 5: Service & API */}
          {activeStep === 5 && (
            <div style={grid}>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Services Provided" value={vendor.services_provided} />
              </div>
              <Field label="API Integration Available" value={vendor.api_integration_available} />
              <Field label="API Base URL" value={vendor.api_base_url} />
              <Field label="SLA (%)" value={vendor.sla_percentage} />
              <Field label="Rate Limit (req/min)" value={vendor.rate_limit} />
              <Field label="Pricing Model" value={vendor.pricing_model?.replace(/_/g, ' ')} />
              <Field label="Sandbox Available" value={vendor.sandbox_available} />
              <Field label="Production Access" value={vendor.production_access} />
            </div>
          )}

          {/* Step 6: Internal */}
          {activeStep === 6 && (
            <div style={grid}>
              <Field label="Vendor Owner" value={vendor.vendor_owner} />
              <Field label="Business Unit" value={vendor.business_unit} />
              <Field label="Priority Vendor" value={vendor.priority_vendor} />
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Tags" value={vendor.tags} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <Field label="Remarks" value={vendor.remarks} />
              </div>
            </div>
          )}

          {/* Step 7: Decision */}
          {activeStep === 7 && (
            <div>
              <div style={{ maxWidth: 480, marginBottom: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                  Select Decision <span style={{ color: '#ef4444' }}>*</span>
                </div>
                <select
                  value={decision}
                  onChange={e => { setDecision(e.target.value); setDecisionSubmitted(false); }}
                  style={{
                    width: '100%', padding: '9px 12px', fontSize: 13,
                    border: '1px solid #d1d5db', borderRadius: 8,
                    backgroundColor: '#fff', color: decision ? '#374151' : '#9ca3af',
                    outline: 'none', cursor: 'pointer',
                  }}
                >
                  <option value="" disabled>Select a decision...</option>
                  <option value="submit">Submit</option>
                  <option value="approve">Approve</option>
                  <option value="reject">Reject</option>
                </select>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>
                  Remark
                </div>
                <textarea
                  placeholder="Add a remark..."
                  rows={4}
                  style={{
                    width: '100%', padding: '9px 12px', fontSize: 13,
                    border: '1px solid #d1d5db', borderRadius: 8,
                    backgroundColor: '#fff', color: '#374151',
                    outline: 'none', resize: 'vertical', fontFamily: 'inherit',
                  }}
                />
              </div>

              {decisionSubmitted && (
                <div style={{
                  padding: '10px 16px', borderRadius: 8,
                  backgroundColor: '#dcfce7', color: '#16a34a', fontSize: 13, fontWeight: 500,
                }}>
                  Decision "{decision.charAt(0).toUpperCase() + decision.slice(1)}" submitted successfully.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom navigation */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px 32px', borderTop: '1px solid #f1f5f9',
        }}>
          <button
            onClick={() => {
              if (activeStep === 0) navigate('/vendors');
              else setActiveStep(s => s - 1);
            }}
            style={{
              padding: '9px 24px', fontSize: 13, fontWeight: 600,
              border: '1px solid #d1d5db', borderRadius: 8,
              backgroundColor: '#fff', color: '#374151', cursor: 'pointer',
            }}
          >
            {activeStep === 0 ? 'Back to List' : 'Previous'}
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
              Next
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                onClick={() => setAuditOpen(true)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '9px 18px', fontSize: 13, fontWeight: 600,
                  border: '1px solid #e8ecf1', borderRadius: 8,
                  backgroundColor: '#fff', color: '#374151', cursor: 'pointer',
                }}
              >
                <ClipboardList size={14} color="#6b7280" />
                Audit Log
              </button>
              <button
                onClick={() => decision && setDecisionSubmitted(true)}
                style={{
                  padding: '9px 28px', fontSize: 13, fontWeight: 600,
                  border: 'none', borderRadius: 8,
                  cursor: decision ? 'pointer' : 'not-allowed',
                  backgroundColor: decision ? '#1e3a5f' : '#e5e7eb',
                  color: decision ? '#fff' : '#9ca3af',
                }}
              >
                Submit
              </button>
            </div>
          )}
        </div>
      </div>

      {auditOpen && <AuditLogModal onClose={() => setAuditOpen(false)} />}
    </PageWrapper>
  );
}
