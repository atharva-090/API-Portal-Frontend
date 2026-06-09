-- ============================================
-- FINCO API Portal — API Test Config & Sample Logs
-- ============================================
-- Run AFTER: init.sql, api_test_logs.sql, seed_v2.sql
-- Defines dynamic input/response fields per API
-- and seeds sample test execution logs
-- ============================================

TRUNCATE api_test_logs, api_test_config CASCADE;

-- ============================================
-- API TEST CONFIG (dynamic fields per API)
-- ============================================

INSERT INTO api_test_config (api_id, input_fields, response_fields) VALUES

-- 1. Aadhaar Verification
('b1b2c3d4-0001-4000-b000-000000000001',
 '[{"key":"mobile_number","label":"Enter Mobile Number","type":"tel","required":true},{"key":"name","label":"Enter Name","type":"text","required":true},{"key":"aadhaar_number","label":"Enter Aadhaar Number","type":"text","required":true}]',
 '[{"key":"name","label":"Name"},{"key":"gender","label":"Gender"},{"key":"dob","label":"Dob"},{"key":"address","label":"Address"},{"key":"state","label":"State"},{"key":"district","label":"District"},{"key":"pincode","label":"Pincode"}]'
),

-- 2. DigiLocker
('b1b2c3d4-0002-4000-b000-000000000002',
 '[{"key":"mobile_number","label":"Enter Mobile Number","type":"tel","required":true}]',
 '[{"key":"document_found","label":"Document Found"},{"key":"issuer","label":"Issuer"},{"key":"name","label":"Name"},{"key":"dob","label":"Date of Birth"}]'
),

-- 3. Driving License
('b1b2c3d4-0003-4000-b000-000000000003',
 '[{"key":"dl_number","label":"Enter Licence Number","type":"text","required":true},{"key":"dob","label":"Enter DOB","type":"date","required":true}]',
 '[{"key":"name","label":"Name"},{"key":"dob","label":"Date of Birth"},{"key":"vehicle_classes","label":"Vehicle Classes"},{"key":"issuing_rto","label":"Issuing RTO"},{"key":"validity","label":"Validity"}]'
),

-- 4. PAN Verification
('b1b2c3d4-0004-4000-b000-000000000004',
 '[{"key":"pan_number","label":"Enter PAN Number","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"name","label":"Name"},{"key":"pan_status","label":"PAN Status"},{"key":"category","label":"Category"}]'
),

-- 5. Passport Verification
('b1b2c3d4-0005-4000-b000-000000000005',
 '[{"key":"dob","label":"Enter DOB","type":"date","required":true},{"key":"file_number","label":"Enter File Number","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"name","label":"Name"},{"key":"passport_type","label":"Passport Type"},{"key":"nationality","label":"Nationality"},{"key":"place_of_issue","label":"Place of Issue"},{"key":"expiry_date","label":"Expiry Date"}]'
),

-- 6. Voter ID Verification
('b1b2c3d4-0006-4000-b000-000000000006',
 '[{"key":"epic_number","label":"Enter EPIC Number","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"name","label":"Name"},{"key":"father_name","label":"Father Name"},{"key":"constituency","label":"Constituency"},{"key":"state","label":"State"}]'
),

-- 7. Bank A/C Verification
('b1b2c3d4-0007-4000-b000-000000000007',
 '[{"key":"account_number","label":"Enter A/C Number","type":"text","required":true},{"key":"ifsc","label":"Enter IFSC Code","type":"text","required":false}]',
 '[{"key":"verified","label":"Verified"},{"key":"account_holder_name","label":"Account Holder Name"},{"key":"account_status","label":"Account Status"},{"key":"bank_name","label":"Bank Name"},{"key":"branch","label":"Branch"}]'
),

-- 8. Bank Statement Analysis
('b1b2c3d4-0008-4000-b000-000000000008',
 '[{"key":"report_id","label":"Enter Report Id","type":"text","required":false},{"key":"bank_name","label":"Select Bank Name","type":"select","required":false,"options":[{"value":"sbi","label":"State Bank of India"},{"value":"hdfc","label":"HDFC Bank"},{"value":"icici","label":"ICICI Bank"},{"value":"axis","label":"Axis Bank"},{"value":"kotak","label":"Kotak Mahindra Bank"},{"value":"pnb","label":"Punjab National Bank"},{"value":"bob","label":"Bank of Baroda"},{"value":"canara","label":"Canara Bank"},{"value":"union","label":"Union Bank of India"},{"value":"idbi","label":"IDBI Bank"},{"value":"yes","label":"Yes Bank"},{"value":"indusind","label":"IndusInd Bank"},{"value":"federal","label":"Federal Bank"},{"value":"rbl","label":"RBL Bank"},{"value":"bandhan","label":"Bandhan Bank"}]},{"key":"statement_file","label":"Upload Bank Statement","type":"file","required":true}]',
 '[{"key":"monthly_income","label":"Monthly Income"},{"key":"monthly_expenses","label":"Monthly Expenses"},{"key":"avg_balance","label":"Avg Balance"},{"key":"credit_score_indicator","label":"Credit Score Indicator"},{"key":"loan_emis_detected","label":"Loan EMIs Detected"}]'
),

-- 9. CKYC Verification
('b1b2c3d4-0009-4000-b000-000000000009',
 '[{"key":"pan_number","label":"Enter PAN Number","type":"text","required":true},{"key":"dob","label":"Enter DOB","type":"date","required":true}]',
 '[{"key":"ckyc_found","label":"CKYC Found"},{"key":"ckyc_id","label":"CKYC ID"},{"key":"kyc_status","label":"KYC Status"},{"key":"name","label":"Name"},{"key":"address","label":"Address"}]'
),

-- 10. CRIF Credit Report
('b1b2c3d4-0010-4000-b000-000000000010',
 '[{"key":"pan_number","label":"Enter Pan Number","type":"text","required":true},{"key":"first_name","label":"Enter First Name","type":"text","required":true},{"key":"last_name","label":"Enter Last Name","type":"text","required":true},{"key":"mobile_number","label":"Enter Mobile Number","type":"tel","required":true}]',
 '[{"key":"credit_score","label":"Credit Score"},{"key":"score_range","label":"Score Range"},{"key":"active_loans","label":"Active Loans"},{"key":"total_outstanding","label":"Total Outstanding"},{"key":"payment_history","label":"Payment History"},{"key":"credit_utilization","label":"Credit Utilization"}]'
),

-- 11. Equifax Report
('b1b2c3d4-0011-4000-b000-000000000011',
 '[{"key":"dob","label":"Enter DOB","type":"date","required":true},{"key":"pan_number","label":"Enter PAN Number","type":"text","required":true},{"key":"mobile_number","label":"Enter Mobile No.","type":"tel","required":true},{"key":"address","label":"Enter Address","type":"text","required":true},{"key":"pincode","label":"Enter Pincode","type":"text","required":true},{"key":"first_name","label":"Enter First Name","type":"text","required":true},{"key":"middle_name","label":"Enter Middle Name","type":"text","required":false},{"key":"last_name","label":"Enter Last Name","type":"text","required":true}]',
 '[{"key":"credit_score","label":"Credit Score"},{"key":"report_date","label":"Report Date"},{"key":"accounts_summary","label":"Accounts Summary"},{"key":"enquiry_count","label":"Enquiry Count"},{"key":"oldest_account","label":"Oldest Account"}]'
),

-- 12. ScoreMe Analysis
('b1b2c3d4-0012-4000-b000-000000000012',
 '[{"key":"report_type","label":"Report Type (crif/equifax/cibil)","type":"text","required":true}]',
 '[{"key":"affordability_index","label":"Affordability Index"},{"key":"risk_category","label":"Risk Category"},{"key":"recommended_loan_amount","label":"Recommended Loan Amount"},{"key":"monthly_emi_capacity","label":"Monthly EMI Capacity"},{"key":"debt_to_income_ratio","label":"Debt to Income Ratio"}]'
),

-- 13. CIN Verification
('b1b2c3d4-0013-4000-b000-000000000013',
 '[{"key":"cin","label":"Enter CIN Number","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"company_name","label":"Company Name"},{"key":"status","label":"Status"},{"key":"incorporation_date","label":"Incorporation Date"},{"key":"registered_office","label":"Registered Office"},{"key":"authorized_capital","label":"Authorized Capital"}]'
),

-- 14. Drug License
('b1b2c3d4-0014-4000-b000-000000000014',
 '[{"key":"license_number","label":"Enter License Number","type":"text","required":true},{"key":"state","label":"Select State","type":"select","required":true,"options":[{"value":"andhra_pradesh","label":"Andhra Pradesh"},{"value":"arunachal_pradesh","label":"Arunachal Pradesh"},{"value":"assam","label":"Assam"},{"value":"bihar","label":"Bihar"},{"value":"chhattisgarh","label":"Chhattisgarh"},{"value":"goa","label":"Goa"},{"value":"gujarat","label":"Gujarat"},{"value":"haryana","label":"Haryana"},{"value":"himachal_pradesh","label":"Himachal Pradesh"},{"value":"jharkhand","label":"Jharkhand"},{"value":"karnataka","label":"Karnataka"},{"value":"kerala","label":"Kerala"},{"value":"madhya_pradesh","label":"Madhya Pradesh"},{"value":"maharashtra","label":"Maharashtra"},{"value":"manipur","label":"Manipur"},{"value":"meghalaya","label":"Meghalaya"},{"value":"mizoram","label":"Mizoram"},{"value":"nagaland","label":"Nagaland"},{"value":"odisha","label":"Odisha"},{"value":"punjab","label":"Punjab"},{"value":"rajasthan","label":"Rajasthan"},{"value":"sikkim","label":"Sikkim"},{"value":"tamil_nadu","label":"Tamil Nadu"},{"value":"telangana","label":"Telangana"},{"value":"tripura","label":"Tripura"},{"value":"uttar_pradesh","label":"Uttar Pradesh"},{"value":"uttarakhand","label":"Uttarakhand"},{"value":"west_bengal","label":"West Bengal"},{"value":"delhi","label":"Delhi"},{"value":"jammu_kashmir","label":"Jammu & Kashmir"}]}]',
 '[{"key":"valid","label":"Valid"},{"key":"firm_name","label":"Firm Name"},{"key":"license_type","label":"License Type"},{"key":"validity","label":"Validity"},{"key":"drugs_category","label":"Drugs Category"}]'
),

-- 15. FSSAI Verification
('b1b2c3d4-0015-4000-b000-000000000015',
 '[{"key":"fssai_number","label":"Enter Id Number","type":"text","required":false}]',
 '[{"key":"valid","label":"Valid"},{"key":"company_name","label":"Company Name"},{"key":"license_type","label":"License Type"},{"key":"expiry_date","label":"Expiry Date"},{"key":"address","label":"Address"}]'
),

-- 16. GST Analysis
('b1b2c3d4-0016-4000-b000-000000000016',
 '[{"key":"gstin","label":"GST Number","type":"text","required":true},{"key":"mobile_number","label":"Mobile Number","type":"tel","required":true},{"key":"from_date","label":"From Date","type":"date","required":true},{"key":"to_date","label":"To Date","type":"date","required":true}]',
 '[{"key":"filing_compliance","label":"Filing Compliance %"},{"key":"avg_monthly_turnover","label":"Avg Monthly Turnover"},{"key":"risk_score","label":"Risk Score"},{"key":"gstr1_filed","label":"GSTR-1 Filed"},{"key":"gstr3b_filed","label":"GSTR-3B Filed"},{"key":"annual_turnover","label":"Annual Turnover"}]'
),

-- 17. GST Verification
('b1b2c3d4-0017-4000-b000-000000000017',
 '[{"key":"gstin","label":"Enter GST Number","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"trade_name","label":"Trade Name"},{"key":"legal_name","label":"Legal Name"},{"key":"status","label":"Status"},{"key":"registration_date","label":"Registration Date"},{"key":"business_type","label":"Business Type"}]'
),

-- 18. ITR Analysis
('b1b2c3d4-0018-4000-b000-000000000018',
 '[{"key":"pan_number","label":"Pan Number","type":"text","required":true},{"key":"mobile_number","label":"Mobile Number","type":"tel","required":true}]',
 '[{"key":"gross_income","label":"Gross Income"},{"key":"tax_paid","label":"Tax Paid"},{"key":"itr_form","label":"ITR Form"},{"key":"filing_date","label":"Filing Date"},{"key":"refund_status","label":"Refund Status"},{"key":"total_deductions","label":"Total Deductions"}]'
),

-- 19. MCA Analysis
('b1b2c3d4-0019-4000-b000-000000000019',
 '[{"key":"cin","label":"Enter Cin Number","type":"text","required":true}]',
 '[{"key":"company_name","label":"Company Name"},{"key":"directors","label":"Directors"},{"key":"charges","label":"Charges"},{"key":"compliance_score","label":"Compliance Score"},{"key":"annual_filings_up_to_date","label":"Annual Filings Up to Date"}]'
),

-- 20. Udyam Verification
('b1b2c3d4-0020-4000-b000-000000000020',
 '[{"key":"udyam_number","label":"Enter Udyam Aadhar No.","type":"text","required":true}]',
 '[{"key":"valid","label":"Valid"},{"key":"enterprise_name","label":"Enterprise Name"},{"key":"classification","label":"Classification"},{"key":"activity_type","label":"Activity Type"},{"key":"date_of_registration","label":"Date of Registration"},{"key":"district","label":"District"}]'
),

-- 21. Employment History
('b1b2c3d4-0021-4000-b000-000000000021',
 '[{"key":"uan","label":"Enter UAN Number","type":"text","required":true}]',
 '[{"key":"uan","label":"UAN"},{"key":"member_name","label":"Member Name"},{"key":"employers","label":"Employers"},{"key":"total_service_years","label":"Total Service Years"},{"key":"last_contribution","label":"Last Contribution"}]'
),

-- 22. Find UAN
('b1b2c3d4-0022-4000-b000-000000000022',
 '[{"key":"mobile_number","label":"Enter Mobile Number","type":"tel","required":true}]',
 '[{"key":"uan_found","label":"UAN Found"},{"key":"uan","label":"UAN"},{"key":"member_name","label":"Member Name"},{"key":"establishment","label":"Establishment"},{"key":"date_of_joining","label":"Date of Joining"}]'
),

-- 23. PAN OCR
('b1b2c3d4-0023-4000-b000-000000000023',
 '[{"key":"pan_image","label":"Upload PAN","type":"file","required":true,"file_accept":".jpg,.jpeg,.png","file_hint":"Only Image Formats Are Allowed","file_limit":"2 MB"}]',
 '[{"key":"pan_number","label":"PAN Number"},{"key":"name","label":"Name"},{"key":"father_name","label":"Father Name"},{"key":"dob","label":"Date of Birth"},{"key":"confidence_score","label":"Confidence Score"}]'
),

-- 24. RC Full
('b1b2c3d4-0024-4000-b000-000000000024',
 '[{"key":"registration_number","label":"Enter Registration Number","type":"text","required":true}]',
 '[{"key":"owner_name","label":"Owner Name"},{"key":"vehicle_class","label":"Vehicle Class"},{"key":"fuel_type","label":"Fuel Type"},{"key":"maker_model","label":"Maker / Model"},{"key":"registration_date","label":"Registration Date"},{"key":"insurance_valid_till","label":"Insurance Valid Till"},{"key":"rto","label":"RTO"}]'
),

-- 25. RC Lite
('b1b2c3d4-0025-4000-b000-000000000025',
 '[{"key":"registration_number","label":"Enter Registration Number","type":"text","required":true}]',
 '[{"key":"owner_name","label":"Owner Name"},{"key":"vehicle_class","label":"Vehicle Class"},{"key":"registration_status","label":"Registration Status"},{"key":"maker","label":"Maker"},{"key":"fuel_type","label":"Fuel Type"}]'
);


-- ============================================
-- SAMPLE TEST EXECUTION LOGS
-- ============================================

INSERT INTO api_test_logs (api_id, request_id, request_data, response_data, status, status_code, executed_at) VALUES

-- Aadhaar Verification test logs (matching screenshot pattern)
('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_1', '{"mobile_number":"8208286957","name":"Tejas Lad","aadhaar_number":"998877665544"}',
 '{"name":"Tejas Lad","gender":"M","dob":"1995-03-15","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}',
 'completed', 200, '2026-01-20 15:08:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_2', '{"mobile_number":"8208286957","name":"Tejas Lad","aadhaar_number":"998877665544"}',
 '{"name":"Tejas Lad","gender":"M","dob":"1995-03-15","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}',
 'completed', 200, '2026-01-20 15:02:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_3', '{"mobile_number":"8956516249","name":"Rahul Katkar","aadhaar_number":"887766554433"}',
 '{"name":"Rahul Katkar","gender":"M","dob":"2002-11-23","address":"15, Station Road, Nashik","state":"Maharashtra","district":"Nashik","pincode":"422001"}',
 'completed', 200, '2025-12-22 16:10:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_4', '{"mobile_number":"8208286957","name":"Tejas Lad","aadhaar_number":"998877665544"}',
 '{"name":"Tejas Lad","gender":"M","dob":"1995-03-15","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}',
 'completed', 200, '2025-12-11 12:13:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_5', '{"mobile_number":"9867852811","name":"Bharat Mansukhlal Mehta","aadhaar_number":"776655443322"}',
 '{"name":"Bharat Mansukhlal Mehta","gender":"M","dob":"1988-07-10","address":"201, Shanti Nagar, Ahmedabad","state":"Gujarat","district":"Ahmedabad","pincode":"380015"}',
 'completed', 200, '2025-12-11 12:10:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_6', '{"mobile_number":"7020891251","name":"Shubham Kalambe","aadhaar_number":"665544332211"}',
 '{"name":"Shubham Kalambe","gender":"M","dob":"2000-09-05","address":"78, Pimpri, Pune","state":"Maharashtra","district":"Pune","pincode":"411018"}',
 'completed', 200, '2025-12-08 13:33:00+05:30'),

('b1b2c3d4-0001-4000-b000-000000000001', 'AAD_7', '{"mobile_number":"9119477320","name":"Umesh Sonawane","aadhaar_number":"554433221100"}',
 '{"name":"Umesh Sonawane","gender":"M","dob":"1992-01-22","address":"33, Nashik Road, Nashik","state":"Maharashtra","district":"Nashik","pincode":"422101"}',
 'completed', 200, '2025-12-05 16:53:00+05:30'),

-- PAN Verification test logs
('b1b2c3d4-0004-4000-b000-000000000004', 'PV_1', '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar"}',
 '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}',
 'completed', 200, '2026-02-15 10:30:00+05:30'),

('b1b2c3d4-0004-4000-b000-000000000004', 'PV_2', '{"pan_number":"XYZAB5678G","name":"Priya Sharma"}',
 '{"valid":true,"name":"Priya Sharma","pan_status":"Active","category":"Individual"}',
 'completed', 200, '2026-02-10 14:22:00+05:30'),

('b1b2c3d4-0004-4000-b000-000000000004', 'PV_3', '{"pan_number":"INVALID123","name":"Test User"}',
 '{"valid":false,"name":"","pan_status":"Invalid","category":""}',
 'completed', 200, '2026-01-28 09:15:00+05:30'),

-- Bank A/C Verification test logs
('b1b2c3d4-0007-4000-b000-000000000007', 'BAV_1', '{"account_number":"50200012345678","ifsc":"HDFC0001234","name":"Ramesh Kumar"}',
 '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}',
 'completed', 200, '2026-02-20 11:45:00+05:30'),

('b1b2c3d4-0007-4000-b000-000000000007', 'BAV_2', '{"account_number":"91020034567890","ifsc":"ICIC0001234","name":"Ananya Krishnan"}',
 '{"verified":true,"account_holder_name":"Ananya Krishnan","account_status":"Active","bank_name":"ICICI Bank","branch":"MG Road, Bengaluru"}',
 'completed', 200, '2026-02-18 16:30:00+05:30'),

-- GST Verification test logs
('b1b2c3d4-0017-4000-b000-000000000017', 'GV_1', '{"gstin":"29BBCDE2345F1Z8"}',
 '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}',
 'completed', 200, '2026-02-12 09:00:00+05:30'),

-- RC Full test logs
('b1b2c3d4-0024-4000-b000-000000000024', 'RF_1', '{"registration_number":"KA01AB1234"}',
 '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","rto":"KA01 - Bengaluru"}',
 'completed', 200, '2026-02-25 14:20:00+05:30'),

('b1b2c3d4-0024-4000-b000-000000000024', 'RF_2', '{"registration_number":"MH12DE5678"}',
 '{"owner_name":"Vikram Desai","vehicle_class":"LMV","fuel_type":"Diesel","maker_model":"Hyundai Creta SX","registration_date":"2022-08-10","insurance_valid_till":"2026-08-09","rto":"MH12 - Pune"}',
 'completed', 200, '2026-02-22 10:15:00+05:30');


-- ============================================
-- SEED COMPLETE
-- ============================================
-- Summary:
--   25 API test configs (dynamic fields for all APIs)
--   16 Sample test execution logs
-- ============================================
