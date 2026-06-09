-- ============================================
-- FINCO API Portal — Usage Logs Seed Data
-- ============================================
-- Generates ~800 realistic API usage log entries
-- spread across the last 90 days for all active APIs.
-- Run AFTER init.sql, api_usage_logs.sql, and seed_v2.sql
-- ============================================

TRUNCATE api_usage_logs CASCADE;

-- Helper: generate_series + random to create realistic data
-- We use a DO block with procedural logic for variety

DO $$
DECLARE
  v_api RECORD;
  v_i INTEGER;
  v_count INTEGER;
  v_called_at TIMESTAMPTZ;
  v_status INTEGER;
  v_response_time INTEGER;
  v_cost NUMERIC;
  v_vendor_cost NUMERIC;
  v_env TEXT;
  v_error TEXT;
  v_rand DOUBLE PRECISION;
  v_base_latency INTEGER;
  v_daily_calls INTEGER;
BEGIN

  -- Loop through each active/draft API
  FOR v_api IN
    SELECT a.id AS api_id, a.vendor_id, a.api_name, a.status,
           COALESCE(a.cost_per_call, 0) AS cost_per_call,
           COALESCE(a.vendor_cost, 0) AS vendor_cost_per,
           COALESCE(a.expected_response_time_ms, 500) AS base_latency,
           a.environment AS api_env
    FROM apis a
    WHERE a.status IN ('active', 'draft')
    ORDER BY a.api_name
  LOOP

    -- Determine call volume based on API type
    -- High-traffic: aadhaar, pan, transaction-risk, device-fingerprint, ip-intelligence
    -- Medium: bank-account, penny-drop, ifsc-lookup, document-ocr
    -- Low: face-liveness, upi, neft (draft APIs)
    v_daily_calls := CASE
      WHEN v_api.api_name IN ('aadhaar-verify', 'pan-verify', 'gst-verify') THEN 12
      WHEN v_api.api_name IN ('bank-account-verify', 'ckyc-verify', 'rc-lite') THEN 8
      WHEN v_api.api_name IN ('driving-license', 'voter-id-verify', 'digilocker', 'pan-ocr') THEN 6
      WHEN v_api.api_name IN ('passport-verify', 'fssai-verify', 'cin-verify', 'udyam-verify', 'find-uan', 'rc-full') THEN 4
      WHEN v_api.api_name IN ('crif-credit-report', 'equifax-report', 'scoreme-analysis', 'bank-statement-analysis', 'itr-analysis', 'gst-analysis', 'mca-analysis') THEN 3
      WHEN v_api.api_name IN ('employment-history', 'drug-license') THEN 2
      ELSE 2
    END;

    v_base_latency := v_api.base_latency;
    v_count := v_daily_calls * 90;  -- 90 days of data

    FOR v_i IN 1..v_count LOOP
      -- Random timestamp within last 90 days
      v_called_at := NOW() - (random() * INTERVAL '90 days');

      -- Add some hour-of-day weighting (more calls during business hours IST 9-18)
      -- Skip ~40% of calls outside business hours
      IF EXTRACT(HOUR FROM v_called_at AT TIME ZONE 'Asia/Kolkata') NOT BETWEEN 9 AND 18 THEN
        IF random() < 0.4 THEN
          CONTINUE;
        END IF;
      END IF;

      v_rand := random();

      -- Status code distribution: 94% success, 3% client error, 2% server error, 1% timeout
      v_error := NULL;
      IF v_rand < 0.94 THEN
        v_status := 200;
      ELSIF v_rand < 0.97 THEN
        v_status := CASE WHEN random() < 0.5 THEN 400 ELSE 401 END;
        v_error := CASE WHEN v_status = 400 THEN 'bad_request' ELSE 'auth_failure' END;
      ELSIF v_rand < 0.99 THEN
        v_status := 500;
        v_error := 'server_error';
      ELSE
        v_status := 408;
        v_error := 'timeout';
      END IF;

      -- Response time: base ± 40% variance, errors tend to be slower
      v_response_time := v_base_latency + (random() * v_base_latency * 0.8 - v_base_latency * 0.4)::INTEGER;
      IF v_error = 'timeout' THEN
        v_response_time := v_base_latency * 3 + (random() * 5000)::INTEGER;
      ELSIF v_error = 'server_error' THEN
        v_response_time := v_response_time + (random() * 2000)::INTEGER;
      END IF;
      -- Ensure minimum 50ms
      IF v_response_time < 50 THEN v_response_time := 50; END IF;

      -- Cost: only for successful calls on billable APIs
      IF v_status = 200 AND v_api.cost_per_call > 0 THEN
        v_cost := v_api.cost_per_call;
        v_vendor_cost := v_api.vendor_cost_per;
      ELSE
        v_cost := 0;
        v_vendor_cost := 0;
      END IF;

      -- Environment
      v_env := CASE
        WHEN v_api.api_env = 'sandbox' THEN 'sandbox'
        WHEN v_api.status = 'draft' THEN 'sandbox'
        WHEN random() < 0.9 THEN 'production'
        ELSE 'sandbox'
      END;

      INSERT INTO api_usage_logs (api_id, vendor_id, called_at, status_code, response_time_ms, cost, vendor_cost, environment, error_type)
      VALUES (v_api.api_id, v_api.vendor_id, v_called_at, v_status, v_response_time, v_cost, v_vendor_cost, v_env, v_error);

    END LOOP;

  END LOOP;

END $$;

-- Verify count
SELECT COUNT(*) AS total_usage_logs FROM api_usage_logs;
SELECT api_id, COUNT(*) AS calls FROM api_usage_logs GROUP BY api_id ORDER BY calls DESC;
