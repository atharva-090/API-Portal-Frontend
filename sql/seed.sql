-- ============================================
-- FINCO API Portal — Seed Data Script
-- ============================================
-- Instructions:
--   1. Make sure you've already run init.sql
--   2. Open pgAdmin → Query Tool on "finco" database
--   3. Paste this entire script and run it
-- ============================================

-- Clear existing data (in correct order due to FK constraints)
TRUNCATE simulated_responses, api_flows, apis, vendors CASCADE;

-- ============================================
-- VENDORS (6 realistic Indian fintech vendors)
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
-- Vendor 1: DigiVerify Solutions (KYC provider)
(
  'a1b2c3d4-1111-4000-a000-000000000001',
  'DigiVerify Solutions', 'DigiVerify Solutions Private Limited',
  'api_provider', 'Identity Verification', 'active',
  '2024-03-15', 'Leading KYC and identity verification provider offering Aadhaar, PAN, and voter ID verification APIs with 99.9% uptime SLA.',
  'Rajesh Sharma', 'VP Engineering', 'rajesh.sharma@digiverify.in', '+91 98765 43210', '+91 98765 43211',
  'support@digiverify.in', '+91 1800 123 4567', 'https://www.digiverify.in',
  '14th Floor, Tower B, Cyber City', 'DLF Phase 2', 'Gurugram', 'Haryana', 'India', '122002',
  'AABCD1234E', '06AABCD1234E1Z5', 'U72200HR2019PTC082345', false,
  '2024-03-15', '2026-03-14', true, 'verified', 'low',
  'net_30', 'INR', 'DigiVerify Solutions Pvt Ltd', '50200012345678', 'HDFC0001234', 'HDFC Bank',
  'billing@digiverify.in', 'Priya Mehta',
  ARRAY['KYC Verification', 'Aadhaar Verification', 'PAN Verification', 'Voter ID Check', 'Face Match'],
  true, 'https://api.digiverify.in/v1', 99.9, 1000,
  'per_api', true, true,
  'Amit Patel', 'API Platform', true, ARRAY['kyc', 'identity', 'critical', 'tier-1'], 'Primary KYC vendor. Excellent response times and support.'
),

-- Vendor 2: BankBridge Technologies (Bank verification)
(
  'a1b2c3d4-2222-4000-a000-000000000002',
  'BankBridge Technologies', 'BankBridge Technologies India Pvt Ltd',
  'verification_partner', 'Banking & Financial', 'active',
  '2024-06-01', 'Specializes in bank account verification, penny drop validation, and IFSC lookup services for fintech platforms.',
  'Ananya Krishnan', 'Director of Partnerships', 'ananya.k@bankbridge.co.in', '+91 87654 32109', NULL,
  'tech-support@bankbridge.co.in', '+91 1800 200 3456', 'https://www.bankbridge.co.in',
  '501, Prestige Meridian', 'MG Road', 'Bengaluru', 'Karnataka', 'India', '560001',
  'BBCDE2345F', '29BBCDE2345F1Z8', 'U65999KA2020PTC134567', true,
  '2024-06-01', '2025-12-31', true, 'verified', 'low',
  'net_30', 'INR', 'BankBridge Technologies India', '91020034567890', 'ICIC0001234', 'ICICI Bank',
  'accounts@bankbridge.co.in', 'Vikram Desai',
  ARRAY['Bank Account Verification', 'Penny Drop', 'IFSC Lookup', 'UPI Validation'],
  true, 'https://api.bankbridge.co.in/v2', 99.5, 500,
  'per_api', true, true,
  'Sneha Reddy', 'API Platform', true, ARRAY['banking', 'verification', 'penny-drop', 'tier-1'], 'Reliable bank verification partner. Good SLA adherence.'
),

-- Vendor 3: DocuScan AI (Document verification)
(
  'a1b2c3d4-3333-4000-a000-000000000003',
  'DocuScan AI', 'DocuScan Artificial Intelligence Labs Pvt Ltd',
  'technology_vendor', 'Document Processing', 'active',
  '2024-09-10', 'AI-powered document verification and OCR extraction service. Supports Aadhaar, PAN card, driving license, passport, and utility bills.',
  'Karthik Nair', 'CTO', 'karthik@docuscan.ai', '+91 76543 21098', '+91 76543 21099',
  'developers@docuscan.ai', '+91 1800 300 7890', 'https://www.docuscan.ai',
  '3rd Floor, Wework Galaxy', 'Residency Road', 'Bengaluru', 'Karnataka', 'India', '560025',
  'CDEFG3456H', '29CDEFG3456H1Z2', 'U72900KA2021PTC156789', false,
  '2024-09-10', '2025-09-09', true, 'verified', 'medium',
  'net_45', 'INR', 'DocuScan AI Labs Pvt Ltd', '60230045678901', 'SBIN0005678', 'State Bank of India',
  'finance@docuscan.ai', 'Meera Iyer',
  ARRAY['Document OCR', 'ID Verification', 'Face Liveness', 'Address Extraction'],
  true, 'https://api.docuscan.ai/v1', 99.0, 300,
  'volume_based', true, false,
  'Amit Patel', 'API Platform', false, ARRAY['document', 'ocr', 'ai', 'verification'], 'Good OCR accuracy. Production access pending final security review.'
),

-- Vendor 4: FraudShield India (Fraud detection)
(
  'a1b2c3d4-4444-4000-a000-000000000004',
  'FraudShield India', 'FraudShield Cybersecurity Solutions Pvt Ltd',
  'api_provider', 'Fraud & Risk', 'active',
  '2024-01-20', 'Real-time fraud detection and risk scoring engine. Provides device fingerprinting, IP intelligence, and transaction risk analysis.',
  'Deepak Malhotra', 'Head of Sales', 'deepak.m@fraudshield.in', '+91 65432 10987', NULL,
  'support@fraudshield.in', '+91 1800 400 5678', 'https://www.fraudshield.in',
  '8th Floor, One BKC', 'Bandra Kurla Complex', 'Mumbai', 'Maharashtra', 'India', '400051',
  'DEFGH4567I', '27DEFGH4567I1Z9', 'U74999MH2018PTC312345', false,
  '2024-01-20', '2026-01-19', true, 'verified', 'low',
  'net_30', 'INR', 'FraudShield Cybersecurity', '40340056789012', 'KKBK0000123', 'Kotak Mahindra Bank',
  'billing@fraudshield.in', 'Ritu Agarwal',
  ARRAY['Fraud Detection', 'Risk Scoring', 'Device Fingerprint', 'IP Intelligence', 'Transaction Monitoring'],
  true, 'https://api.fraudshield.in/v3', 99.95, 2000,
  'subscription', true, true,
  'Sneha Reddy', 'Risk & Compliance', true, ARRAY['fraud', 'risk', 'security', 'critical', 'tier-1'], 'Mission-critical fraud vendor. 24/7 support included in subscription.'
),

-- Vendor 5: PayRoute Systems (Payment gateway)
(
  'a1b2c3d4-5555-4000-a000-000000000005',
  'PayRoute Systems', 'PayRoute Payment Systems India Ltd',
  'api_provider', 'Payments', 'onboarding',
  '2025-02-01', 'Payment orchestration platform supporting UPI, NEFT, IMPS, and card payments. Currently in sandbox integration phase.',
  'Suresh Venkatesh', 'Integration Manager', 'suresh.v@payroute.in', '+91 54321 09876', '+91 54321 09877',
  'integration@payroute.in', '+91 1800 500 2345', 'https://www.payroute.in',
  '12th Floor, Raheja Towers', 'Anna Salai', 'Chennai', 'Tamil Nadu', 'India', '600002',
  'EFGHI5678J', '33EFGHI5678J1Z4', 'U66000TN2017PLC098765', false,
  '2025-02-01', '2027-01-31', false, 'pending', 'medium',
  'net_45', 'INR', 'PayRoute Payment Systems', '70450067890123', 'UTIB0002345', 'Axis Bank',
  'accounts@payroute.in', 'Lakshmi Narayan',
  ARRAY['UPI Payments', 'NEFT Transfer', 'IMPS Transfer', 'Card Processing'],
  true, 'https://sandbox.payroute.in/v1', 99.5, 800,
  'per_api', true, false,
  'Amit Patel', 'Payments', false, ARRAY['payments', 'upi', 'neft', 'onboarding'], 'Onboarding in progress. Sandbox integration started. NDA pending legal review.'
),

-- Vendor 6: TeleComm Verify (Telecom verification — inactive)
(
  'a1b2c3d4-6666-4000-a000-000000000006',
  'TeleComm Verify', 'TeleComm Verification Services Pvt Ltd',
  'verification_partner', 'Telecom', 'inactive',
  '2023-08-15', 'Mobile number verification and telecom data provider. Contract expired, under renewal discussion.',
  'Pooja Gupta', 'Account Manager', 'pooja.g@telecommverify.com', '+91 43210 98765', NULL,
  'help@telecommverify.com', '+91 1800 600 9876', 'https://www.telecommverify.com',
  '4th Floor, Unitech Cyber Park', 'Sector 39', 'Gurugram', 'Haryana', 'India', '122003',
  'FGHIJ6789K', '06FGHIJ6789K1Z7', 'U64200HR2016PTC078901', true,
  '2023-08-15', '2025-01-31', true, 'expired', 'high',
  'net_30', 'INR', 'TeleComm Verification Svcs', '80560078901234', 'PUNB0123400', 'Punjab National Bank',
  'finance@telecommverify.com', 'Arjun Singh',
  ARRAY['Mobile Verification', 'Telecom Data', 'Number Portability Check'],
  true, 'https://api.telecommverify.com/v1', 98.0, 200,
  'per_api', false, false,
  'Sneha Reddy', 'API Platform', false, ARRAY['telecom', 'mobile', 'inactive'], 'Contract expired Jan 2025. Renewal under discussion. High risk due to data handling concerns.'
);


-- ============================================
-- APIS (13 APIs across the vendors)
-- ============================================

INSERT INTO apis (
  id, vendor_id, api_name, api_display_name, api_category, api_version,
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

-- === DigiVerify Solutions APIs ===

-- API 1: Aadhaar Verification
(
  'b1b2c3d4-0001-4000-b000-000000000001',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'aadhaar-verify', 'Aadhaar Verification', 'kyc', 'v2.1',
  'Verifies Aadhaar number against UIDAI database. Returns demographic details and verification status.',
  'active', 'production',
  '/api/v2/aadhaar/verify', 'POST', 'api_key', 15000, '3 retries with exponential backoff', true,
  true, 500, 15000, 100000, 50, 20, 'sliding_window',
  'per_call', 2.50, 'INR', 100, 1.80, 28.0,
  true, 'KYC Services',
  800, 99.9, 5000, true,
  '/api/v2/health', true,
  '{"type":"object","required":["aadhaar_number","consent"],"properties":{"aadhaar_number":{"type":"string","pattern":"^[0-9]{12}$"},"consent":{"type":"boolean"}}}',
  '{"type":"object","properties":{"verified":{"type":"boolean"},"name":{"type":"string"},"dob":{"type":"string"},"gender":{"type":"string"},"address":{"type":"object"}}}',
  '{"aadhaar_number":"998877665544","consent":true}',
  '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":{"house":"42","street":"MG Road","city":"Bengaluru","state":"Karnataka","pincode":"560001"}}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['aadhaar', 'kyc', 'identity', 'critical'], 'Primary Aadhaar verification endpoint. High priority.'
),

-- API 2: PAN Verification
(
  'b1b2c3d4-0002-4000-b000-000000000002',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'pan-verify', 'PAN Card Verification', 'kyc', 'v1.5',
  'Validates PAN card number and returns holder name and status from Income Tax database.',
  'active', 'production',
  '/api/v1/pan/verify', 'POST', 'api_key', 10000, '2 retries', true,
  true, 600, 18000, 120000, 60, 25, 'sliding_window',
  'per_call', 1.50, 'INR', 100, 1.00, 33.3,
  true, 'KYC Services',
  600, 99.9, 3000, true,
  '/api/v1/health', true,
  '{"type":"object","required":["pan_number"],"properties":{"pan_number":{"type":"string","pattern":"^[A-Z]{5}[0-9]{4}[A-Z]$"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"pan_status":{"type":"string"}}}',
  '{"pan_number":"ABCDE1234F"}',
  '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}',
  true, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['pan', 'kyc', 'identity'], 'Stable endpoint. Good response times.'
),

-- API 3: Voter ID Verification
(
  'b1b2c3d4-0003-4000-b000-000000000003',
  'a1b2c3d4-1111-4000-a000-000000000001',
  'voter-id-verify', 'Voter ID Verification', 'kyc', 'v1.0',
  'Verifies voter ID (EPIC) number against Election Commission records.',
  'active', 'sandbox',
  '/api/v1/voter-id/verify', 'POST', 'api_key', 20000, '2 retries', false,
  true, 200, 6000, 50000, 30, 10, 'hard_stop',
  'per_call', 3.00, 'INR', 50, 2.20, 26.7,
  true, 'KYC Services',
  1200, 99.0, 2000, false,
  NULL, false,
  '{"type":"object","required":["epic_number"],"properties":{"epic_number":{"type":"string"}}}',
  '{"type":"object","properties":{"valid":{"type":"boolean"},"name":{"type":"string"},"constituency":{"type":"string"}}}',
  '{"epic_number":"ABC1234567"}',
  '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}',
  false, false,
  'Amit Patel', 'Sneha Reddy', ARRAY['voter-id', 'kyc', 'identity'], 'Sandbox only. Production access pending government API approval.'
),

-- === BankBridge Technologies APIs ===

-- API 4: Bank Account Verification
(
  'b1b2c3d4-0004-4000-b000-000000000004',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'bank-account-verify', 'Bank Account Verification', 'bank_verification', 'v2.0',
  'Verifies bank account number and IFSC code combination. Returns account holder name and account status.',
  'active', 'production',
  '/api/v2/bank/verify', 'POST', 'bearer_token', 20000, '3 retries with 2s delay', true,
  true, 300, 9000, 60000, 40, 15, 'queue',
  'per_call', 4.00, 'INR', 50, 3.00, 25.0,
  true, 'Bank Verification',
  1500, 99.5, 2000, true,
  '/api/v2/health', true,
  '{"type":"object","required":["account_number","ifsc"],"properties":{"account_number":{"type":"string"},"ifsc":{"type":"string","pattern":"^[A-Z]{4}0[A-Z0-9]{6}$"}}}',
  '{"type":"object","properties":{"verified":{"type":"boolean"},"account_holder_name":{"type":"string"},"account_status":{"type":"string"},"bank_name":{"type":"string"}}}',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234"}',
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}',
  true, true,
  'Sneha Reddy', 'Vikram Desai', ARRAY['bank', 'account', 'verification', 'critical'], 'Primary bank verification. Penny drop fallback available.'
),

-- API 5: Penny Drop Verification
(
  'b1b2c3d4-0005-4000-b000-000000000005',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'penny-drop', 'Penny Drop Verification', 'bank_verification', 'v1.2',
  'Performs a ₹1 credit to verify bank account ownership. Returns transaction reference and account holder name.',
  'active', 'production',
  '/api/v1/penny-drop', 'POST', 'bearer_token', 30000, '1 retry', true,
  true, 100, 3000, 20000, 15, 5, 'hard_stop',
  'per_call', 8.00, 'INR', 25, 6.50, 18.75,
  true, 'Bank Verification',
  3000, 99.0, 1000, true,
  '/api/v1/health', true,
  '{"type":"object","required":["account_number","ifsc","account_holder_name"],"properties":{"account_number":{"type":"string"},"ifsc":{"type":"string"},"account_holder_name":{"type":"string"}}}',
  '{"type":"object","properties":{"success":{"type":"boolean"},"transaction_ref":{"type":"string"},"name_match":{"type":"boolean"},"registered_name":{"type":"string"}}}',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234","account_holder_name":"Ramesh Kumar"}',
  '{"success":true,"transaction_ref":"PD20250226143022","name_match":true,"registered_name":"RAMESH KUMAR","amount_credited":1.00}',
  true, true,
  'Sneha Reddy', 'Vikram Desai', ARRAY['penny-drop', 'bank', 'verification'], 'Higher cost but more reliable than account verify alone.'
),

-- API 6: IFSC Lookup
(
  'b1b2c3d4-0006-4000-b000-000000000006',
  'a1b2c3d4-2222-4000-a000-000000000002',
  'ifsc-lookup', 'IFSC Code Lookup', 'bank_verification', 'v1.0',
  'Returns bank and branch details for a given IFSC code.',
  'active', 'production',
  '/api/v1/ifsc/lookup', 'GET', 'api_key', 5000, 'No retry', false,
  true, 1000, 30000, 200000, 100, 50, 'sliding_window',
  'free', 0, 'INR', NULL, 0, 0,
  false, NULL,
  200, 99.9, 10000, false,
  NULL, false,
  '{"type":"object","required":["ifsc"],"properties":{"ifsc":{"type":"string"}}}',
  '{"type":"object","properties":{"bank":{"type":"string"},"branch":{"type":"string"},"city":{"type":"string"},"state":{"type":"string"},"address":{"type":"string"}}}',
  '{"ifsc":"HDFC0001234"}',
  '{"bank":"HDFC Bank","branch":"Cyber City","city":"Gurugram","state":"Haryana","address":"Ground Floor, DLF Cyber City, Phase 2, Gurugram 122002","micr":"110240123"}',
  false, false,
  'Sneha Reddy', 'Vikram Desai', ARRAY['ifsc', 'bank', 'lookup', 'free'], 'Free tier API. No billing.'
),

-- === DocuScan AI APIs ===

-- API 7: Document OCR
(
  'b1b2c3d4-0007-4000-b000-000000000007',
  'a1b2c3d4-3333-4000-a000-000000000003',
  'document-ocr', 'Document OCR Extraction', 'document_verification', 'v1.3',
  'Extracts text and structured data from uploaded identity documents using AI-powered OCR.',
  'active', 'sandbox',
  '/api/v1/ocr/extract', 'POST', 'bearer_token', 45000, '2 retries', false,
  true, 100, 3000, 25000, 20, 10, 'queue',
  'tiered', 5.00, 'INR', 100, 3.50, 30.0,
  true, 'Document Services',
  2500, 99.0, 1500, false,
  '/api/v1/health', false,
  '{"type":"object","required":["document_type","image_base64"],"properties":{"document_type":{"type":"string","enum":["aadhaar","pan","driving_license","passport"]},"image_base64":{"type":"string"}}}',
  '{"type":"object","properties":{"extracted_data":{"type":"object"},"confidence_score":{"type":"number"},"document_type":{"type":"string"}}}',
  '{"document_type":"pan","image_base64":"<base64_encoded_image>"}',
  '{"extracted_data":{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990"},"confidence_score":0.96,"document_type":"pan"}',
  true, true,
  'Amit Patel', 'Karthik Nair', ARRAY['ocr', 'document', 'ai', 'extraction'], 'Sandbox testing in progress. Accuracy above 95% for PAN and Aadhaar.'
),

-- API 8: Face Liveness Check
(
  'b1b2c3d4-0008-4000-b000-000000000008',
  'a1b2c3d4-3333-4000-a000-000000000003',
  'face-liveness', 'Face Liveness Detection', 'kyc', 'v1.0',
  'Detects whether a face in an image is from a live person or a spoofed source (photo/video).',
  'draft', 'sandbox',
  '/api/v1/face/liveness', 'POST', 'bearer_token', 30000, '1 retry', false,
  true, 50, 1500, 10000, 10, 5, 'hard_stop',
  'per_call', 7.00, 'INR', 50, 5.00, 28.6,
  true, 'Document Services',
  3000, 98.5, 500, false,
  NULL, false,
  '{"type":"object","required":["image_base64"],"properties":{"image_base64":{"type":"string"},"threshold":{"type":"number","default":0.85}}}',
  '{"type":"object","properties":{"is_live":{"type":"boolean"},"confidence":{"type":"number"},"spoof_type":{"type":"string"}}}',
  '{"image_base64":"<base64_encoded_face>","threshold":0.85}',
  '{"is_live":true,"confidence":0.94,"spoof_type":"none","face_detected":true}',
  false, false,
  'Amit Patel', 'Karthik Nair', ARRAY['face', 'liveness', 'biometric', 'draft'], 'Still in draft. Accuracy needs improvement for low-light conditions.'
),

-- === FraudShield India APIs ===

-- API 9: Transaction Risk Score
(
  'b1b2c3d4-0009-4000-b000-000000000009',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'transaction-risk', 'Transaction Risk Scoring', 'fraud', 'v3.2',
  'Real-time risk scoring for financial transactions. Returns risk score (0-100), risk level, and recommended action.',
  'active', 'production',
  '/api/v3/risk/score', 'POST', 'bearer_token', 5000, '1 retry with 500ms delay', true,
  true, 2000, 60000, 500000, 200, 100, 'sliding_window',
  'subscription', 0, 'INR', NULL, NULL, NULL,
  false, NULL,
  300, 99.95, 20000, true,
  '/api/v3/health', true,
  '{"type":"object","required":["transaction_id","amount","customer_id"],"properties":{"transaction_id":{"type":"string"},"amount":{"type":"number"},"customer_id":{"type":"string"},"ip_address":{"type":"string"},"device_id":{"type":"string"}}}',
  '{"type":"object","properties":{"risk_score":{"type":"integer"},"risk_level":{"type":"string","enum":["low","medium","high","critical"]},"recommended_action":{"type":"string"},"flags":{"type":"array"}}}',
  '{"transaction_id":"TXN20250226001","amount":25000,"customer_id":"CUST001","ip_address":"103.21.58.193","device_id":"DEV_ABC123"}',
  '{"risk_score":23,"risk_level":"low","recommended_action":"allow","flags":[],"processing_time_ms":45}',
  true, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['fraud', 'risk', 'transaction', 'critical', 'real-time'], 'Mission-critical. Sub-100ms response required. Subscription covers unlimited calls.'
),

-- API 10: Device Fingerprint
(
  'b1b2c3d4-0010-4000-b000-000000000010',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'device-fingerprint', 'Device Fingerprinting', 'fraud', 'v2.0',
  'Generates and validates device fingerprints for fraud prevention. Tracks device reputation across sessions.',
  'active', 'production',
  '/api/v2/device/fingerprint', 'POST', 'bearer_token', 8000, '2 retries', true,
  true, 1000, 30000, 250000, 100, 50, 'sliding_window',
  'subscription', 0, 'INR', NULL, NULL, NULL,
  false, NULL,
  500, 99.9, 10000, true,
  '/api/v2/health', true,
  '{"type":"object","required":["device_data"],"properties":{"device_data":{"type":"object","properties":{"user_agent":{"type":"string"},"screen_resolution":{"type":"string"},"timezone":{"type":"string"},"language":{"type":"string"}}}}}',
  '{"type":"object","properties":{"device_id":{"type":"string"},"is_known":{"type":"boolean"},"reputation_score":{"type":"integer"},"risk_flags":{"type":"array"}}}',
  '{"device_data":{"user_agent":"Mozilla/5.0 Chrome/120","screen_resolution":"1920x1080","timezone":"Asia/Kolkata","language":"en-IN"}}',
  '{"device_id":"DFP_7a8b9c0d","is_known":true,"reputation_score":85,"risk_flags":[],"first_seen":"2024-11-15T10:30:00Z","last_seen":"2025-02-26T14:00:00Z"}',
  true, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['device', 'fingerprint', 'fraud', 'security'], 'Part of FraudShield subscription bundle.'
),

-- API 11: IP Intelligence
(
  'b1b2c3d4-0011-4000-b000-000000000011',
  'a1b2c3d4-4444-4000-a000-000000000004',
  'ip-intelligence', 'IP Intelligence Lookup', 'fraud', 'v1.5',
  'Provides geolocation, ISP, proxy/VPN detection, and threat intelligence for IP addresses.',
  'active', 'production',
  '/api/v1/ip/lookup', 'GET', 'api_key', 3000, 'No retry', false,
  true, 1500, 45000, 300000, 150, 75, 'sliding_window',
  'subscription', 0, 'INR', NULL, NULL, NULL,
  false, NULL,
  150, 99.9, 15000, false,
  NULL, false,
  '{"type":"object","required":["ip_address"],"properties":{"ip_address":{"type":"string"}}}',
  '{"type":"object","properties":{"ip":{"type":"string"},"country":{"type":"string"},"city":{"type":"string"},"isp":{"type":"string"},"is_proxy":{"type":"boolean"},"is_vpn":{"type":"boolean"},"threat_level":{"type":"string"}}}',
  '{"ip_address":"103.21.58.193"}',
  '{"ip":"103.21.58.193","country":"India","city":"Mumbai","isp":"Reliance Jio","is_proxy":false,"is_vpn":false,"threat_level":"low","as_number":"AS55836"}',
  false, false,
  'Sneha Reddy', 'Deepak Malhotra', ARRAY['ip', 'geolocation', 'fraud', 'intelligence'], 'Fast lookup. Part of subscription.'
),

-- === PayRoute Systems APIs ===

-- API 12: UPI Payment Init
(
  'b1b2c3d4-0012-4000-b000-000000000012',
  'a1b2c3d4-5555-4000-a000-000000000005',
  'upi-payment-init', 'UPI Payment Initiation', 'other', 'v1.0',
  'Initiates a UPI collect request to the specified VPA. Returns transaction reference for status tracking.',
  'draft', 'sandbox',
  '/api/v1/upi/collect', 'POST', 'bearer_token', 30000, '2 retries', true,
  true, 200, 6000, 50000, 30, 10, 'queue',
  'per_call', 1.50, 'INR', 100, 1.00, 33.3,
  true, 'Payment Processing',
  2000, 99.5, 3000, true,
  '/api/v1/health', true,
  '{"type":"object","required":["vpa","amount","merchant_txn_id"],"properties":{"vpa":{"type":"string"},"amount":{"type":"number"},"merchant_txn_id":{"type":"string"},"remarks":{"type":"string"}}}',
  '{"type":"object","properties":{"status":{"type":"string"},"upi_txn_id":{"type":"string"},"merchant_txn_id":{"type":"string"}}}',
  '{"vpa":"ramesh@upi","amount":500.00,"merchant_txn_id":"MTXN20250226001","remarks":"Payment for order #1234"}',
  '{"status":"initiated","upi_txn_id":"UPI20250226143500","merchant_txn_id":"MTXN20250226001","expiry":"2025-02-26T15:05:00Z"}',
  true, false,
  'Amit Patel', 'Suresh Venkatesh', ARRAY['upi', 'payment', 'collect', 'draft'], 'Sandbox only. Production integration pending RBI compliance.'
),

-- API 13: NEFT Transfer
(
  'b1b2c3d4-0013-4000-b000-000000000013',
  'a1b2c3d4-5555-4000-a000-000000000005',
  'neft-transfer', 'NEFT Fund Transfer', 'other', 'v1.0',
  'Initiates NEFT fund transfer to beneficiary bank account. Batch processing with settlement windows.',
  'draft', 'sandbox',
  '/api/v1/neft/transfer', 'POST', 'bearer_token', 45000, '3 retries', true,
  true, 50, 1500, 10000, 10, 5, 'hard_stop',
  'per_call', 5.00, 'INR', 50, 3.50, 30.0,
  true, 'Payment Processing',
  5000, 99.0, 500, true,
  '/api/v1/health', true,
  '{"type":"object","required":["beneficiary_account","beneficiary_ifsc","amount"],"properties":{"beneficiary_account":{"type":"string"},"beneficiary_ifsc":{"type":"string"},"amount":{"type":"number"},"beneficiary_name":{"type":"string"},"remarks":{"type":"string"}}}',
  '{"type":"object","properties":{"status":{"type":"string"},"reference_number":{"type":"string"},"settlement_date":{"type":"string"}}}',
  '{"beneficiary_account":"50200012345678","beneficiary_ifsc":"HDFC0001234","amount":10000.00,"beneficiary_name":"Ramesh Kumar","remarks":"Vendor payment"}',
  '{"status":"accepted","reference_number":"NEFT20250226001","settlement_date":"2025-02-26","batch":"1400"}',
  false, true,
  'Amit Patel', 'Suresh Venkatesh', ARRAY['neft', 'payment', 'transfer', 'draft'], 'Draft. Awaiting sandbox testing completion.'
);


-- ============================================
-- API FLOWS (Canvas flow data for 3 APIs)
-- ============================================

-- Flow 1: Aadhaar Verification flow
INSERT INTO api_flows (id, api_id, flow_name, nodes, edges, version, last_published_at, is_draft) VALUES
(
  'c1c2c3d4-0001-4000-c000-000000000001',
  'b1b2c3d4-0001-4000-b000-000000000001',
  'Aadhaar Verification Flow',
  '[
    {"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Aadhaar Webhook","httpMethod":"POST","webhookUrl":"/api/v2/aadhaar/verify","environment":"production","authType":"api_key","keyLocation":"header","headerName":"x-api-key","contentType":"application/json","passThrough":true,"timeout":15000}},
    {"id":"node-2","type":"httpRequest","position":{"x":400,"y":200},"data":{"label":"Call UIDAI Gateway","httpMethod":"POST","url":"https://api.digiverify.in/internal/uidai/verify","headers":[{"key":"Content-Type","value":"application/json"},{"key":"X-Internal-Key","value":"int_key_abc123"}],"body":"{\"aadhaar\":\"{{input.aadhaar_number}}\",\"consent\":\"{{input.consent}}\"}","timeout":10000,"retryOnFailure":true,"retryCount":3}},
    {"id":"node-3","type":"respond","position":{"x":700,"y":200},"data":{"label":"Return Result","statusCode":200,"responseContentType":"application/json","responseHeaders":[{"key":"X-Request-Id","value":"{{requestId}}"}]}}
  ]',
  '[
    {"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},
    {"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}
  ]',
  'v1.0', '2025-01-15T10:30:00Z', false
),

-- Flow 2: Bank Account Verification flow
(
  'c1c2c3d4-0002-4000-c000-000000000002',
  'b1b2c3d4-0004-4000-b000-000000000004',
  'Bank Account Verification Flow',
  '[
    {"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Bank Verify Webhook","httpMethod":"POST","webhookUrl":"/api/v2/bank/verify","environment":"production","authType":"bearer_token","contentType":"application/json","passThrough":true,"timeout":20000}},
    {"id":"node-2","type":"httpRequest","position":{"x":400,"y":200},"data":{"label":"Verify via NPCI","httpMethod":"POST","url":"https://api.bankbridge.co.in/internal/npci/verify","headers":[{"key":"Authorization","value":"Bearer {{env.BANKBRIDGE_TOKEN}}"}],"body":"{\"account_number\":\"{{input.account_number}}\",\"ifsc\":\"{{input.ifsc}}\"}","timeout":15000,"retryOnFailure":true,"retryCount":3}},
    {"id":"node-3","type":"respond","position":{"x":700,"y":200},"data":{"label":"Return Verification","statusCode":200,"responseContentType":"application/json"}}
  ]',
  '[
    {"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},
    {"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}
  ]',
  'v1.0', '2025-02-01T14:00:00Z', false
),

-- Flow 3: Transaction Risk Score flow (draft)
(
  'c1c2c3d4-0003-4000-c000-000000000003',
  'b1b2c3d4-0009-4000-b000-000000000009',
  'Transaction Risk Scoring Flow',
  '[
    {"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Risk Score Webhook","httpMethod":"POST","webhookUrl":"/api/v3/risk/score","environment":"production","authType":"bearer_token","contentType":"application/json","passThrough":true,"timeout":5000}},
    {"id":"node-2","type":"httpRequest","position":{"x":400,"y":100},"data":{"label":"Device Check","httpMethod":"POST","url":"https://api.fraudshield.in/internal/device/check","headers":[{"key":"Authorization","value":"Bearer {{env.FS_TOKEN}}"}],"body":"{\"device_id\":\"{{input.device_id}}\",\"ip\":\"{{input.ip_address}}\"}","timeout":2000,"retryOnFailure":false}},
    {"id":"node-3","type":"httpRequest","position":{"x":400,"y":300},"data":{"label":"ML Risk Engine","httpMethod":"POST","url":"https://api.fraudshield.in/internal/ml/score","headers":[{"key":"Authorization","value":"Bearer {{env.FS_TOKEN}}"}],"body":"{\"transaction_id\":\"{{input.transaction_id}}\",\"amount\":\"{{input.amount}}\",\"customer_id\":\"{{input.customer_id}}\"}","timeout":3000,"retryOnFailure":true,"retryCount":1}},
    {"id":"node-4","type":"respond","position":{"x":700,"y":200},"data":{"label":"Return Risk Score","statusCode":200,"responseContentType":"application/json"}}
  ]',
  '[
    {"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},
    {"id":"e1-3","source":"node-1","target":"node-3","type":"smoothstep"},
    {"id":"e2-4","source":"node-2","target":"node-4","type":"smoothstep"},
    {"id":"e3-4","source":"node-3","target":"node-4","type":"smoothstep"}
  ]',
  'v2.1', NULL, true
);


-- ============================================
-- SIMULATED RESPONSES (for canvas demo runs)
-- ============================================

INSERT INTO simulated_responses (api_id, node_id, node_type, request_data, response_data, status_code, delay_ms) VALUES

-- Aadhaar Verification flow simulated responses
(
  'b1b2c3d4-0001-4000-b000-000000000001', 'node-1', 'webhook',
  '{"aadhaar_number":"998877665544","consent":true}',
  '{"received":true,"timestamp":"2025-02-26T14:30:00Z"}',
  200, 50
),
(
  'b1b2c3d4-0001-4000-b000-000000000001', 'node-2', 'http_request',
  '{"aadhaar":"998877665544","consent":true}',
  '{"status":"valid","demographic":{"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":{"house":"42","street":"MG Road","city":"Bengaluru","state":"Karnataka","pincode":"560001"}}}',
  200, 850
),
(
  'b1b2c3d4-0001-4000-b000-000000000001', 'node-3', 'respond_webhook',
  NULL,
  '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":{"house":"42","street":"MG Road","city":"Bengaluru","state":"Karnataka","pincode":"560001"}}',
  200, 10
),

-- Bank Account Verification flow simulated responses
(
  'b1b2c3d4-0004-4000-b000-000000000004', 'node-1', 'webhook',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234"}',
  '{"received":true,"timestamp":"2025-02-26T14:35:00Z"}',
  200, 40
),
(
  'b1b2c3d4-0004-4000-b000-000000000004', 'node-2', 'http_request',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234"}',
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}',
  200, 1200
),
(
  'b1b2c3d4-0004-4000-b000-000000000004', 'node-3', 'respond_webhook',
  NULL,
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}',
  200, 10
),

-- Transaction Risk Score flow simulated responses
(
  'b1b2c3d4-0009-4000-b000-000000000009', 'node-1', 'webhook',
  '{"transaction_id":"TXN20250226001","amount":25000,"customer_id":"CUST001","ip_address":"103.21.58.193","device_id":"DEV_ABC123"}',
  '{"received":true,"timestamp":"2025-02-26T14:40:00Z"}',
  200, 30
),
(
  'b1b2c3d4-0009-4000-b000-000000000009', 'node-2', 'http_request',
  '{"device_id":"DEV_ABC123","ip":"103.21.58.193"}',
  '{"device_known":true,"reputation_score":85,"risk_flags":[],"is_emulator":false}',
  200, 120
),
(
  'b1b2c3d4-0009-4000-b000-000000000009', 'node-3', 'http_request',
  '{"transaction_id":"TXN20250226001","amount":25000,"customer_id":"CUST001"}',
  '{"ml_score":18,"model_version":"v3.2.1","features_used":["amount","frequency","location","device"],"anomaly_detected":false}',
  200, 250
),
(
  'b1b2c3d4-0009-4000-b000-000000000009', 'node-4', 'respond_webhook',
  NULL,
  '{"risk_score":23,"risk_level":"low","recommended_action":"allow","flags":[],"processing_time_ms":45}',
  200, 10
);

-- ============================================
-- NODE EXECUTION DATA (for per-node execution demo)
-- ============================================
-- This data is what gets returned when you "Execute step" on individual nodes.
-- Set this up in pgAdmin to control what each node outputs during demo.

DELETE FROM node_execution_data WHERE api_id IN (
  'b1b2c3d4-0001-4000-b000-000000000001',
  'b1b2c3d4-0004-4000-b000-000000000004',
  'b1b2c3d4-0009-4000-b000-000000000009'
);

INSERT INTO node_execution_data (api_id, node_id, input_data, output_data, status_code, delay_ms) VALUES

-- Aadhaar Verification flow
('b1b2c3d4-0001-4000-b000-000000000001', 'node-1',
  '{}',
  '{"aadhaar_number":"998877665544","consent":true,"timestamp":"2025-02-26T14:30:00Z","ip":"103.21.58.193"}',
  200, 100),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-2',
  '{"aadhaar_number":"998877665544","consent":true}',
  '{"status":"valid","demographic":{"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":{"house":"42","street":"MG Road","city":"Bengaluru","state":"Karnataka","pincode":"560001"}},"uidai_ref":"UIDAI-REF-20250226-001"}',
  200, 850),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-3',
  '{"verified":true,"name":"Ramesh Kumar","match_score":98.5}',
  '{"success":true,"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru, Karnataka 560001","match_score":98.5,"request_id":"REQ-20250226-001"}',
  200, 20),

-- Bank Account Verification flow
('b1b2c3d4-0004-4000-b000-000000000004', 'node-1',
  '{}',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234","timestamp":"2025-02-26T14:35:00Z"}',
  200, 80),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-2',
  '{"account_number":"50200012345678","ifsc":"HDFC0001234"}',
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram","ifsc_valid":true,"micr":"110240002"}',
  200, 1200),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-3',
  '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active"}',
  '{"success":true,"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram","request_id":"REQ-20250226-002"}',
  200, 20),

-- Transaction Risk Score flow
('b1b2c3d4-0009-4000-b000-000000000009', 'node-1',
  '{}',
  '{"transaction_id":"TXN20250226001","amount":25000,"customer_id":"CUST001","ip_address":"103.21.58.193","device_id":"DEV_ABC123"}',
  200, 50),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-2',
  '{"device_id":"DEV_ABC123","ip":"103.21.58.193"}',
  '{"device_known":true,"reputation_score":85,"risk_flags":[],"is_emulator":false,"last_seen":"2025-02-25T18:00:00Z"}',
  200, 150),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-3',
  '{"transaction_id":"TXN20250226001","amount":25000,"customer_id":"CUST001"}',
  '{"ml_score":18,"model_version":"v3.2.1","features_used":["amount","frequency","location","device"],"anomaly_detected":false,"confidence":0.94}',
  200, 280),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-4',
  '{"risk_score":23,"risk_level":"low"}',
  '{"risk_score":23,"risk_level":"low","recommended_action":"allow","flags":[],"processing_time_ms":45,"request_id":"RISK-20250226-001"}',
  200, 15);

-- ============================================
-- SEED DATA COMPLETE!
-- 6 vendors, 13 APIs, 3 canvas flows, 12 simulated responses
-- 10 node execution data entries for demo
-- ============================================
