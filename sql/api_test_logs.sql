-- ============================================
-- FINCO API Portal — API Test Logs & Config
-- ============================================
-- Stores per-API test form configuration (dynamic fields)
-- and test execution logs with request/response data.
-- ============================================

-- Config: defines which fields appear in the test form
-- and which fields appear in the response detail popup per API
CREATE TABLE IF NOT EXISTS api_test_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_id UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  -- input_fields: array of field definitions for the test form
  -- e.g. [{"key":"mobile_number","label":"Enter Mobile Number","type":"text","required":true}, ...]
  input_fields JSONB NOT NULL DEFAULT '[]',
  -- response_fields: array of field keys to display in the detail popup
  -- e.g. [{"key":"gender","label":"Gender"}, {"key":"dob","label":"Dob"}, ...]
  response_fields JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(api_id)
);

-- Test execution logs
CREATE TABLE IF NOT EXISTS api_test_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  api_id UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
  request_id TEXT NOT NULL,           -- e.g. AAD_80, PAN_12
  request_data JSONB NOT NULL DEFAULT '{}',   -- the submitted form values
  response_data JSONB DEFAULT '{}',           -- the simulated response
  status TEXT NOT NULL DEFAULT 'completed',   -- completed, pending, failed
  status_code INTEGER DEFAULT 200,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_test_logs_api_id ON api_test_logs(api_id);
CREATE INDEX IF NOT EXISTS idx_api_test_logs_executed_at ON api_test_logs(executed_at DESC);
