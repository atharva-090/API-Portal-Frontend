-- ============================================
-- FINCO API Portal — Clear All Data
-- ============================================
-- Run this in pgAdmin before re-running seed.sql
-- ============================================

TRUNCATE
  api_test_logs,
  api_test_config,
  api_usage_logs,
  node_execution_data,
  simulated_responses,
  api_flows,
  credentials,
  apis,
  vendors
CASCADE;
