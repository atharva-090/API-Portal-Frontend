-- ============================================
-- FINCO API Portal — Database Init Script
-- ============================================
-- Instructions:
--   1. Open pgAdmin
--   2. Create a new database called "finco"
--   3. Open Query Tool on that database
--   4. Paste this entire script and run it
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. VENDORS TABLE
-- ============================================
CREATE TABLE vendors (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Basic Information
    vendor_name             TEXT NOT NULL,
    vendor_legal_name       TEXT,
    vendor_type             TEXT NOT NULL DEFAULT 'other',
    vendor_category         TEXT,
    status                  TEXT NOT NULL DEFAULT 'onboarding',
    onboarding_date         DATE,
    description             TEXT,
    
    -- Contact Details
    contact_person_name     TEXT NOT NULL,
    contact_designation     TEXT,
    email                   TEXT NOT NULL,
    phone                   TEXT NOT NULL,
    alternate_phone         TEXT,
    support_email           TEXT,
    support_phone           TEXT,
    website_url             TEXT,
    
    -- Address
    address_line1           TEXT NOT NULL,
    address_line2           TEXT,
    city                    TEXT NOT NULL,
    state                   TEXT NOT NULL,
    country                 TEXT NOT NULL DEFAULT 'India',
    pincode                 TEXT NOT NULL,
    
    -- Compliance & Legal
    pan_number              TEXT,
    gst_number              TEXT,
    cin                     TEXT,
    msme_registered         BOOLEAN DEFAULT FALSE,
    contract_start_date     DATE,
    contract_end_date       DATE,
    nda_signed              BOOLEAN DEFAULT FALSE,
    compliance_status       TEXT DEFAULT 'pending',
    risk_rating             TEXT DEFAULT 'low',
    
    -- Financial & Billing
    payment_terms           TEXT,
    currency                TEXT DEFAULT 'INR',
    bank_account_name       TEXT,
    bank_account_number     TEXT,
    ifsc_swift              TEXT,
    bank_name               TEXT,
    billing_email           TEXT,
    billing_contact_person  TEXT,
    
    -- Service & API Details
    services_provided       TEXT[],
    api_integration_available BOOLEAN DEFAULT FALSE,
    api_base_url            TEXT,
    sla_percentage          NUMERIC,
    rate_limit              INTEGER,
    pricing_model           TEXT,
    sandbox_available       BOOLEAN DEFAULT FALSE,
    production_access       BOOLEAN DEFAULT FALSE,
    
    -- Internal
    vendor_owner            TEXT,
    business_unit           TEXT,
    priority_vendor         BOOLEAN DEFAULT FALSE,
    tags                    TEXT[],
    remarks                 TEXT,
    
    -- Timestamps
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 2. APIS TABLE
-- ============================================
CREATE TABLE apis (
    id                          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id                   UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
    
    -- Basic Info
    api_name                    TEXT NOT NULL,
    api_display_name            TEXT,
    api_category                TEXT,
    api_subcategory             TEXT,
    api_version                 TEXT DEFAULT 'v1.0',
    description                 TEXT,
    status                      TEXT NOT NULL DEFAULT 'draft',
    environment                 TEXT DEFAULT 'sandbox',
    
    -- Access & Endpoint
    public_endpoint_url         TEXT,
    http_method                 TEXT DEFAULT 'POST',
    auth_type                   TEXT DEFAULT 'none',
    timeout_ms                  INTEGER DEFAULT 30000,
    retry_policy                TEXT,
    idempotency_supported       BOOLEAN DEFAULT FALSE,
    
    -- Rate Limiting
    rate_limit_enabled          BOOLEAN DEFAULT FALSE,
    requests_per_minute         INTEGER,
    requests_per_hour           INTEGER,
    requests_per_day            INTEGER,
    burst_limit                 INTEGER,
    concurrency_limit           INTEGER,
    throttling_strategy         TEXT,
    
    -- Pricing & Billing
    pricing_model               TEXT,
    cost_per_call               NUMERIC,
    currency                    TEXT DEFAULT 'INR',
    minimum_billing_unit        INTEGER,
    vendor_cost                 NUMERIC,
    margin_percentage           NUMERIC,
    is_billable                 BOOLEAN DEFAULT TRUE,
    billing_category            TEXT,
    
    -- SLA & Monitoring
    expected_response_time_ms   INTEGER,
    sla_percentage              NUMERIC,
    alert_threshold             INTEGER,
    circuit_breaker_enabled     BOOLEAN DEFAULT FALSE,
    health_check_url            TEXT,
    is_critical                 BOOLEAN DEFAULT FALSE,
    
    -- Request/Response
    request_schema              JSONB,
    response_schema             JSONB,
    sample_request              JSONB,
    sample_response             JSONB,
    error_mapping_enabled       BOOLEAN DEFAULT FALSE,
    response_transformation_required BOOLEAN DEFAULT FALSE,
    
    -- Flow reference
    flow_id                     TEXT,
    flow_version                TEXT,
    flow_data                   JSONB,
    
    -- Internal
    api_owner                   TEXT,
    product_owner               TEXT,
    tags                        TEXT[],
    remarks                     TEXT,
    
    -- Timestamps
    created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 3. API FLOWS TABLE (Canvas data)
-- ============================================
CREATE TABLE api_flows (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_id              UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
    flow_name           TEXT,
    nodes               JSONB NOT NULL DEFAULT '[]'::jsonb,
    edges               JSONB NOT NULL DEFAULT '[]'::jsonb,
    version             TEXT,
    last_published_at   TIMESTAMPTZ,
    is_draft            BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 4. SIMULATED RESPONSES TABLE
-- ============================================
CREATE TABLE simulated_responses (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_id              UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
    node_id             TEXT NOT NULL,
    node_type           TEXT NOT NULL,
    request_data        JSONB,
    response_data       JSONB,
    status_code         INTEGER DEFAULT 200,
    delay_ms            INTEGER DEFAULT 500,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- 5. AUTO-UPDATE TIMESTAMPS (trigger)
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER vendors_updated_at
    BEFORE UPDATE ON vendors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER apis_updated_at
    BEFORE UPDATE ON apis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER api_flows_updated_at
    BEFORE UPDATE ON api_flows
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 6. INDEXES
-- ============================================
CREATE INDEX idx_vendors_status ON vendors(status);
CREATE INDEX idx_vendors_type ON vendors(vendor_type);
CREATE INDEX idx_apis_vendor_id ON apis(vendor_id);
CREATE INDEX idx_apis_status ON apis(status);
CREATE INDEX idx_api_flows_api_id ON api_flows(api_id);
CREATE INDEX idx_simulated_responses_api_id ON simulated_responses(api_id);
CREATE INDEX idx_simulated_responses_node_id ON simulated_responses(node_id);

-- ============================================
-- DONE! Your FINCO database is ready.
-- ============================================
