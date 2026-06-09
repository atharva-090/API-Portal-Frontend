export interface Vendor {
  id: string;
  vendor_name: string;
  vendor_legal_name: string | null;
  vendor_type: string;
  vendor_category: string | null;
  status: string;
  onboarding_date: string | null;
  description: string | null;
  contact_person_name: string;
  contact_designation: string | null;
  email: string;
  phone: string;
  alternate_phone: string | null;
  support_email: string | null;
  support_phone: string | null;
  website_url: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  country: string;
  pincode: string;
  pan_number: string | null;
  gst_number: string | null;
  cin: string | null;
  msme_registered: boolean;
  contract_start_date: string | null;
  contract_end_date: string | null;
  nda_signed: boolean;
  compliance_status: string | null;
  risk_rating: string | null;
  payment_terms: string | null;
  currency: string | null;
  bank_account_name: string | null;
  bank_account_number: string | null;
  ifsc_swift: string | null;
  bank_name: string | null;
  billing_email: string | null;
  billing_contact_person: string | null;
  services_provided: string[] | null;
  api_integration_available: boolean;
  api_base_url: string | null;
  sla_percentage: number | null;
  rate_limit: number | null;
  pricing_model: string | null;
  sandbox_available: boolean;
  production_access: boolean;
  vendor_owner: string | null;
  business_unit: string | null;
  priority_vendor: boolean;
  tags: string[] | null;
  remarks: string | null;
  verification_status: string | null;
  created_at: string;
  updated_at: string;
}
  id: string;
  vendor_id: string;
  api_name: string;
  api_display_name: string | null;
  api_category: string | null;
  api_subcategory: string | null;
  api_version: string | null;
  description: string | null;
  status: string;
  environment: string | null;
  public_endpoint_url: string | null;
  http_method: string | null;
  auth_type: string | null;
  timeout_ms: number | null;
  retry_policy: string | null;
  idempotency_supported: boolean;
  rate_limit_enabled: boolean;
  requests_per_minute: number | null;
  requests_per_hour: number | null;
  requests_per_day: number | null;
  burst_limit: number | null;
  concurrency_limit: number | null;
  throttling_strategy: string | null;
  pricing_model: string | null;
  cost_per_call: number | null;
  currency: string | null;
  minimum_billing_unit: number | null;
  vendor_cost: number | null;
  margin_percentage: number | null;
  is_billable: boolean;
  billing_category: string | null;
  expected_response_time_ms: number | null;
  sla_percentage: number | null;
  alert_threshold: number | null;
  circuit_breaker_enabled: boolean;
  health_check_url: string | null;
  is_critical: boolean;
  request_schema: Record<string, unknown> | null;
  response_schema: Record<string, unknown> | null;
  sample_request: Record<string, unknown> | null;
  sample_response: Record<string, unknown> | null;
  error_mapping_enabled: boolean;
  response_transformation_required: boolean;
  flow_id: string | null;
  flow_version: string | null;
  flow_data: Record<string, unknown> | null;
  api_owner: string | null;
  product_owner: string | null;
  tags: string[] | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
  vendor_name?: string;
}

export interface ApiFlow {
  id: string;
  api_id: string;
  flow_name: string | null;
  nodes: unknown[];
  edges: unknown[];
  version: string | null;
  last_published_at: string | null;
  is_draft: boolean;
  created_at: string;
  updated_at: string;
}

export interface SimulatedResponse {
  id: string;
  api_id: string;
  node_id: string;
  node_type: string;
  request_data: Record<string, unknown> | null;
  response_data: Record<string, unknown> | null;
  status_code: number;
  delay_ms: number;
  created_at: string;
}

export interface NodeExecutionData {
  id: string;
  api_id: string;
  node_id: string;
  input_data: Record<string, unknown>;
  output_data: Record<string, unknown>;
  status_code: number;
  delay_ms: number;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Credential {
  id: string;
  name: string;
  auth_type: string;
  username: string | null;
  password: string | null;
  header_name: string | null;
  header_value: string | null;
  jwt_secret: string | null;
  jwt_algorithm: string | null;
  api_key_name: string | null;
  api_key_value: string | null;
  api_key_location: string | null;
  bearer_token: string | null;
  allowed_domains: string | null;
  domain_list: string | null;
  custom_auth_json: string | null;
  oauth1_authorization_url: string | null;
  oauth1_access_token_url: string | null;
  oauth1_consumer_key: string | null;
  oauth1_consumer_secret: string | null;
  oauth1_request_token_url: string | null;
  oauth1_signature_method: string | null;
  oauth2_grant_type: string | null;
  oauth2_authorization_url: string | null;
  oauth2_access_token_url: string | null;
  oauth2_client_id: string | null;
  oauth2_client_secret: string | null;
  oauth2_scope: string | null;
  oauth2_auth_type: string | null;
  query_auth_name: string | null;
  query_auth_value: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiUsageLog {
  id: string;
  api_id: string;
  vendor_id: string;
  called_at: string;
  status_code: number;
  response_time_ms: number;
  cost: number;
  vendor_cost: number;
  environment: string;
  error_type: string | null;
  created_at: string;
}

export interface UsageSummary {
  total_calls: number;
  success_calls: number;
  error_calls: number;
  success_rate: number;
  total_cost: number;
  total_vendor_cost: number;
  total_margin: number;
  avg_response_time: number;
  p95_response_time: number;
  p99_response_time: number;
}

export interface DailyUsage {
  date: string;
  calls: number;
  success: number;
  errors: number;
  avg_latency: number;
  cost: number;
  vendor_cost: number;
}

export interface ApiUsageBreakdown {
  api_id: string;
  api_name: string;
  api_display_name: string | null;
  vendor_name: string;
  vendor_id: string;
  api_category: string | null;
  total_calls: number;
  success_calls: number;
  error_calls: number;
  success_rate: number;
  avg_latency: number;
  p95_latency: number;
  p99_latency: number;
  total_cost: number;
  total_vendor_cost: number;
  margin: number;
  cost_per_call: number;
  vendor_cost_per_call: number;
  sla_target: number | null;
  expected_response_time_ms: number | null;
}

export interface HourlyHeatmap {
  hour: number;
  day_of_week: number;
  avg_latency: number;
  call_count: number;
}

export interface ApiTestFieldDef {
  key: string;
  label: string;
  type?: string;       // text, number, email, tel, date, file, select
  required?: boolean;
  options?: { value: string; label: string }[];  // for type=select
  file_accept?: string;   // for type=file, e.g. ".pdf" or ".jpg,.jpeg,.png"
  file_hint?: string;     // for type=file, e.g. "Only PDF Formats Are Allowed"
  file_limit?: string;    // for type=file, e.g. "15 MB"
}

export interface ApiTestConfig {
  id: string;
  api_id: string;
  input_fields: ApiTestFieldDef[];
  response_fields: ApiTestFieldDef[];
  created_at: string;
  updated_at: string;
}

export interface ApiTestLog {
  id: string;
  api_id: string;
  request_id: string;
  request_data: Record<string, unknown>;
  response_data: Record<string, unknown>;
  status: string;
  status_code: number;
  executed_at: string;
  created_at: string;
}
