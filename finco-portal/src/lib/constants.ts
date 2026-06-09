export const VERIFICATION_STATUSES = [
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'pending', label: 'Pending' },
  { value: 'submitted', label: 'Submitted' },
] as const;

export const VENDOR_TYPES = [
  { value: 'api_provider', label: 'API Provider' },
  { value: 'verification_partner', label: 'Verification Partner' },
  { value: 'technology_vendor', label: 'Technology Vendor' },
  { value: 'consultant', label: 'Consultant' },
  { value: 'other', label: 'Other' },
] as const;

export const VENDOR_STATUSES = [
  { value: 'active', label: 'Active', color: 'bg-success' },
  { value: 'inactive', label: 'Inactive', color: 'bg-danger' },
  { value: 'blacklisted', label: 'Blacklisted', color: 'bg-gray-500' },
  { value: 'onboarding', label: 'Onboarding', color: 'bg-warning' },
] as const;

export const COMPLIANCE_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'expired', label: 'Expired' },
] as const;

export const RISK_RATINGS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
] as const;

export const PAYMENT_TERMS = [
  { value: 'net_30', label: 'Net 30' },
  { value: 'net_45', label: 'Net 45' },
  { value: 'custom', label: 'Custom' },
] as const;

export const VENDOR_PRICING_MODELS = [
  { value: 'per_api', label: 'Per API' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'volume_based', label: 'Volume Based' },
] as const;

export const API_CATEGORIES = [
  { value: 'kyc', label: 'KYC' },
  { value: 'bank_verification', label: 'Bank Verification' },
  { value: 'document_verification', label: 'Document Verification' },
  { value: 'fraud', label: 'Fraud' },
  { value: 'other', label: 'Other' },
] as const;

export const API_STATUSES = [
  { value: 'draft', label: 'Draft', color: 'bg-gray-500' },
  { value: 'active', label: 'Active', color: 'bg-success' },
  { value: 'inactive', label: 'Inactive', color: 'bg-danger' },
  { value: 'deprecated', label: 'Deprecated', color: 'bg-warning' },
] as const;

export const ENVIRONMENTS = [
  { value: 'sandbox', label: 'Sandbox' },
  { value: 'production', label: 'Production' },
] as const;

export const HTTP_METHODS = [
  { value: 'GET', label: 'GET' },
  { value: 'POST', label: 'POST' },
  { value: 'PUT', label: 'PUT' },
  { value: 'PATCH', label: 'PATCH' },
  { value: 'DELETE', label: 'DELETE' },
] as const;

export const AUTH_TYPES = [
  { value: 'none', label: 'None' },
  { value: 'api_key', label: 'API Key' },
  { value: 'bearer_token', label: 'Bearer Token' },
] as const;

export const API_PRICING_MODELS = [
  { value: 'per_call', label: 'Per Call' },
  { value: 'tiered', label: 'Tiered' },
  { value: 'subscription', label: 'Subscription' },
  { value: 'free', label: 'Free' },
] as const;

export const THROTTLING_STRATEGIES = [
  { value: 'hard_stop', label: 'Hard Stop' },
  { value: 'queue', label: 'Queue' },
  { value: 'sliding_window', label: 'Sliding Window' },
] as const;

export const API_SUBCATEGORIES = [
  { value: 'Individual Identification', label: 'Individual Identification' },
  { value: 'Banking And Finance', label: 'Banking And Finance' },
  { value: 'Business Identification', label: 'Business Identification' },
  { value: 'Employment History', label: 'Employment History' },
  { value: 'OCR', label: 'OCR' },
  { value: 'Other', label: 'Other' },
] as const;
