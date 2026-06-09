-- ============================================
-- FINCO API Portal — API Usage Logs Table
-- ============================================
-- Stores simulated API call metering data for
-- usage reports, latency analysis, cost tracking.
-- Run in pgAdmin on the "finco" database.
-- ============================================

CREATE TABLE IF NOT EXISTS api_usage_logs (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_id          UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
    vendor_id       UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    called_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status_code     INTEGER NOT NULL DEFAULT 200,
    response_time_ms INTEGER NOT NULL DEFAULT 500,
    cost            NUMERIC(10,4) DEFAULT 0,
    vendor_cost     NUMERIC(10,4) DEFAULT 0,
    environment     TEXT DEFAULT 'production',
    error_type      TEXT DEFAULT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_usage_logs_api_id ON api_usage_logs(api_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_vendor_id ON api_usage_logs(vendor_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_called_at ON api_usage_logs(called_at);
CREATE INDEX IF NOT EXISTS idx_usage_logs_status_code ON api_usage_logs(status_code);
