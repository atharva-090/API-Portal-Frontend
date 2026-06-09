-- ============================================
-- FINCO API Portal — Canvas Flows for ALL 25 APIs
-- ============================================
-- Updates api_flows with proper node data structure
-- Updates node_execution_data with proper input/output
-- Updates simulated_responses
--
-- This file uses DELETE + INSERT to be idempotent
-- Safe to run multiple times
-- ============================================

-- Clear existing flow data
DELETE FROM node_execution_data;
DELETE FROM simulated_responses;
DELETE FROM api_flows;

-- ============================================
-- API FLOWS (all 25)
-- ============================================

INSERT INTO api_flows (id, api_id, flow_name, nodes, edges, version, is_draft) VALUES

-- 1. Aadhaar Verification
('f1f2f3f4-0001-4000-f000-000000000001',
 'b1b2c3d4-0001-4000-b000-000000000001',
 'Aadhaar Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v2/aadhaar/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"UIDAI Verify","method":"POST","url":"https://api.digiverify.in/v2/aadhaar/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 2. DigiLocker
('f1f2f3f4-0004-4000-f000-000000000004',
 'b1b2c3d4-0002-4000-b000-000000000002',
 'DigiLocker Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/digilocker/fetch","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"DigiLocker Fetch","method":"POST","url":"https://api.digiverify.in/v1/digilocker/fetch"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 3. Driving License
('f1f2f3f4-0005-4000-f000-000000000005',
 'b1b2c3d4-0003-4000-b000-000000000003',
 'Driving License Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/dl/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"DL Verify","method":"POST","url":"https://api.digiverify.in/v1/dl/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 4. PAN Verification
('f1f2f3f4-0003-4000-f000-000000000003',
 'b1b2c3d4-0004-4000-b000-000000000004',
 'PAN Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/pan/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"PAN Verify","method":"POST","url":"https://api.digiverify.in/v1/pan/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 5. Passport Verification
('f1f2f3f4-0006-4000-f000-000000000006',
 'b1b2c3d4-0005-4000-b000-000000000005',
 'Passport Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/passport/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Passport Verify","method":"POST","url":"https://api.digiverify.in/v1/passport/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 6. Voter ID
('f1f2f3f4-0007-4000-f000-000000000007',
 'b1b2c3d4-0006-4000-b000-000000000006',
 'Voter ID Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/voter-id/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Voter ID Verify","method":"POST","url":"https://api.digiverify.in/v1/voter-id/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 7. Bank A/C Verification
('f1f2f3f4-0002-4000-f000-000000000002',
 'b1b2c3d4-0007-4000-b000-000000000007',
 'Bank Account Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v2/bank/verify","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Bank Verify API","method":"POST","url":"https://api.bankbridge.co.in/v2/bank/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 8. Bank Statement Analysis
('f1f2f3f4-0008-4000-f000-000000000008',
 'b1b2c3d4-0008-4000-b000-000000000008',
 'Bank Statement Analysis Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/bank-statement/analyze","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Statement Analyze","method":"POST","url":"https://api.bankbridge.co.in/v1/bank-statement/analyze"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 9. CKYC Verification
('f1f2f3f4-0009-4000-f000-000000000009',
 'b1b2c3d4-0009-4000-b000-000000000009',
 'CKYC Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/ckyc/verify","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"CKYC Verify","method":"POST","url":"https://api.bankbridge.co.in/v1/ckyc/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 10. CRIF Credit Report
('f1f2f3f4-0010-4000-f000-000000000010',
 'b1b2c3d4-0010-4000-b000-000000000010',
 'CRIF Credit Report Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v2/crif/report","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"CRIF Report","method":"POST","url":"https://api.bankbridge.co.in/v2/crif/report"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 11. Equifax Report
('f1f2f3f4-0011-4000-f000-000000000011',
 'b1b2c3d4-0011-4000-b000-000000000011',
 'Equifax Report Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/equifax/report","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Equifax Report","method":"POST","url":"https://api.bankbridge.co.in/v1/equifax/report"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 12. ScoreMe Analysis
('f1f2f3f4-0012-4000-f000-000000000012',
 'b1b2c3d4-0012-4000-b000-000000000012',
 'ScoreMe Analysis Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/scoreme/analyze","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"ScoreMe Analyze","method":"POST","url":"https://api.bankbridge.co.in/v1/scoreme/analyze"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 13. CIN Verification
('f1f2f3f4-0013-4000-f000-000000000013',
 'b1b2c3d4-0013-4000-b000-000000000013',
 'CIN Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/cin/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"CIN Verify","method":"POST","url":"https://api.compliancehub.in/v1/cin/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 14. Drug License
('f1f2f3f4-0014-4000-f000-000000000014',
 'b1b2c3d4-0014-4000-b000-000000000014',
 'Drug License Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/drug-license/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Drug License Verify","method":"POST","url":"https://api.compliancehub.in/v1/drug-license/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 15. FSSAI Verification
('f1f2f3f4-0015-4000-f000-000000000015',
 'b1b2c3d4-0015-4000-b000-000000000015',
 'FSSAI Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/fssai/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"FSSAI Verify","method":"POST","url":"https://api.compliancehub.in/v1/fssai/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 16. GST Analysis
('f1f2f3f4-0016-4000-f000-000000000016',
 'b1b2c3d4-0016-4000-b000-000000000016',
 'GST Analysis Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/gst/analyze","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"GST Analyze","method":"POST","url":"https://api.compliancehub.in/v1/gst/analyze"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 17. GST Verification
('f1f2f3f4-0017-4000-f000-000000000017',
 'b1b2c3d4-0017-4000-b000-000000000017',
 'GST Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v2/gst/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"GST Verify","method":"POST","url":"https://api.compliancehub.in/v2/gst/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 18. ITR Analysis
('f1f2f3f4-0018-4000-f000-000000000018',
 'b1b2c3d4-0018-4000-b000-000000000018',
 'ITR Analysis Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/itr/analyze","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"ITR Analyze","method":"POST","url":"https://api.compliancehub.in/v1/itr/analyze"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 19. MCA Analysis
('f1f2f3f4-0019-4000-f000-000000000019',
 'b1b2c3d4-0019-4000-b000-000000000019',
 'MCA Analysis Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/mca/analyze","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"MCA Analyze","method":"POST","url":"https://api.compliancehub.in/v1/mca/analyze"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 20. Udyam Verification
('f1f2f3f4-0020-4000-f000-000000000020',
 'b1b2c3d4-0020-4000-b000-000000000020',
 'Udyam Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/udyam/verify","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Udyam Verify","method":"POST","url":"https://api.compliancehub.in/v1/udyam/verify"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 21. Employment History
('f1f2f3f4-0021-4000-f000-000000000021',
 'b1b2c3d4-0021-4000-b000-000000000021',
 'Employment History Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/employment/history","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"Employment Fetch","method":"POST","url":"https://api.workverify.in/v1/employment/history"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 22. Find UAN
('f1f2f3f4-0022-4000-f000-000000000022',
 'b1b2c3d4-0022-4000-b000-000000000022',
 'Find UAN Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/uan/find","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"UAN Lookup","method":"POST","url":"https://api.workverify.in/v1/uan/find"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 23. PAN OCR
('f1f2f3f4-0023-4000-f000-000000000023',
 'b1b2c3d4-0023-4000-b000-000000000023',
 'PAN OCR Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/ocr/pan","environment":"production","authType":"bearer_token","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"PAN OCR Extract","method":"POST","url":"https://api.docuscan.ai/v1/ocr/pan"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 24. RC Full
('f1f2f3f4-0024-4000-f000-000000000024',
 'b1b2c3d4-0024-4000-b000-000000000024',
 'RC Full Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/rc/full","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"RC Full Verify","method":"POST","url":"https://api.autodata.co.in/v1/rc/full"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false),

-- 25. RC Lite
('f1f2f3f4-0025-4000-f000-000000000025',
 'b1b2c3d4-0025-4000-b000-000000000025',
 'RC Lite Verification Flow',
 '[{"id":"node-1","type":"webhook","position":{"x":100,"y":200},"data":{"label":"Webhook Trigger","method":"POST","url":"/api/v1/rc/lite","environment":"production","authType":"api_key","contentType":"application/json"}},{"id":"node-2","type":"httpRequest","position":{"x":450,"y":200},"data":{"label":"RC Lite Verify","method":"POST","url":"https://api.autodata.co.in/v1/rc/lite"}},{"id":"node-3","type":"respond","position":{"x":800,"y":200},"data":{"label":"Respond","statusCode":200,"contentType":"application/json"}}]',
 '[{"id":"e1-2","source":"node-1","target":"node-2","type":"smoothstep"},{"id":"e2-3","source":"node-2","target":"node-3","type":"smoothstep"}]',
 'v1.0', false);


-- ============================================
-- SIMULATED RESPONSES (25 APIs × 3 nodes = 75 rows)
-- ============================================

INSERT INTO simulated_responses (api_id, node_id, node_type, request_data, response_data, status_code, delay_ms) VALUES

-- 1. Aadhaar
('b1b2c3d4-0001-4000-b000-000000000001', 'node-1', 'webhook', '{"aadhaar_number":"998877665544","consent":true}', '{"aadhaar_number":"998877665544","consent":true}', 200, 100),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-2', 'http_request', '{"aadhaar_number":"998877665544","consent":true}', '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}', 200, 750),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-3', 'respond_webhook', NULL, '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}', 200, 50),

-- 2. DigiLocker
('b1b2c3d4-0002-4000-b000-000000000002', 'node-1', 'webhook', '{"mobile_number":"9876543210"}', '{"mobile_number":"9876543210"}', 200, 100),
('b1b2c3d4-0002-4000-b000-000000000002', 'node-2', 'http_request', '{"mobile_number":"9876543210"}', '{"document_found":true,"issuer":"Income Tax Department","name":"Ramesh Kumar","dob":"15/05/1990"}', 200, 1000),
('b1b2c3d4-0002-4000-b000-000000000002', 'node-3', 'respond_webhook', NULL, '{"document_found":true,"issuer":"Income Tax Department","name":"Ramesh Kumar","dob":"15/05/1990"}', 200, 50),

-- 3. Driving License
('b1b2c3d4-0003-4000-b000-000000000003', 'node-1', 'webhook', '{"dl_number":"KA0120190001234","dob":"1990-05-15"}', '{"dl_number":"KA0120190001234","dob":"1990-05-15"}', 200, 100),
('b1b2c3d4-0003-4000-b000-000000000003', 'node-2', 'http_request', '{"dl_number":"KA0120190001234","dob":"1990-05-15"}', '{"valid":true,"name":"Ramesh Kumar","dob":"1990-05-15","vehicle_classes":"LMV, MCWG","issuing_rto":"KA01 - Bengaluru","validity":"2019-03-01 to 2039-02-28"}', 200, 800),
('b1b2c3d4-0003-4000-b000-000000000003', 'node-3', 'respond_webhook', NULL, '{"valid":true,"name":"Ramesh Kumar","dob":"1990-05-15","vehicle_classes":"LMV, MCWG","issuing_rto":"KA01 - Bengaluru","validity":"2019-03-01 to 2039-02-28"}', 200, 50),

-- 4. PAN Verification
('b1b2c3d4-0004-4000-b000-000000000004', 'node-1', 'webhook', '{"pan_number":"ABCDE1234F"}', '{"pan_number":"ABCDE1234F"}', 200, 100),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-2', 'http_request', '{"pan_number":"ABCDE1234F"}', '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}', 200, 500),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-3', 'respond_webhook', NULL, '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}', 200, 50),

-- 5. Passport
('b1b2c3d4-0005-4000-b000-000000000005', 'node-1', 'webhook', '{"dob":"1990-05-15","file_number":"A1234567"}', '{"dob":"1990-05-15","file_number":"A1234567"}', 200, 100),
('b1b2c3d4-0005-4000-b000-000000000005', 'node-2', 'http_request', '{"dob":"1990-05-15","file_number":"A1234567"}', '{"valid":true,"name":"Ramesh Kumar","passport_type":"P","nationality":"Indian","place_of_issue":"Bengaluru","expiry_date":"2030-01-14"}', 200, 1200),
('b1b2c3d4-0005-4000-b000-000000000005', 'node-3', 'respond_webhook', NULL, '{"valid":true,"name":"Ramesh Kumar","passport_type":"P","nationality":"Indian","place_of_issue":"Bengaluru","expiry_date":"2030-01-14"}', 200, 50),

-- 6. Voter ID
('b1b2c3d4-0006-4000-b000-000000000006', 'node-1', 'webhook', '{"epic_number":"ABC1234567"}', '{"epic_number":"ABC1234567"}', 200, 100),
('b1b2c3d4-0006-4000-b000-000000000006', 'node-2', 'http_request', '{"epic_number":"ABC1234567"}', '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}', 200, 1000),
('b1b2c3d4-0006-4000-b000-000000000006', 'node-3', 'respond_webhook', NULL, '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}', 200, 50),

-- 7. Bank A/C
('b1b2c3d4-0007-4000-b000-000000000007', 'node-1', 'webhook', '{"account_number":"50200012345678","ifsc":"HDFC0001234"}', '{"account_number":"50200012345678","ifsc":"HDFC0001234"}', 200, 100),
('b1b2c3d4-0007-4000-b000-000000000007', 'node-2', 'http_request', '{"account_number":"50200012345678","ifsc":"HDFC0001234"}', '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}', 200, 1200),
('b1b2c3d4-0007-4000-b000-000000000007', 'node-3', 'respond_webhook', NULL, '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}', 200, 50),

-- 8. Bank Statement
('b1b2c3d4-0008-4000-b000-000000000008', 'node-1', 'webhook', '{"report_id":"RPT001","bank_name":"hdfc"}', '{"report_id":"RPT001","bank_name":"hdfc"}', 200, 100),
('b1b2c3d4-0008-4000-b000-000000000008', 'node-2', 'http_request', '{"report_id":"RPT001","bank_name":"hdfc"}', '{"monthly_income":85000,"monthly_expenses":52000,"avg_balance":145000,"credit_score_indicator":"good","loan_emis_detected":2}', 200, 4000),
('b1b2c3d4-0008-4000-b000-000000000008', 'node-3', 'respond_webhook', NULL, '{"monthly_income":85000,"monthly_expenses":52000,"avg_balance":145000,"credit_score_indicator":"good","loan_emis_detected":2}', 200, 50),

-- 9. CKYC
('b1b2c3d4-0009-4000-b000-000000000009', 'node-1', 'webhook', '{"pan_number":"ABCDE1234F","dob":"1990-05-15"}', '{"pan_number":"ABCDE1234F","dob":"1990-05-15"}', 200, 100),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-2', 'http_request', '{"pan_number":"ABCDE1234F","dob":"1990-05-15"}', '{"ckyc_found":true,"ckyc_id":"50000012345","kyc_status":"Verified","name":"Ramesh Kumar","address":"42, MG Road, Bengaluru"}', 200, 800),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-3', 'respond_webhook', NULL, '{"ckyc_found":true,"ckyc_id":"50000012345","kyc_status":"Verified","name":"Ramesh Kumar","address":"42, MG Road, Bengaluru"}', 200, 50),

-- 10. CRIF
('b1b2c3d4-0010-4000-b000-000000000010', 'node-1', 'webhook', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar","mobile_number":"9876543210"}', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar","mobile_number":"9876543210"}', 200, 100),
('b1b2c3d4-0010-4000-b000-000000000010', 'node-2', 'http_request', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar"}', '{"credit_score":742,"score_range":"Good","active_loans":2,"total_outstanding":450000,"payment_history":"98% on-time","credit_utilization":"32%"}', 200, 2500),
('b1b2c3d4-0010-4000-b000-000000000010', 'node-3', 'respond_webhook', NULL, '{"credit_score":742,"score_range":"Good","active_loans":2,"total_outstanding":450000,"payment_history":"98% on-time","credit_utilization":"32%"}', 200, 50),

-- 11. Equifax
('b1b2c3d4-0011-4000-b000-000000000011', 'node-1', 'webhook', '{"dob":"1990-05-15","pan_number":"ABCDE1234F","mobile_number":"9876543210","address":"42 MG Road","pincode":"560001","first_name":"Ramesh","last_name":"Kumar"}', '{"dob":"1990-05-15","pan_number":"ABCDE1234F","mobile_number":"9876543210","address":"42 MG Road","pincode":"560001","first_name":"Ramesh","last_name":"Kumar"}', 200, 100),
('b1b2c3d4-0011-4000-b000-000000000011', 'node-2', 'http_request', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar"}', '{"credit_score":735,"report_date":"2025-02-26","accounts_summary":"Total: 5, Active: 3, Closed: 2, Overdue: 0","enquiry_count":4,"oldest_account":"2015-06-01"}', 200, 3000),
('b1b2c3d4-0011-4000-b000-000000000011', 'node-3', 'respond_webhook', NULL, '{"credit_score":735,"report_date":"2025-02-26","accounts_summary":"Total: 5, Active: 3, Closed: 2, Overdue: 0","enquiry_count":4,"oldest_account":"2015-06-01"}', 200, 50),

-- 12. ScoreMe
('b1b2c3d4-0012-4000-b000-000000000012', 'node-1', 'webhook', '{"report_type":"crif"}', '{"report_type":"crif"}', 200, 100),
('b1b2c3d4-0012-4000-b000-000000000012', 'node-2', 'http_request', '{"report_type":"crif"}', '{"affordability_index":0.72,"risk_category":"Low Risk","recommended_loan_amount":500000,"monthly_emi_capacity":15000,"debt_to_income_ratio":0.28}', 200, 3500),
('b1b2c3d4-0012-4000-b000-000000000012', 'node-3', 'respond_webhook', NULL, '{"affordability_index":0.72,"risk_category":"Low Risk","recommended_loan_amount":500000,"monthly_emi_capacity":15000,"debt_to_income_ratio":0.28}', 200, 50),

-- 13. CIN
('b1b2c3d4-0013-4000-b000-000000000013', 'node-1', 'webhook', '{"cin":"U72200HR2019PTC082345"}', '{"cin":"U72200HR2019PTC082345"}', 200, 100),
('b1b2c3d4-0013-4000-b000-000000000013', 'node-2', 'http_request', '{"cin":"U72200HR2019PTC082345"}', '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd","status":"Active","incorporation_date":"2019-03-15","registered_office":"Gurugram, Haryana","authorized_capital":10000000}', 200, 800),
('b1b2c3d4-0013-4000-b000-000000000013', 'node-3', 'respond_webhook', NULL, '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd","status":"Active","incorporation_date":"2019-03-15","registered_office":"Gurugram, Haryana","authorized_capital":10000000}', 200, 50),

-- 14. Drug License
('b1b2c3d4-0014-4000-b000-000000000014', 'node-1', 'webhook', '{"license_number":"KA-BLR-2020-001234","state":"karnataka"}', '{"license_number":"KA-BLR-2020-001234","state":"karnataka"}', 200, 100),
('b1b2c3d4-0014-4000-b000-000000000014', 'node-2', 'http_request', '{"license_number":"KA-BLR-2020-001234","state":"karnataka"}', '{"valid":true,"firm_name":"MedPharm Distributors","license_type":"Wholesale","validity":"2020-01-01 to 2025-12-31","drugs_category":"Schedule H"}', 200, 1200),
('b1b2c3d4-0014-4000-b000-000000000014', 'node-3', 'respond_webhook', NULL, '{"valid":true,"firm_name":"MedPharm Distributors","license_type":"Wholesale","validity":"2020-01-01 to 2025-12-31","drugs_category":"Schedule H"}', 200, 50),

-- 15. FSSAI
('b1b2c3d4-0015-4000-b000-000000000015', 'node-1', 'webhook', '{"fssai_number":"10020011000123"}', '{"fssai_number":"10020011000123"}', 200, 100),
('b1b2c3d4-0015-4000-b000-000000000015', 'node-2', 'http_request', '{"fssai_number":"10020011000123"}', '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd","license_type":"State License","expiry_date":"2026-03-31","address":"Bengaluru, Karnataka"}', 200, 1000),
('b1b2c3d4-0015-4000-b000-000000000015', 'node-3', 'respond_webhook', NULL, '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd","license_type":"State License","expiry_date":"2026-03-31","address":"Bengaluru, Karnataka"}', 200, 50),

-- 16. GST Analysis
('b1b2c3d4-0016-4000-b000-000000000016', 'node-1', 'webhook', '{"gstin":"29BBCDE2345F1Z8","mobile_number":"9876543210","from_date":"2024-01-01","to_date":"2024-12-31"}', '{"gstin":"29BBCDE2345F1Z8","mobile_number":"9876543210","from_date":"2024-01-01","to_date":"2024-12-31"}', 200, 100),
('b1b2c3d4-0016-4000-b000-000000000016', 'node-2', 'http_request', '{"gstin":"29BBCDE2345F1Z8","from_date":"2024-01-01","to_date":"2024-12-31"}', '{"filing_compliance":95.8,"avg_monthly_turnover":2500000,"risk_score":"low","gstr1_filed":12,"gstr3b_filed":11,"annual_turnover":30000000}', 200, 2000),
('b1b2c3d4-0016-4000-b000-000000000016', 'node-3', 'respond_webhook', NULL, '{"filing_compliance":95.8,"avg_monthly_turnover":2500000,"risk_score":"low","gstr1_filed":12,"gstr3b_filed":11,"annual_turnover":30000000}', 200, 50),

-- 17. GST Verification
('b1b2c3d4-0017-4000-b000-000000000017', 'node-1', 'webhook', '{"gstin":"29BBCDE2345F1Z8"}', '{"gstin":"29BBCDE2345F1Z8"}', 200, 100),
('b1b2c3d4-0017-4000-b000-000000000017', 'node-2', 'http_request', '{"gstin":"29BBCDE2345F1Z8"}', '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}', 200, 600),
('b1b2c3d4-0017-4000-b000-000000000017', 'node-3', 'respond_webhook', NULL, '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}', 200, 50),

-- 18. ITR Analysis
('b1b2c3d4-0018-4000-b000-000000000018', 'node-1', 'webhook', '{"pan_number":"ABCDE1234F","mobile_number":"9876543210"}', '{"pan_number":"ABCDE1234F","mobile_number":"9876543210"}', 200, 100),
('b1b2c3d4-0018-4000-b000-000000000018', 'node-2', 'http_request', '{"pan_number":"ABCDE1234F","assessment_year":"2024-25"}', '{"gross_income":1200000,"tax_paid":85000,"itr_form":"ITR-1","filing_date":"2024-07-28","refund_status":"Processed","total_deductions":150000}', 200, 2500),
('b1b2c3d4-0018-4000-b000-000000000018', 'node-3', 'respond_webhook', NULL, '{"gross_income":1200000,"tax_paid":85000,"itr_form":"ITR-1","filing_date":"2024-07-28","refund_status":"Processed","total_deductions":150000}', 200, 50),

-- 19. MCA Analysis
('b1b2c3d4-0019-4000-b000-000000000019', 'node-1', 'webhook', '{"cin":"U72200HR2019PTC082345"}', '{"cin":"U72200HR2019PTC082345"}', 200, 100),
('b1b2c3d4-0019-4000-b000-000000000019', 'node-2', 'http_request', '{"cin":"U72200HR2019PTC082345"}', '{"company_name":"DigiVerify Solutions Pvt Ltd","directors":"Rajesh Sharma (Director), Priya Mehta (Director)","charges":0,"compliance_score":98.5,"annual_filings_up_to_date":true}', 200, 1800),
('b1b2c3d4-0019-4000-b000-000000000019', 'node-3', 'respond_webhook', NULL, '{"company_name":"DigiVerify Solutions Pvt Ltd","directors":"Rajesh Sharma (Director), Priya Mehta (Director)","charges":0,"compliance_score":98.5,"annual_filings_up_to_date":true}', 200, 50),

-- 20. Udyam
('b1b2c3d4-0020-4000-b000-000000000020', 'node-1', 'webhook', '{"udyam_number":"UDYAM-KA-01-0012345"}', '{"udyam_number":"UDYAM-KA-01-0012345"}', 200, 100),
('b1b2c3d4-0020-4000-b000-000000000020', 'node-2', 'http_request', '{"udyam_number":"UDYAM-KA-01-0012345"}', '{"valid":true,"enterprise_name":"TechSoft Solutions","classification":"Micro","activity_type":"Services","date_of_registration":"2021-04-15","district":"Bengaluru Urban"}', 200, 800),
('b1b2c3d4-0020-4000-b000-000000000020', 'node-3', 'respond_webhook', NULL, '{"valid":true,"enterprise_name":"TechSoft Solutions","classification":"Micro","activity_type":"Services","date_of_registration":"2021-04-15","district":"Bengaluru Urban"}', 200, 50),

-- 21. Employment History
('b1b2c3d4-0021-4000-b000-000000000021', 'node-1', 'webhook', '{"uan":"100012345678"}', '{"uan":"100012345678"}', 200, 100),
('b1b2c3d4-0021-4000-b000-000000000021', 'node-2', 'http_request', '{"uan":"100012345678"}', '{"uan":"100012345678","member_name":"Ramesh Kumar","employers":"TCS (2015-2019), Infosys (2020-present)","total_service_years":9.7,"last_contribution":"2025-01-15"}', 200, 2000),
('b1b2c3d4-0021-4000-b000-000000000021', 'node-3', 'respond_webhook', NULL, '{"uan":"100012345678","member_name":"Ramesh Kumar","employers":"TCS (2015-2019), Infosys (2020-present)","total_service_years":9.7,"last_contribution":"2025-01-15"}', 200, 50),

-- 22. Find UAN
('b1b2c3d4-0022-4000-b000-000000000022', 'node-1', 'webhook', '{"mobile_number":"9876543210"}', '{"mobile_number":"9876543210"}', 200, 100),
('b1b2c3d4-0022-4000-b000-000000000022', 'node-2', 'http_request', '{"mobile_number":"9876543210"}', '{"uan_found":true,"uan":"100012345678","member_name":"Ramesh Kumar","establishment":"Infosys BPO Ltd","date_of_joining":"2020-01-15"}', 200, 1000),
('b1b2c3d4-0022-4000-b000-000000000022', 'node-3', 'respond_webhook', NULL, '{"uan_found":true,"uan":"100012345678","member_name":"Ramesh Kumar","establishment":"Infosys BPO Ltd","date_of_joining":"2020-01-15"}', 200, 50),

-- 23. PAN OCR
('b1b2c3d4-0023-4000-b000-000000000023', 'node-1', 'webhook', '{"pan_image":"<uploaded>"}', '{"pan_image":"<base64>"}', 200, 100),
('b1b2c3d4-0023-4000-b000-000000000023', 'node-2', 'http_request', '{"image_base64":"<base64>","image_format":"jpeg"}', '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990","confidence_score":0.97}', 200, 1800),
('b1b2c3d4-0023-4000-b000-000000000023', 'node-3', 'respond_webhook', NULL, '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990","confidence_score":0.97}', 200, 50),

-- 24. RC Full
('b1b2c3d4-0024-4000-b000-000000000024', 'node-1', 'webhook', '{"registration_number":"KA01AB1234"}', '{"registration_number":"KA01AB1234"}', 200, 100),
('b1b2c3d4-0024-4000-b000-000000000024', 'node-2', 'http_request', '{"registration_number":"KA01AB1234"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","rto":"KA01 - Bengaluru"}', 200, 1000),
('b1b2c3d4-0024-4000-b000-000000000024', 'node-3', 'respond_webhook', NULL, '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","rto":"KA01 - Bengaluru"}', 200, 50),

-- 25. RC Lite
('b1b2c3d4-0025-4000-b000-000000000025', 'node-1', 'webhook', '{"registration_number":"KA01AB1234"}', '{"registration_number":"KA01AB1234"}', 200, 100),
('b1b2c3d4-0025-4000-b000-000000000025', 'node-2', 'http_request', '{"registration_number":"KA01AB1234"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","registration_status":"Active","maker":"Maruti","fuel_type":"Petrol"}', 200, 500),
('b1b2c3d4-0025-4000-b000-000000000025', 'node-3', 'respond_webhook', NULL, '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","registration_status":"Active","maker":"Maruti","fuel_type":"Petrol"}', 200, 50);


-- ============================================
-- NODE EXECUTION DATA (25 APIs × 3 nodes = 75 rows)
-- ============================================
-- node-1 (webhook): input_data='{}', output_data = body + headers + method
-- node-2 (httpRequest): input_data = request fields, output_data = API response
-- node-3 (respond): input_data = node-2 output subset, output_data = full response
-- ============================================

INSERT INTO node_execution_data (api_id, node_id, input_data, output_data, status_code, delay_ms) VALUES

-- 1. Aadhaar Verification (DigiVerify — x-api-key)
('b1b2c3d4-0001-4000-b000-000000000001', 'node-1', '{}', '{"body":{"aadhaar_number":"998877665544","consent":true},"headers":{"content-type":"application/json","x-api-key":"dv_live_abc123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-2', '{"aadhaar_number":"998877665544","consent":true}', '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}', 200, 750),
('b1b2c3d4-0001-4000-b000-000000000001', 'node-3', '{"verified":true,"name":"Ramesh Kumar"}', '{"verified":true,"name":"Ramesh Kumar","dob":"1990-05-15","gender":"M","address":"42, MG Road, Bengaluru","state":"Karnataka","district":"Bengaluru Urban","pincode":"560001"}', 200, 50),

-- 2. DigiLocker (DigiVerify — bearer token)
('b1b2c3d4-0002-4000-b000-000000000002', 'node-1', '{}', '{"body":{"mobile_number":"9876543210"},"headers":{"content-type":"application/json","authorization":"Bearer dv_live_token123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0002-4000-b000-000000000002', 'node-2', '{"mobile_number":"9876543210"}', '{"document_found":true,"issuer":"Income Tax Department","name":"Ramesh Kumar","dob":"15/05/1990"}', 200, 1000),
('b1b2c3d4-0002-4000-b000-000000000002', 'node-3', '{"document_found":true,"name":"Ramesh Kumar"}', '{"document_found":true,"issuer":"Income Tax Department","name":"Ramesh Kumar","dob":"15/05/1990"}', 200, 50),

-- 3. Driving License (DigiVerify — x-api-key)
('b1b2c3d4-0003-4000-b000-000000000003', 'node-1', '{}', '{"body":{"dl_number":"KA0120190001234","dob":"1990-05-15"},"headers":{"content-type":"application/json","x-api-key":"dv_live_abc123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0003-4000-b000-000000000003', 'node-2', '{"dl_number":"KA0120190001234","dob":"1990-05-15"}', '{"valid":true,"name":"Ramesh Kumar","dob":"1990-05-15","vehicle_classes":"LMV, MCWG","issuing_rto":"KA01 - Bengaluru","validity":"2019-03-01 to 2039-02-28"}', 200, 800),
('b1b2c3d4-0003-4000-b000-000000000003', 'node-3', '{"valid":true,"name":"Ramesh Kumar"}', '{"valid":true,"name":"Ramesh Kumar","dob":"1990-05-15","vehicle_classes":"LMV, MCWG","issuing_rto":"KA01 - Bengaluru","validity":"2019-03-01 to 2039-02-28"}', 200, 50),

-- 4. PAN Verification (DigiVerify — x-api-key)
('b1b2c3d4-0004-4000-b000-000000000004', 'node-1', '{}', '{"body":{"pan_number":"ABCDE1234F"},"headers":{"content-type":"application/json","x-api-key":"dv_live_abc123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-2', '{"pan_number":"ABCDE1234F"}', '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}', 200, 500),
('b1b2c3d4-0004-4000-b000-000000000004', 'node-3', '{"valid":true,"name":"Ramesh Kumar"}', '{"valid":true,"name":"Ramesh Kumar","pan_status":"Active","category":"Individual"}', 200, 50),

-- 5. Passport (DigiVerify — x-api-key)
('b1b2c3d4-0005-4000-b000-000000000005', 'node-1', '{}', '{"body":{"dob":"1990-05-15","file_number":"A1234567"},"headers":{"content-type":"application/json","x-api-key":"dv_live_abc123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0005-4000-b000-000000000005', 'node-2', '{"dob":"1990-05-15","file_number":"A1234567"}', '{"valid":true,"name":"Ramesh Kumar","passport_type":"P","nationality":"Indian","place_of_issue":"Bengaluru","expiry_date":"2030-01-14"}', 200, 1200),
('b1b2c3d4-0005-4000-b000-000000000005', 'node-3', '{"valid":true,"name":"Ramesh Kumar"}', '{"valid":true,"name":"Ramesh Kumar","passport_type":"P","nationality":"Indian","place_of_issue":"Bengaluru","expiry_date":"2030-01-14"}', 200, 50),

-- 6. Voter ID (DigiVerify — x-api-key)
('b1b2c3d4-0006-4000-b000-000000000006', 'node-1', '{}', '{"body":{"epic_number":"ABC1234567"},"headers":{"content-type":"application/json","x-api-key":"dv_live_abc123"},"method":"POST"}', 200, 100),
('b1b2c3d4-0006-4000-b000-000000000006', 'node-2', '{"epic_number":"ABC1234567"}', '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}', 200, 1000),
('b1b2c3d4-0006-4000-b000-000000000006', 'node-3', '{"valid":true,"name":"Ramesh Kumar"}', '{"valid":true,"name":"Ramesh Kumar","father_name":"Suresh Kumar","constituency":"Bengaluru South","state":"Karnataka"}', 200, 50),


-- 7. Bank Account Verification (BankBridge — bearer token)
('b1b2c3d4-0007-4000-b000-000000000007', 'node-1', '{}', '{"body":{"account_number":"50200012345678","ifsc":"HDFC0001234"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0007-4000-b000-000000000007', 'node-2', '{"account_number":"50200012345678","ifsc":"HDFC0001234"}', '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}', 200, 1200),
('b1b2c3d4-0007-4000-b000-000000000007', 'node-3', '{"verified":true,"account_holder_name":"Ramesh Kumar"}', '{"verified":true,"account_holder_name":"Ramesh Kumar","account_status":"Active","bank_name":"HDFC Bank","branch":"Cyber City, Gurugram"}', 200, 50),

-- 8. Bank Statement Analysis (BankBridge — bearer token)
('b1b2c3d4-0008-4000-b000-000000000008', 'node-1', '{}', '{"body":{"report_id":"RPT001","bank_name":"hdfc"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0008-4000-b000-000000000008', 'node-2', '{"report_id":"RPT001","bank_name":"hdfc"}', '{"monthly_income":85000,"monthly_expenses":52000,"avg_balance":145000,"credit_score_indicator":"good","loan_emis_detected":2}', 200, 4000),
('b1b2c3d4-0008-4000-b000-000000000008', 'node-3', '{"monthly_income":85000,"credit_score_indicator":"good"}', '{"monthly_income":85000,"monthly_expenses":52000,"avg_balance":145000,"credit_score_indicator":"good","loan_emis_detected":2}', 200, 50),

-- 9. CKYC Search (BankBridge — bearer token)
('b1b2c3d4-0009-4000-b000-000000000009', 'node-1', '{}', '{"body":{"pan_number":"ABCDE1234F","dob":"1990-05-15"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-2', '{"pan_number":"ABCDE1234F","dob":"1990-05-15"}', '{"ckyc_found":true,"ckyc_id":"50000012345","kyc_status":"Verified","name":"Ramesh Kumar","address":"42, MG Road, Bengaluru"}', 200, 800),
('b1b2c3d4-0009-4000-b000-000000000009', 'node-3', '{"ckyc_found":true,"name":"Ramesh Kumar"}', '{"ckyc_found":true,"ckyc_id":"50000012345","kyc_status":"Verified","name":"Ramesh Kumar","address":"42, MG Road, Bengaluru"}', 200, 50),

-- 10. CRIF Score (BankBridge — bearer token)
('b1b2c3d4-0010-4000-b000-000000000010', 'node-1', '{}', '{"body":{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar","mobile_number":"9876543210"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0010-4000-b000-000000000010', 'node-2', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar"}', '{"credit_score":742,"score_range":"Good","active_loans":2,"total_outstanding":450000,"payment_history":"98% on-time","credit_utilization":"32%"}', 200, 2500),
('b1b2c3d4-0010-4000-b000-000000000010', 'node-3', '{"credit_score":742,"score_range":"Good"}', '{"credit_score":742,"score_range":"Good","active_loans":2,"total_outstanding":450000,"payment_history":"98% on-time","credit_utilization":"32%"}', 200, 50),

-- 11. Equifax Report (BankBridge — bearer token)
('b1b2c3d4-0011-4000-b000-000000000011', 'node-1', '{}', '{"body":{"dob":"1990-05-15","pan_number":"ABCDE1234F","mobile_number":"9876543210","address":"42 MG Road","pincode":"560001","first_name":"Ramesh","last_name":"Kumar"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0011-4000-b000-000000000011', 'node-2', '{"pan_number":"ABCDE1234F","first_name":"Ramesh","last_name":"Kumar"}', '{"credit_score":735,"report_date":"2025-02-26","accounts_summary":"Total: 5, Active: 3, Closed: 2, Overdue: 0","enquiry_count":4,"oldest_account":"2015-06-01"}', 200, 3000),
('b1b2c3d4-0011-4000-b000-000000000011', 'node-3', '{"credit_score":735,"report_date":"2025-02-26"}', '{"credit_score":735,"report_date":"2025-02-26","accounts_summary":"Total: 5, Active: 3, Closed: 2, Overdue: 0","enquiry_count":4,"oldest_account":"2015-06-01"}', 200, 50),

-- 12. ScoreMe Analysis (BankBridge — bearer token)
('b1b2c3d4-0012-4000-b000-000000000012', 'node-1', '{}', '{"body":{"report_type":"crif"},"headers":{"content-type":"application/json","authorization":"Bearer bb_live_xyz789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0012-4000-b000-000000000012', 'node-2', '{"report_type":"crif"}', '{"affordability_index":0.72,"risk_category":"Low Risk","recommended_loan_amount":500000,"monthly_emi_capacity":15000,"debt_to_income_ratio":0.28}', 200, 3500),
('b1b2c3d4-0012-4000-b000-000000000012', 'node-3', '{"affordability_index":0.72,"risk_category":"Low Risk"}', '{"affordability_index":0.72,"risk_category":"Low Risk","recommended_loan_amount":500000,"monthly_emi_capacity":15000,"debt_to_income_ratio":0.28}', 200, 50),


-- 13. CIN Verification (ComplianceHub — x-api-key)
('b1b2c3d4-0013-4000-b000-000000000013', 'node-1', '{}', '{"body":{"cin":"U72200HR2019PTC082345"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0013-4000-b000-000000000013', 'node-2', '{"cin":"U72200HR2019PTC082345"}', '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd","status":"Active","incorporation_date":"2019-03-15","registered_office":"Gurugram, Haryana","authorized_capital":10000000}', 200, 800),
('b1b2c3d4-0013-4000-b000-000000000013', 'node-3', '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd"}', '{"valid":true,"company_name":"DigiVerify Solutions Pvt Ltd","status":"Active","incorporation_date":"2019-03-15","registered_office":"Gurugram, Haryana","authorized_capital":10000000}', 200, 50),

-- 14. Drug License Verification (ComplianceHub — x-api-key)
('b1b2c3d4-0014-4000-b000-000000000014', 'node-1', '{}', '{"body":{"license_number":"KA-BLR-2020-001234","state":"karnataka"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0014-4000-b000-000000000014', 'node-2', '{"license_number":"KA-BLR-2020-001234","state":"karnataka"}', '{"valid":true,"firm_name":"MedPharm Distributors","license_type":"Wholesale","validity":"2020-01-01 to 2025-12-31","drugs_category":"Schedule H"}', 200, 1200),
('b1b2c3d4-0014-4000-b000-000000000014', 'node-3', '{"valid":true,"firm_name":"MedPharm Distributors"}', '{"valid":true,"firm_name":"MedPharm Distributors","license_type":"Wholesale","validity":"2020-01-01 to 2025-12-31","drugs_category":"Schedule H"}', 200, 50),

-- 15. FSSAI Verification (ComplianceHub — x-api-key)
('b1b2c3d4-0015-4000-b000-000000000015', 'node-1', '{}', '{"body":{"fssai_number":"10020011000123"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0015-4000-b000-000000000015', 'node-2', '{"fssai_number":"10020011000123"}', '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd","license_type":"State License","expiry_date":"2026-03-31","address":"Bengaluru, Karnataka"}', 200, 1000),
('b1b2c3d4-0015-4000-b000-000000000015', 'node-3', '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd"}', '{"valid":true,"company_name":"Fresh Foods India Pvt Ltd","license_type":"State License","expiry_date":"2026-03-31","address":"Bengaluru, Karnataka"}', 200, 50),

-- 16. GST Analysis (ComplianceHub — x-api-key)
('b1b2c3d4-0016-4000-b000-000000000016', 'node-1', '{}', '{"body":{"gstin":"29BBCDE2345F1Z8","mobile_number":"9876543210","from_date":"2024-01-01","to_date":"2024-12-31"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0016-4000-b000-000000000016', 'node-2', '{"gstin":"29BBCDE2345F1Z8","from_date":"2024-01-01","to_date":"2024-12-31"}', '{"filing_compliance":95.8,"avg_monthly_turnover":2500000,"risk_score":"low","gstr1_filed":12,"gstr3b_filed":11,"annual_turnover":30000000}', 200, 2000),
('b1b2c3d4-0016-4000-b000-000000000016', 'node-3', '{"filing_compliance":95.8,"risk_score":"low"}', '{"filing_compliance":95.8,"avg_monthly_turnover":2500000,"risk_score":"low","gstr1_filed":12,"gstr3b_filed":11,"annual_turnover":30000000}', 200, 50),

-- 17. GST Verification (ComplianceHub — x-api-key)
('b1b2c3d4-0017-4000-b000-000000000017', 'node-1', '{}', '{"body":{"gstin":"29BBCDE2345F1Z8"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0017-4000-b000-000000000017', 'node-2', '{"gstin":"29BBCDE2345F1Z8"}', '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}', 200, 600),
('b1b2c3d4-0017-4000-b000-000000000017', 'node-3', '{"valid":true,"trade_name":"BankBridge Technologies"}', '{"valid":true,"trade_name":"BankBridge Technologies","legal_name":"BankBridge Technologies India Pvt Ltd","status":"Active","registration_date":"2020-06-01","business_type":"Private Limited"}', 200, 50),

-- 18. ITR Analysis (ComplianceHub — x-api-key)
('b1b2c3d4-0018-4000-b000-000000000018', 'node-1', '{}', '{"body":{"pan_number":"ABCDE1234F","mobile_number":"9876543210"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0018-4000-b000-000000000018', 'node-2', '{"pan_number":"ABCDE1234F","assessment_year":"2024-25"}', '{"gross_income":1200000,"tax_paid":85000,"itr_form":"ITR-1","filing_date":"2024-07-28","refund_status":"Processed","total_deductions":150000}', 200, 2500),
('b1b2c3d4-0018-4000-b000-000000000018', 'node-3', '{"gross_income":1200000,"itr_form":"ITR-1"}', '{"gross_income":1200000,"tax_paid":85000,"itr_form":"ITR-1","filing_date":"2024-07-28","refund_status":"Processed","total_deductions":150000}', 200, 50),

-- 19. MCA Analysis (ComplianceHub — x-api-key)
('b1b2c3d4-0019-4000-b000-000000000019', 'node-1', '{}', '{"body":{"cin":"U72200HR2019PTC082345"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0019-4000-b000-000000000019', 'node-2', '{"cin":"U72200HR2019PTC082345"}', '{"company_name":"DigiVerify Solutions Pvt Ltd","directors":"Rajesh Sharma (Director), Priya Mehta (Director)","charges":0,"compliance_score":98.5,"annual_filings_up_to_date":true}', 200, 1800),
('b1b2c3d4-0019-4000-b000-000000000019', 'node-3', '{"company_name":"DigiVerify Solutions Pvt Ltd","compliance_score":98.5}', '{"company_name":"DigiVerify Solutions Pvt Ltd","directors":"Rajesh Sharma (Director), Priya Mehta (Director)","charges":0,"compliance_score":98.5,"annual_filings_up_to_date":true}', 200, 50),

-- 20. Udyam Verification (ComplianceHub — x-api-key)
('b1b2c3d4-0020-4000-b000-000000000020', 'node-1', '{}', '{"body":{"udyam_number":"UDYAM-KA-01-0012345"},"headers":{"content-type":"application/json","x-api-key":"ch_live_key456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0020-4000-b000-000000000020', 'node-2', '{"udyam_number":"UDYAM-KA-01-0012345"}', '{"valid":true,"enterprise_name":"TechSoft Solutions","classification":"Micro","activity_type":"Services","date_of_registration":"2021-04-15","district":"Bengaluru Urban"}', 200, 800),
('b1b2c3d4-0020-4000-b000-000000000020', 'node-3', '{"valid":true,"enterprise_name":"TechSoft Solutions"}', '{"valid":true,"enterprise_name":"TechSoft Solutions","classification":"Micro","activity_type":"Services","date_of_registration":"2021-04-15","district":"Bengaluru Urban"}', 200, 50),


-- 21. Employment History (WorkVerify — bearer token)
('b1b2c3d4-0021-4000-b000-000000000021', 'node-1', '{}', '{"body":{"uan":"100012345678"},"headers":{"content-type":"application/json","authorization":"Bearer wv_live_emp456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0021-4000-b000-000000000021', 'node-2', '{"uan":"100012345678"}', '{"uan":"100012345678","member_name":"Ramesh Kumar","employers":"TCS (2015-2019), Infosys (2020-present)","total_service_years":9.7,"last_contribution":"2025-01-15"}', 200, 2000),
('b1b2c3d4-0021-4000-b000-000000000021', 'node-3', '{"member_name":"Ramesh Kumar","total_service_years":9.7}', '{"uan":"100012345678","member_name":"Ramesh Kumar","employers":"TCS (2015-2019), Infosys (2020-present)","total_service_years":9.7,"last_contribution":"2025-01-15"}', 200, 50),

-- 22. Find UAN (WorkVerify — bearer token)
('b1b2c3d4-0022-4000-b000-000000000022', 'node-1', '{}', '{"body":{"mobile_number":"9876543210"},"headers":{"content-type":"application/json","authorization":"Bearer wv_live_emp456"},"method":"POST"}', 200, 100),
('b1b2c3d4-0022-4000-b000-000000000022', 'node-2', '{"mobile_number":"9876543210"}', '{"uan_found":true,"uan":"100012345678","member_name":"Ramesh Kumar","establishment":"Infosys BPO Ltd","date_of_joining":"2020-01-15"}', 200, 1000),
('b1b2c3d4-0022-4000-b000-000000000022', 'node-3', '{"uan_found":true,"uan":"100012345678"}', '{"uan_found":true,"uan":"100012345678","member_name":"Ramesh Kumar","establishment":"Infosys BPO Ltd","date_of_joining":"2020-01-15"}', 200, 50),

-- 23. PAN OCR (DocuScan — bearer token)
('b1b2c3d4-0023-4000-b000-000000000023', 'node-1', '{}', '{"body":{"pan_image":"<uploaded>"},"headers":{"content-type":"application/json","authorization":"Bearer ds_live_ocr789"},"method":"POST"}', 200, 100),
('b1b2c3d4-0023-4000-b000-000000000023', 'node-2', '{"image_base64":"<base64>","image_format":"jpeg"}', '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990","confidence_score":0.97}', 200, 1800),
('b1b2c3d4-0023-4000-b000-000000000023', 'node-3', '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar"}', '{"pan_number":"ABCDE1234F","name":"Ramesh Kumar","father_name":"Suresh Kumar","dob":"15/05/1990","confidence_score":0.97}', 200, 50),

-- 24. RC Full (AutoData — x-api-key)
('b1b2c3d4-0024-4000-b000-000000000024', 'node-1', '{}', '{"body":{"registration_number":"KA01AB1234"},"headers":{"content-type":"application/json","x-api-key":"ad_live_rc321"},"method":"POST"}', 200, 100),
('b1b2c3d4-0024-4000-b000-000000000024', 'node-2', '{"registration_number":"KA01AB1234"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","rto":"KA01 - Bengaluru"}', 200, 1000),
('b1b2c3d4-0024-4000-b000-000000000024', 'node-3', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","fuel_type":"Petrol","maker_model":"Maruti Swift VXI","registration_date":"2020-03-15","insurance_valid_till":"2025-09-14","rto":"KA01 - Bengaluru"}', 200, 50),

-- 25. RC Lite (AutoData — x-api-key)
('b1b2c3d4-0025-4000-b000-000000000025', 'node-1', '{}', '{"body":{"registration_number":"KA01AB1234"},"headers":{"content-type":"application/json","x-api-key":"ad_live_rc321"},"method":"POST"}', 200, 100),
('b1b2c3d4-0025-4000-b000-000000000025', 'node-2', '{"registration_number":"KA01AB1234"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","registration_status":"Active","maker":"Maruti","fuel_type":"Petrol"}', 200, 500),
('b1b2c3d4-0025-4000-b000-000000000025', 'node-3', '{"owner_name":"Ramesh Kumar","registration_status":"Active"}', '{"owner_name":"Ramesh Kumar","vehicle_class":"LMV","registration_status":"Active","maker":"Maruti","fuel_type":"Petrol"}', 200, 50);
