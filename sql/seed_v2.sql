-- ============================================
-- FINCO API Portal — Seed Data v2
-- ============================================
-- Complete replacement seed with 28 APIs
-- Run: clear.sql → init.sql → alter_api_subcategory.sql → this file
-- Then run seed_usage_logs.sql for reports data
-- ============================================

-- Clear existing data
TRUNCATE api_test_logs, api_test_config, api_usage_logs, node_execution_data, simulated_responses, api_flows, credentials, apis, vendors CASCADE;

-- ============================================
-- VENDORS (same 6 Indian fintech vendors)
-- ============================================

INSERT INTO vendors (
  id, vendor_name, vendor_legal_name, vendor_type, vendor_category, status,
  onboarding_date, description,
  contact_person_name, contact_designation, email, phone, alternate_phone,
  support_email, support_phone, website_url,
  address_line1, address_line2, city, state, country, pincode,
  pan_number, gst_number, cin, msme_registered,
  contract_start_date, contract_end_date, nda_signed, compliance_status, risk_rating,
  payment_terms, currency, bank_account_name, bank_account_number, ifsc_swift, bank_name,
  billing_email, billing_contact_person,
  services_provided, api_integration_available, api_base_url, sla_percentage, rate_limit,
  pricing_model, sandbox_available, production_access,
  vendor_owner, business_unit, priority_vendor, tags, remarks
) VALUES
-- Vendor 1: DigiVerify Solutions (KYC / Individual ID)
(
  'a1b2c3d4-1111-4000-a000-000000000001',
  'DigiVerify Solutions', 'DigiVerify Solutions Private Limited',
  'api_provider', 'Identity Verification', 'active',
  '2024-03-15', 'Leading KYC and identity verification provider offering Aadhaar, PAN, Voter ID, Passport, Driving License and DigiLocker APIs.',
  'Rajesh Sharma', 'VP Engineering', 'rajesh.sharma@digiverify.in', '+91 98765 43210', '+91 98765 43211',
  'support@digiverify.in', '+91 1800 123 4567', 'https://www.digiverify.in',
  '14th Floor, Tower B, Cyber City', 'DLF Phase 2', 'Gurugram', 'Haryana', 'India', '122002',
  'AABCD1234E', '06AABCD1234E1Z5', 'U72200HR2019PTC082345', false,
  '2024-03-15', '2026-03-14', true, 'verified', 'low',
  'net_30', 'INR', 'DigiVerify Solutions Pvt Ltd', '50200012345678', 'HDFC0001234', 'HDFC Bank',
  'billing@digiverify.in', 'Priya Mehta',
  ARRAY['KYC Verification', 'Aadhaar', 'PAN', 'Voter ID', 'Passport', 'DigiLocker', 'Driving License'],
  true, 'https://api.digiverify.in/v1', 99.9, 1000,
  'per_api', true, true,
  'Amit Patel', 'API Platform', true, ARRAY['kyc', 'identity', 'critical', 'tier-1'], 'Primary KYC vendor. Covers all individual ID verifications.'
),
-- Vendor 2: BankBridge Technologies (Banking & Finance)
(
  'a1b2c3d4-2222-4000-a000-000000000002',
  'BankBridge Technologies', 'BankBridge Technologies India Pvt Ltd',
  'verification_partner', 'Banking & Financial', 'active',
  '2024-06-01', 'Bank account verification, CKYC, credit reports, bank statement analysis for fintech platforms.',
  'Ananya Krishnan', 'Director of Partnerships', 'ananya.k@bankbridge.co.in', '+91 87654 32109', NULL,
  'tech-support@bankbridge.co.in', '+91 1800 200 3456', 'https://www.bankbridge.co.in',
  '501, Prestige Meridian', 'MG Road', 'Bengaluru', 'Karnataka', 'India', '560001',
  'BBCDE2345F', '29BBCDE2345F1Z8', 'U65999KA2020PTC134567', true,
  '2024-06-01', '2025-12-31', true, 'verified', 'low',
  'net_30', 'INR', 'BankBridge Technologies India', '91020034567890', 'ICIC0001234', 'ICICI Bank',
  'accounts@bankbridge.co.in', 'Vikram Desai',
  ARRAY['Bank Account Verification', 'CKYC', 'Credit Report', 'Bank Statement Analysis'],
  true, 'https://api.bankbridge.co.in/v2', 99.5, 500,
  'per_api', true, true,
  'Sneha Reddy', 'API Platform', true, ARRAY['banking', 'verification', 'credit', 'tier-1'], 'Reliable banking verification partner.'
),
-- Vendor 3: DocuScan AI (OCR & Document)
(
  'a1b2c3d4-3333-4000-a000-000000000003',
  'DocuScan AI', 'DocuScan Artificial Intelligence Labs Pvt Ltd',
  'technology_vendor', 'Document Processing', 'active',
  '2024-09-10', 'AI-powered OCR extraction for PAN cards, Aadhaar, and other documents.',
  'Karthik Nair', 'CTO', 'karthik@docuscan.ai', '+91 76543 21098', '+91 76543 21099',
  'developers@docuscan.ai', '+91 1800 300 7890', 'https://www.docuscan.ai',
  '3rd Floor, Wework Galaxy', 'Residency Road', 'Bengaluru', 'Karnataka', 'India', '560025',
  'CDEFG3456H', '29CDEFG3456H1Z2', 'U72900KA2021PTC156789', false,
  '2024-09-10', '2025-09-09', true, 'verified', 'medium',
  'net_45', 'INR', 'DocuScan AI Labs Pvt Ltd', '60230045678901', 'SBIN0005678', 'State Bank of India',
  'finance@docuscan.ai', 'Meera Iyer',
  ARRAY['PAN OCR', 'Document OCR', 'Face Liveness'],
  true, 'https://api.docuscan.ai/v1', 99.0, 300,
  'volume_based', true, true,
  'Amit Patel', 'API Platform', false, ARRAY['document', 'ocr', 'ai'], 'Good OCR accuracy. Production access granted.'
),
-- Vendor 4: ComplianceHub India (Business Identification)
(
  'a1b2c3d4-4444-4000-a000-000000000004',
  'ComplianceHub India', 'ComplianceHub Regulatory Solutions Pvt Ltd',
  'api_provider', 'Business Compliance', 'active',
  '2024-01-20', 'Business verification APIs — CIN, GST, FSSAI, Drug License, Udyam, MCA, ITR analysis.',
  'Deepak Malhotra', 'Head of Sales', 'deepak.m@compliancehub.in', '+91 65432 10987', NULL,
  'support@compliancehub.in', '+91 1800 400 5678', 'https://www.compliancehub.in',
  '8th Floor, One BKC', 'Bandra Kurla Complex', 'Mumbai', 'Maharashtra', 'India', '400051',
  'DEFGH4567I', '27DEFGH4567I1Z9', 'U74999MH2018PTC312345', false,
  '2024-01-20', '2026-01-19', true, 'verified', 'low',
  'net_30', 'INR', 'ComplianceHub Regulatory', '40340056789012', 'KKBK0000123', 'Kotak Mahindra Bank',
  'billing@compliancehub.in', 'Ritu Agarwal',
  ARRAY['CIN Verification', 'GST Verification', 'FSSAI', 'Drug License', 'Udyam', 'MCA', 'ITR'],
  true, 'https://api.compliancehub.in/v2', 99.5, 800,
  'per_api', true, true,
  'Sneha Reddy', 'API Platform', true, ARRAY['business', 'compliance', 'gst', 'cin'], 'Primary business verification vendor.'
),
-- Vendor 5: WorkVerify Systems (Employment History)
(
  'a1b2c3d4-5555-4000-a000-000000000005',
  'WorkVerify Systems', 'WorkVerify Employment Solutions India Ltd',
  'verification_partner', 'Employment', 'active',
  '2025-02-01', 'Employment history verification, UAN lookup, and EPFO data services.',
  'Suresh Venkatesh', 'Integration Manager', 'suresh.v@workverify.in', '+91 54321 09876', '+91 54321 09877',
  'integration@workverify.in', '+91 1800 500 2345', 'https://www.workverify.in',
  '12th Floor, Raheja Towers', 'Anna Salai', 'Chennai', 'Tamil Nadu', 'India', '600002',
  'EFGHI5678J', '33EFGHI5678J1Z4', 'U66000TN2017PLC098765', false,
  '2025-02-01', '2027-01-31', true, 'verified', 'low',
  'net_45', 'INR', 'WorkVerify Employment Solutions', '70450067890123', 'UTIB0002345', 'Axis Bank',
  'accounts@workverify.in', 'Lakshmi Narayan',
  ARRAY['Employment History', 'UAN Lookup', 'EPFO Verification'],
  true, 'https://api.workverify.in/v1', 99.0, 400,
  'per_api', true, true,
  'Amit Patel', 'API Platform', false, ARRAY['employment', 'uan', 'epfo'], 'Employment verification partner.'
),
-- Vendor 6: AutoData Services (Vehicle / RC)
(
  'a1b2c3d4-6666-4000-a000-000000000006',
  'AutoData Services', 'AutoData Vehicle Information Services Pvt Ltd',
  'api_provider', 'Vehicle & Transport', 'active',
  '2024-08-15', 'Vehicle registration certificate (RC) verification — full and lite modes.',
  'Pooja Gupta', 'Account Manager', 'pooja.g@autodata.co.in', '+91 43210 98765', NULL,
  'help@autodata.co.in', '+91 1800 600 9876', 'https://www.autodata.co.in',
  '4th Floor, Unitech Cyber Park', 'Sector 39', 'Gurugram', 'Haryana', 'India', '122003',
  'FGHIJ6789K', '06FGHIJ6789K1Z7', 'U64200HR2016PTC078901', true,
  '2024-08-15', '2026-08-14', true, 'verified', 'low',
  'net_30', 'INR', 'AutoData Vehicle Info Svcs', '80560078901234', 'PUNB0123400', 'Punjab National Bank',
  'finance@autodata.co.in', 'Arjun Singh',
  ARRAY['RC Full', 'RC Lite', 'Vehicle Verification'],
  true, 'https://api.autodata.co.in/v1', 99.0, 500,
  'per_api', true, true,
  'Sneha Reddy', 'API Platform', false, ARRAY['vehicle', 'rc', 'transport'], 'Vehicle RC verification vendor.'
);


-- ============================================
-- APIS (28 APIs across 6 categories)
-- ============================================

INSERT INTO apis (
  id, vendor_id, api_name, api_display_name, api_category, api_subcategory, api_version,
  description, status, environment,
  public_endpoint_url, http_method, auth_type, timeout_ms, retry_policy, idempotency_supported,
  rate_limit_enabled, requests_per_minute, requests_per_hour, requests_per_day,
  burst_limit, concurrency_limit, throttling_strategy,
  pricing_model, cost_per_call, currency, minimum_billing_unit, vendor_cost, margin_percentage,
  is_billable, billing_category,
  expected_response_time_ms, sla_percentage, alert_threshold, circuit_breaker_enabled,
  health_check_url, is_critical,
  request_schema, response_schema, sample_request, sample_response,
  error_mapping_enabled, response_transformation_required,
  api_owner, product_owner, tags, remarks
) VALUES

-- ═══════════════════════════════════════
-- INDIVIDUAL IDENTIFICATION (6 APIs) → DigiVerify Solutions
-- ═══════════════════════════════════════

-- 1. Aadhaar Verification
(
  'b1b2c3d4-0001-4000-b000-000000000001',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'aadhaar-verify', 'Aadhar Verification', 'kyc', 'Individual Identification', 'v2.1',
  'Verifies Aadhaar number against UIDAI database. Returns demographic details and verification status.',
  'active', 'production',
  '/api/v2/aadhaar/verify', 'POST', 'api_key', 15000, '3 retries with exponential backoff', true,
  true, 500, 15000, 100000, 50, 20, 'sliding_window',
  'per_call', 2.50, 'INR', 100, 1.80, 28.0,
  true, 'KYC Services',
  800, 99.9, 5000, true, '/api/v2/health', true,
  '{"type":"object","required":["aadhaar_number","consent"],"properties":{"aadhaar_number":{"type":"string","pattern":"^[0-9]{12}$"},"consent":{"type":"boolean"}}}',
  '{"type":"object","properties":{"verified":{"type":"boolean"},"name":{"type":"string"},"dob":{"type":"string"},"gender":{"type":"string"},"address":{"type":"object"}}}',
  '{"aadhaar_number":"998877665544","consent":true}',
  '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['aadhaar', 'kyc', 'identity', 'critical'], 'Primary Aadhaar verification endpoint.'
),

-- 2. DigiLocker
(
  'b1b2c3d4-0002-4000-b000-000000000002',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'digilocker', 'DigiLocker', 'kyc', 'Individual Identification', 'v1.2',
  'Access and verify documents from DigiLocker. Supports Aadhaar, PAN, driving license, and other government-issued documents.',
  'active', 'production',
  '/api/v1/digilocker/fetch', 'POST', 'bearer_token', 20000, '2 retries', true,
  true, 300, 9000, 60000, 30, 15, 'sliding_window',
  'per_call', 3.00, 'INR', 50, 2.20, 26.7,
  true, 'KYC Services',
  1200, 99.5, 3000, true, '/api/v1/health', true,
  '{"type":"object","required":["aadhaar_number","document_type"],"properties":{"aadhaar_number":{"type":"string"},"document_type":{"type":"string","enum":["aadhaar","pan","driving_license","vehicle_rc"]}}}',
  '{"type":"object","properties":{"document_found":{"type":"boolean"},"document_data":{"type":"object"},"issuer":{"type":"string"}}}',
  '{"aadhaar_number":"998877665544","document_type":"pan"}',
  '{"document_found":true,"document_data":{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","dob":"15/05/1990"},"issuer":"Income Tax Department"}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['digilocker', 'kyc', 'documents'], 'DigiLocker document fetch and verify.'
),

-- 3. Driving License
(
  'b1b2c3d4-0003-4000-b000-000000000003',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'driving-license', 'Driving License', 'kyc', 'Individual Identification', 'v1.0',
  'Verifies driving license number and returns holder details including validity, vehicle classes, and issuing RTO.',
  'active', 'production',
  '/api/v1/dl/verify', 'POST', 'api_key', 15000, '2 retries', true,
  true, 400, 12000, 80000, 40, 20, 'sliding_window',
  'per_call', 2.00, 'INR', 100, 1.40, 30.0,
  true, 'KYC Services',
  900, 99.5, 4000, true, '/api/v1/health', false,
  '{"type":"object","required":["dl_number","dob"],"properties":{"dl_number":{"type":"string"},"dob":{"type":"string","format":"date"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"dob":{"type":"string"},"vehicle_classes":{"type":"array"},"validity":{"type":"object"}}}',
  '{"dl_number":"KA0120190001234","dob":"1990-05-15"}',
  '{"valid":true,"name":"Ramesh Kumar","dob":"1990-05-15","vehicle_classes":["LMV","MCWG"],"validity":{"from":"2019-03-01","to":"2039-02-28"},"issuing_rto":"KA01 - Bengaluru"}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['driving-license', 'kyc', 'identity'], 'Driving license verification via Vahan/Sarathi.'
),
-- 4. PAN Verification
(
  'b1b2c3d4-0004-4000-b000-000000000004',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'pan-verify', 'PAN Verification', 'kyc', 'Individual Identification', 'v1.5',
  'Validates PAN card number and returns holder name and status from Income Tax database.',
  'active', 'production',
  '/api/v1/pan/verify', 'POST', 'api_key', 10000, '2 retries', true,
  true, 600, 18000, 120000, 60, 25, 'sliding_window',
  'per_call', 1.50, 'INR', 100, 1.00, 33.3,
  true, 'KYC Services',
  600, 99.9, 3000, true, '/api/v1/health', true,
  '{"type":"object","required":["pan_number"],"properties":{"pan_number":{"type":"string","pattern":"^[A-Z]{5}[0-9]{4}[A-Z]$"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"pan_status":{"type":"string"}}}',
  '{"pan_number":"ABCDE1234F"}',
  '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['pan', 'kyc', 'identity'], 'Stable PAN verification endpoint.'
),

-- 5. Passport Verification
(
  'b1b2c3d4-0005-4000-b000-000000000005',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'passport-verify', 'Passport Verification', 'kyc', 'Individual Identification', 'v1.0',
  'Verifies Indian passport number and returns holder details, validity, and type of passport.',
  'active', 'production',
  '/api/v1/passport/verify', 'POST', 'api_key', 20000, '2 retries', false,
  true, 200, 6000, 40000, 25, 10, 'sliding_window',
  'per_call', 4.00, 'INR', 50, 3.00, 25.0,
  true, 'KYC Services',
  1500, 99.0, 2000, false, NULL, false,
  '{"type":"object","required":["passport_number","dob"],"properties":{"passport_number":{"type":"string"},"dob":{"type":"string","format":"date"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"passport_type":{"type":"string"},"nationality":{"type":"string"}}}',
  '{"passport_number":"A1234567","dob":"1990-05-15"}',
  '{"valid":true,"name":"Ramesh Kumar","passport_type":"P","nationality":"Indian","issue_date":"2020-01-15","expiry_date":"2030-01-14","place_of_issue":"Bengaluru"}',
  false, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['passport', 'kyc', 'identity'], 'Passport verification via MEA database.'
),
-- 6. Voter ID Verification
(
  'b1b2c3d4-0006-4000-b000-000000000006',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'voter-id-verify', 'Voter ID Verification', 'kyc', 'Individual Identification', 'v1.0',
  'Verifies voter ID (EPIC) number against Election Commission records.',
  'active', 'production',
  '/api/v1/voter-id/verify', 'POST', 'api_key', 20000, '2 retries', false,
  true, 200, 6000, 50000, 30, 10, 'hard_stop',
  'per_call', 3.00, 'INR', 50, 2.20, 26.7,
  true, 'KYC Services',
  1200, 99.0, 2000, false, NULL, false,
  '{"type":"object","required":["epic_number"],"properties":{"epic_number":{"type":"string"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"constituency":{"type":"string"}}}',
  '{"epic_number":"ABC1234567"}',
  '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}',
  false, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['voter-id', 'kyc', 'identity'], 'Voter ID verification via ECI.'
),

-- ═══════════════════════════════════════
-- BANKING AND FINANCE (6 APIs) → BankBridge Technologies
-- ═══════════════════════════════════════

-- 7. Bank A/C Verification
(
  'b1b2c3d4-0007-4000-b000-000000000007',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'bank-account-verify', 'Bank A/C Verification', 'bank_verification', 'Banking And Finance', 'v2.0',
  'Verifies bank account number and IFSC code. Returns account holder name and status.',
  'active', 'production',
  '/api/v2/bank/verify', 'POST', 'bearer_token', 20000, '3 retries with 2s delay', true,
  true, 300, 9000, 60000, 40, 15, 'queue',
  'per_call', 4.00, 'INR', 50, 3.00, 25.0,
  true, 'Bank Verification',
  1500, 99.5, 2000, true, '/api/v2/health', true,
  '{"type":"object","required":["account_number","ifsc"],"properties":{"account_number":{"type":"string"},"ifsc":{"type":"string"}}}',
  '{"type":"object","properties":{"verified":{"type":"boolean"},"account_holder_name":{"type":"string"},"account_status":{"type":"string"}}}',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234"}',
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}',
  true, true,
  'Sneha Reddy', 'Vikram Desai', ARRAY['bank', 'account', 'verification', 'critical'], 'Primary bank verification.'
),
-- 8. Bank Statement Analysis
(
  'b1b2c3d4-0008-4000-b000-000000000008',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'bank-statement-analysis', 'Bank Statement Analysis', 'bank_verification', 'Banking And Finance', 'v1.0',
  'AI-powered bank statement analysis. Extracts income, expenses, recurring transactions, and creditworthiness indicators.',
  'active', 'production',
  '/api/v1/bank-statement/analyze', 'POST', 'bearer_token', 60000, '1 retry', false,
  true, 100, 3000, 20000, 15, 5, 'queue',
  'per_call', 12.00, 'INR', 25, 9.00, 25.0,
  true, 'Bank Verification',
  5000, 98.5, 1000, false, NULL, false,
  '{"type":"object","required":["statement_pdf_base64"],"properties":{"statement_pdf_base64":{"type":"string"},"bank_name":{"type":"string"},"months":{"type":"integer"}}}',
  '{"type":"object","properties":{"monthly_income":{"type":"number"},"monthly_expenses":{"type":"number"},"avg_balance":{"type":"number"},"credit_score_indicator":{"type":"string"}}}',
  '{"statement_pdf_base64":"<base64>","bank_name":"HDFC","months":6}',
  '{"monthly_income":85000,"monthly_expenses":52000,"avg_balance":145000,"credit_score_indicator":"good","recurring_credits":3,"recurring_debits":8,"loan_emis_detected":2}',
  true, true,
  'Sneha Reddy', 'Vikram Desai', ARRAY['bank-statement', 'analysis', 'credit'], 'Heavy processing. Higher cost per call.'
),

-- 9. CKYC Verification
(
  'b1b2c3d4-0009-4000-b000-000000000009',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'ckyc-verify', 'CKYC Verification', 'bank_verification', 'Banking And Finance', 'v1.5',
  'Central KYC (CKYC) record lookup. Returns KYC status, identity details, and CKYC identifier.',
  'active', 'production',
  '/api/v1/ckyc/verify', 'POST', 'bearer_token', 15000, '2 retries', true,
  true, 400, 12000, 80000, 40, 20, 'sliding_window',
  'per_call', 3.50, 'INR', 100, 2.50, 28.6,
  true, 'Bank Verification',
  1000, 99.5, 3000, true, '/api/v1/health', true,
  '{"type":"object","required":["pan_number"],"properties":{"pan_number":{"type":"string"},"dob":{"type":"string"}}}',
  '{"type":"object","properties":{"ckyc_found":{"type":"boolean"},"ckyc_id":{"type":"string"},"kyc_status":{"type":"string"},"name":{"type":"string"}}}',
  '{"pan_number":"ABCDE1234F","dob":"1990-05-15"}',
  '{"ckyc_found":true,"ckyc_id":"50000012345","kyc_status":"Verified","name":"Ramesh Kumar","address":"42, MG Road, Bengaluru"}',
  true, false,
  'Sneha Reddy', 'Vikram Desai', ARRAY['ckyc', 'kyc', 'banking'], 'CKYC registry lookup.'
),
-- 10. CRIF Credit Report
(
  'b1b2c3d4-0010-4000-b000-000000000010',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'crif-credit-report', 'CRIF Credit Report', 'bank_verification', 'Banking And Finance', 'v2.0',
  'Fetches CRIF Highmark credit report. Returns credit score, active loans, payment history, and credit utilization.',
  'active', 'production',
  '/api/v2/crif/report', 'POST', 'bearer_token', 30000, '2 retries', true,
  true, 200, 6000, 40000, 25, 10, 'queue',
  'per_call', 15.00, 'INR', 25, 11.00, 26.7,
  true, 'Credit Services',
  3000, 99.0, 1500, true, '/api/v2/health', true,
  '{"type":"object","required":["pan_number","name","dob"],"properties":{"pan_number":{"type":"string"},"name":{"type":"string"},"dob":{"type":"string"}}}',
  '{"type":"object","properties":{"credit_score":{"type":"integer"},"score_range":{"type":"string"},"active_loans":{"type":"integer"},"total_outstanding":{"type":"number"}}}',
  '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","dob":"1990-05-15"}',
  '{"credit_score":742,"score_range":"Good","active_loans":2,"total_outstanding":450000,"payment_history":"98% on-time","credit_utilization":"32%"}',
  true, false,
  'Sneha Reddy', 'Vikram Desai', ARRAY['crif', 'credit', 'report', 'score'], 'CRIF Highmark credit bureau report.'
),

-- 11. Equifax Report
(
  'b1b2c3d4-0011-4000-b000-000000000011',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'equifax-report', 'Equifax Report', 'bank_verification', 'Banking And Finance', 'v1.0',
  'Fetches Equifax credit report with score, enquiry history, and account summary.',
  'active', 'production',
  '/api/v1/equifax/report', 'POST', 'bearer_token', 30000, '2 retries', true,
  true, 150, 4500, 30000, 20, 8, 'queue',
  'per_call', 18.00, 'INR', 25, 13.50, 25.0,
  true, 'Credit Services',
  3500, 99.0, 1000, true, '/api/v1/health', true,
  '{"type":"object","required":["pan_number","name"],"properties":{"pan_number":{"type":"string"},"name":{"type":"string"},"dob":{"type":"string"},"phone":{"type":"string"}}}',
  '{"type":"object","properties":{"credit_score":{"type":"integer"},"report_date":{"type":"string"},"accounts_summary":{"type":"object"},"enquiry_count":{"type":"integer"}}}',
  '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","dob":"1990-05-15","phone":"9876543210"}',
  '{"credit_score":735,"report_date":"2025-02-26","accounts_summary":{"total":5,"active":3,"closed":2,"overdue":0},"enquiry_count":4,"oldest_account":"2015-06-01"}',
  true, false,
  'Sneha Reddy', 'Vikram Desai', ARRAY['equifax', 'credit', 'report'], 'Equifax credit bureau integration.'
),
-- 12. Score Me Credit Report Analysis
(
  'b1b2c3d4-0012-4000-b000-000000000012',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'scoreme-analysis', 'Score Me Credit Report Analysis', 'bank_verification', 'Banking And Finance', 'v1.0',
  'AI-powered credit report analysis via ScoreMe. Provides affordability index, risk categorization, and lending recommendations.',
  'active', 'production',
  '/api/v1/scoreme/analyze', 'POST', 'bearer_token', 45000, '1 retry', false,
  true, 100, 3000, 20000, 15, 5, 'queue',
  'per_call', 10.00, 'INR', 25, 7.50, 25.0,
  true, 'Credit Services',
  4000, 98.5, 800, false, NULL, false,
  '{"type":"object","required":["credit_report_pdf"],"properties":{"credit_report_pdf":{"type":"string"},"report_type":{"type":"string","enum":["crif","equifax","cibil"]}}}',
  '{"type":"object","properties":{"affordability_index":{"type":"number"},"risk_category":{"type":"string"},"recommended_loan_amount":{"type":"number"}}}',
  '{"credit_report_pdf":"<base64>","report_type":"crif"}',
  '{"affordability_index":0.72,"risk_category":"Low Risk","recommended_loan_amount":500000,"monthly_emi_capacity":15000,"debt_to_income_ratio":0.28}',
  true, true,
  'Sneha Reddy', 'Vikram Desai', ARRAY['scoreme', 'credit', 'analysis', 'ai'], 'ScoreMe AI credit analysis.'
),

-- ═══════════════════════════════════════
-- BUSINESS IDENTIFICATION (8 APIs) → ComplianceHub India
-- ═══════════════════════════════════════

-- 13. CIN Verification
(
  'b1b2c3d4-0013-4000-b000-000000000013',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'cin-verify', 'CIN Verification', 'other', 'Business Identification', 'v1.0',
  'Verifies Corporate Identification Number (CIN) and returns company details from MCA registry.',
  'active', 'production',
  '/api/v1/cin/verify', 'POST', 'api_key', 15000, '2 retries', true,
  true, 300, 9000, 60000, 30, 15, 'sliding_window',
  'per_call', 3.00, 'INR', 50, 2.10, 30.0,
  true, 'Business Verification',
  1000, 99.5, 2000, true, '/api/v1/health', false,
  '{"type":"object","required":["cin"],"properties":{"cin":{"type":"string"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"company_name":{"type":"string"},"status":{"type":"string"},"incorporation_date":{"type":"string"}}}',
  '{"cin":"U72200HR2019PTC082345"}',
  '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd","status":"Active","incorporation_date":"2019-03-15","registered_office":"Gurugram, Haryana","authorized_capital":10000000}',
  true, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['cin', 'mca', 'company'], 'CIN verification via MCA.'
),
-- 14. Drug License
(
  'b1b2c3d4-0014-4000-b000-000000000014',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'drug-license', 'Drug License', 'other', 'Business Identification', 'v1.0',
  'Verifies drug license number issued by CDSCO/State Drug Controller.',
  'active', 'production',
  '/api/v1/drug-license/verify', 'POST', 'api_key', 20000, '2 retries', false,
  true, 150, 4500, 30000, 20, 8, 'sliding_window',
  'per_call', 5.00, 'INR', 25, 3.50, 30.0,
  true, 'Business Verification',
  1500, 99.0, 1000, false, NULL, false,
  '{"type":"object","required":["license_number"],"properties":{"license_number":{"type":"string"},"state":{"type":"string"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"firm_name":{"type":"string"},"license_type":{"type":"string"},"validity":{"type":"object"}}}',
  '{"license_number":"KA-BLR-2020-001234","state":"Karnataka"}',
  '{"valid":true,"firm_name":"MedPharm Distributors","license_type":"Wholesale","validity":{"from":"2020-01-01","to":"2025-12-31"},"drugs_category":"Schedule H"}',
  false, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['drug-license', 'pharma', 'business'], 'Drug license verification.'
),

-- 15. FSSAI Verification
(
  'b1b2c3d4-0015-4000-b000-000000000015',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'fssai-verify', 'FSSAI Verification', 'other', 'Business Identification', 'v1.0',
  'Verifies FSSAI food license number and returns business details and license validity.',
  'active', 'production',
  '/api/v1/fssai/verify', 'POST', 'api_key', 15000, '2 retries', false,
  true, 200, 6000, 40000, 25, 10, 'sliding_window',
  'per_call', 3.50, 'INR', 50, 2.50, 28.6,
  true, 'Business Verification',
  1200, 99.0, 1500, false, NULL, false,
  '{"type":"object","required":["fssai_number"],"properties":{"fssai_number":{"type":"string","pattern":"^[0-9]{14}$"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"company_name":{"type":"string"},"license_type":{"type":"string"},"expiry_date":{"type":"string"}}}',
  '{"fssai_number":"10020011000123"}',
  '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd","license_type":"State License","expiry_date":"2026-03-31","address":"Bengaluru, Karnataka"}',
  false, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['fssai', 'food', 'license', 'business'], 'FSSAI license verification.'
),
-- 16. GST Analysis
(
  'b1b2c3d4-0016-4000-b000-000000000016',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'gst-analysis', 'GST Analysis', 'other', 'Business Identification', 'v1.5',
  'Deep analysis of GST filing history. Returns filing compliance, turnover trends, and risk indicators.',
  'active', 'production',
  '/api/v1/gst/analyze', 'POST', 'api_key', 30000, '2 retries', false,
  true, 150, 4500, 30000, 20, 8, 'queue',
  'per_call', 8.00, 'INR', 25, 5.50, 31.3,
  true, 'Business Verification',
  2500, 99.0, 1000, false, NULL, false,
  '{"type":"object","required":["gstin"],"properties":{"gstin":{"type":"string"},"months":{"type":"integer","default":12}}}',
  '{"type":"object","properties":{"filing_compliance":{"type":"number"},"avg_monthly_turnover":{"type":"number"},"risk_score":{"type":"string"}}}',
  '{"gstin":"29BBCDE2345F1Z8","months":12}',
  '{"filing_compliance":95.8,"avg_monthly_turnover":2500000,"risk_score":"low","gstr1_filed":12,"gstr3b_filed":11,"late_filings":1,"annual_turnover":30000000}',
  true, true,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['gst', 'analysis', 'compliance'], 'GST filing analysis and risk scoring.'
),

-- 17. GST Verification
(
  'b1b2c3d4-0017-4000-b000-000000000017',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'gst-verify', 'GST Verification', 'other', 'Business Identification', 'v2.0',
  'Verifies GSTIN and returns taxpayer details, registration status, and business type.',
  'active', 'production',
  '/api/v2/gst/verify', 'POST', 'api_key', 10000, '2 retries', true,
  true, 500, 15000, 100000, 50, 25, 'sliding_window',
  'per_call', 2.00, 'INR', 100, 1.40, 30.0,
  true, 'Business Verification',
  700, 99.5, 3000, true, '/api/v2/health', false,
  '{"type":"object","required":["gstin"],"properties":{"gstin":{"type":"string","pattern":"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z][Z][0-9A-Z]$"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"trade_name":{"type":"string"},"legal_name":{"type":"string"},"status":{"type":"string"}}}',
  '{"gstin":"29BBCDE2345F1Z8"}',
  '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}',
  true, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['gst', 'gstin', 'verification'], 'GST number verification via GSTN.'
),
-- 18. ITR Analysis
(
  'b1b2c3d4-0018-4000-b000-000000000018',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'itr-analysis', 'ITR Analysis', 'other', 'Business Identification', 'v1.0',
  'Analyzes Income Tax Return data. Returns income summary, tax paid, and financial health indicators.',
  'active', 'production',
  '/api/v1/itr/analyze', 'POST', 'api_key', 30000, '1 retry', false,
  true, 100, 3000, 20000, 15, 5, 'queue',
  'per_call', 10.00, 'INR', 25, 7.00, 30.0,
  true, 'Business Verification',
  3000, 99.0, 800, false, NULL, false,
  '{"type":"object","required":["pan_number","assessment_year"],"properties":{"pan_number":{"type":"string"},"assessment_year":{"type":"string"}}}',
  '{"type":"object","properties":{"gross_income":{"type":"number"},"tax_paid":{"type":"number"},"itr_form":{"type":"string"},"filing_date":{"type":"string"}}}',
  '{"pan_number":"ABCDE1234F","assessment_year":"2024-25"}',
  '{"gross_income":1200000,"tax_paid":85000,"itr_form":"ITR-1","filing_date":"2024-07-28","refund_status":"Processed","total_deductions":150000}',
  true, true,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['itr', 'income-tax', 'analysis'], 'ITR data analysis.'
),

-- 19. MCA Analysis
(
  'b1b2c3d4-0019-4000-b000-000000000019',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'mca-analysis', 'MCA Analysis', 'other', 'Business Identification', 'v1.0',
  'Deep analysis of MCA (Ministry of Corporate Affairs) filings. Returns director details, charges, compliance history.',
  'active', 'production',
  '/api/v1/mca/analyze', 'POST', 'api_key', 30000, '2 retries', false,
  true, 150, 4500, 30000, 20, 8, 'queue',
  'per_call', 6.00, 'INR', 25, 4.20, 30.0,
  true, 'Business Verification',
  2000, 99.0, 1000, false, NULL, false,
  '{"type":"object","required":["cin"],"properties":{"cin":{"type":"string"}}}',
  '{"type":"object","properties":{"company_name":{"type":"string"},"directors":{"type":"array"},"charges":{"type":"integer"},"compliance_score":{"type":"number"}}}',
  '{"cin":"U72200HR2019PTC082345"}',
  '{"company_name":"DigiVerify Solutions Pvt Ltd","directors":[{"name":"Rajesh Sharma","din":"01234567","designation":"Director"},{"name":"Priya Mehta","din":"07654321","designation":"Director"}],"charges":0,"compliance_score":98.5,"annual_filings_up_to_date":true}',
  true, true,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['mca', 'company', 'directors', 'analysis'], 'MCA deep analysis.'
),
-- 20. Udyam Verification
(
  'b1b2c3d4-0020-4000-b000-000000000020',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'udyam-verify', 'Udyam Verification', 'other', 'Business Identification', 'v1.0',
  'Verifies Udyam registration number for MSME enterprises. Returns enterprise details and classification.',
  'active', 'production',
  '/api/v1/udyam/verify', 'POST', 'api_key', 15000, '2 retries', true,
  true, 300, 9000, 60000, 30, 15, 'sliding_window',
  'per_call', 2.50, 'INR', 50, 1.75, 30.0,
  true, 'Business Verification',
  1000, 99.0, 2000, false, NULL, false,
  '{"type":"object","required":["udyam_number"],"properties":{"udyam_number":{"type":"string","pattern":"^UDYAM-[A-Z]{2}-[0-9]{2}-[0-9]{7}$"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"enterprise_name":{"type":"string"},"classification":{"type":"string"},"activity_type":{"type":"string"}}}',
  '{"udyam_number":"UDYAM-KA-01-0012345"}',
  '{"valid":true,"enterprise_name":"TechSoft Solutions","classification":"Micro","activity_type":"Services","date_of_registration":"2021-04-15","district":"Bengaluru Urban"}',
  false, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['udyam', 'msme', 'business'], 'Udyam MSME verification.'
),

-- ═══════════════════════════════════════
-- EMPLOYMENT HISTORY (2 APIs) → WorkVerify Systems
-- ═══════════════════════════════════════

-- 21. Employment History
(
  'b1b2c3d4-0021-4000-b000-000000000021',
  'a1b2c3d4-5555-4000-a000-000000000005',
  'employment-history', 'Employment History', 'other', 'Employment History', 'v1.0',
  'Fetches employment history from EPFO records. Returns employer details, tenure, and contribution history.',
  'active', 'production',
  '/api/v1/employment/history', 'POST', 'bearer_token', 30000, '2 retries', false,
  true, 200, 6000, 40000, 25, 10, 'queue',
  'per_call', 6.00, 'INR', 50, 4.20, 30.0,
  true, 'Employment Services',
  2500, 99.0, 1500, false, NULL, false,
  '{"type":"object","required":["uan"],"properties":{"uan":{"type":"string","pattern":"^[0-9]{12}$"}}}',
  '{"type":"object","properties":{"uan":{"type":"string"},"member_name":{"type":"string"},"employers":{"type":"array"},"total_service_years":{"type":"number"}}}',
  '{"uan":"100012345678"}',
  '{"uan":"100012345678","member_name":"Ramesh Kumar","employers":[{"name":"TCS","from":"2015-06-01","to":"2019-12-31"},{"name":"Infosys","from":"2020-01-15","to":"present"}],"total_service_years":9.7,"last_contribution":"2025-01-15"}',
  true, false,
  'Amit Patel', 'Suresh Venkatesh', ARRAY['employment', 'epfo', 'history'], 'Employment history via EPFO.'
),
-- 22. Find UAN
(
  'b1b2c3d4-0022-4000-b000-000000000022',
  'a1b2c3d4-5555-4000-a000-000000000005',
  'find-uan', 'Find UAN', 'other', 'Employment History', 'v1.0',
  'Looks up Universal Account Number (UAN) using PAN, Aadhaar, or member ID.',
  'active', 'production',
  '/api/v1/uan/find', 'POST', 'bearer_token', 15000, '2 retries', true,
  true, 300, 9000, 60000, 30, 15, 'sliding_window',
  'per_call', 3.00, 'INR', 50, 2.10, 30.0,
  true, 'Employment Services',
  1200, 99.0, 2000, false, NULL, false,
  '{"type":"object","properties":{"pan_number":{"type":"string"},"aadhaar_number":{"type":"string"},"member_id":{"type":"string"}}}',
  '{"type":"object","properties":{"uan_found":{"type":"boolean"},"uan":{"type":"string"},"member_name":{"type":"string"},"establishment":{"type":"string"}}}',
  '{"pan_number":"ABCDE1234F"}',
  '{"uan_found":true,"uan":"100012345678","member_name":"Ramesh Kumar","establishment":"Infosys BPO Ltd","date_of_joining":"2020-01-15"}',
  false, false,
  'Amit Patel', 'Suresh Venkatesh', ARRAY['uan', 'epfo', 'lookup'], 'UAN lookup service.'
),

-- ═══════════════════════════════════════
-- OCR (2 APIs) → DocuScan AI
-- ═══════════════════════════════════════

-- 23. PAN OCR
(
  'b1b2c3d4-0023-4000-b000-000000000023',
  'a1b2c3d4-3333-4000-a000-000000000003',
  'pan-ocr', 'PAN OCR', 'document_verification', 'OCR', 'v1.3',
  'Extracts PAN card details from image using AI-powered OCR. Returns PAN number, name, DOB, and father name.',
  'active', 'production',
  '/api/v1/ocr/pan', 'POST', 'bearer_token', 30000, '2 retries', false,
  true, 200, 6000, 40000, 25, 10, 'queue',
  'per_call', 5.00, 'INR', 50, 3.50, 30.0,
  true, 'OCR Services',
  2000, 99.0, 1500, false, '/api/v1/health', false,
  '{"type":"object","required":["image_base64"],"properties":{"image_base64":{"type":"string"},"image_format":{"type":"string","enum":["jpeg","png","pdf"]}}}',
  '{"type":"object","properties":{"pan_number":{"type":"string"},"name":{"type":"string"},"father_name":{"type":"string"},"dob":{"type":"string"},"confidence_score":{"type":"number"}}}',
  '{"image_base64":"<base64_encoded_pan_image>","image_format":"jpeg"}',
  '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990","confidence_score":0.97}',
  true, false,
  'Amit Patel', 'Karthik Nair', ARRAY['pan', 'ocr', 'extraction'], 'PAN card OCR extraction.'
),

-- ═══════════════════════════════════════
-- OTHER (4 APIs) → AutoData Services + DocuScan AI
-- ═══════════════════════════════════════

-- 24. RC Full
(
  'b1b2c3d4-0024-4000-b000-000000000024',
  'a1b2c3d4-6666-4000-a000-000000000006',
  'rc-full', 'RC Full', 'other', 'Other', 'v1.0',
  'Full vehicle RC (Registration Certificate) verification. Returns complete vehicle and owner details.',
  'active', 'production',
  '/api/v1/rc/full', 'POST', 'api_key', 15000, '2 retries', true,
  true, 300, 9000, 60000, 30, 15, 'sliding_window',
  'per_call', 4.00, 'INR', 50, 2.80, 30.0,
  true, 'Vehicle Services',
  1200, 99.0, 2000, true, '/api/v1/health', false,
  '{"type":"object","required":["registration_number"],"properties":{"registration_number":{"type":"string"}}}',
  '{"type":"object","properties":{"owner_name":{"type":"string"},"vehicle_class":{"type":"string"},"fuel_type":{"type":"string"},"maker_model":{"type":"string"},"registration_date":{"type":"string"},"insurance_valid_till":{"type":"string"},"fitness_valid_till":{"type":"string"}}}',
  '{"registration_number":"KA01AB1234"}',
  '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","fitness_valid_till":"2035-03-14","chassis_number":"MA3FJEB1S00123456","engine_number":"K12MN1234567","color":"White","rto":"KA01 - Bengaluru"}',
  true, false,
  'Sneha Reddy', 'Arjun Singh', ARRAY['rc', 'vehicle', 'registration', 'full'], 'Full RC verification via Vahan.'
),
-- 25. RC Lite
(
  'b1b2c3d4-0025-4000-b000-000000000025',
  'a1b2c3d4-6666-4000-a000-000000000006',
  'rc-lite', 'RC Lite', 'other', 'Other', 'v1.0',
  'Lite RC verification. Returns basic vehicle details — owner name, vehicle class, and registration status.',
  'active', 'production',
  '/api/v1/rc/lite', 'POST', 'api_key', 10000, '2 retries', true,
  true, 500, 15000, 100000, 50, 25, 'sliding_window',
  'per_call', 1.50, 'INR', 100, 1.00, 33.3,
  true, 'Vehicle Services',
  600, 99.5, 3000, true, '/api/v1/health', false,
  '{"type":"object","required":["registration_number"],"properties":{"registration_number":{"type":"string"}}}',
  '{"type":"object","properties":{"owner_name":{"type":"string"},"vehicle_class":{"type":"string"},"registration_status":{"type":"string"}}}',
  '{"registration_number":"KA01AB1234"}',
  '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","registration_status":"Active","maker":"Maruti","fuel_type":"Petrol"}',
  false, false,
  'Sneha Reddy', 'Arjun Singh', ARRAY['rc', 'vehicle', 'lite'], 'Lite RC — faster, cheaper, fewer fields.'
);


-- ============================================
-- CANVAS FLOWS, SIMULATED RESPONSES, NODE EXECUTION DATA
-- ============================================
-- Moved to seed_flows_all.sql (all 25 APIs)
-- Run seed_flows_all.sql after this file
-- ============================================


-- ============================================
-- SEED COMPLETE
-- ============================================
-- Summary:
--   6 Vendors
--   25 APIs across 6 subcategories
--   Canvas flows → see seed_flows_all.sql
-- ============================================
