-- ============================================
-- NODE EXECUTION DATA TABLE
-- ============================================
-- Stores pre-configured input/output data per node per flow.
-- When a node "executes" during demo, it reads its output from here.
-- This lets you set up realistic demo data in the backend.
-- ============================================

CREATE TABLE IF NOT EXISTS node_execution_data (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_id          UUID NOT NULL REFERENCES apis(id) ON DELETE CASCADE,
    node_id         TEXT NOT NULL,
    input_data      JSONB DEFAULT '{}'::jsonb,
    output_data     JSONB DEFAULT '{}'::jsonb,
    status_code     INTEGER DEFAULT 200,
    delay_ms        INTEGER DEFAULT 500,
    error_message   TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(api_id, node_id)
);

CREATE INDEX IF NOT EXISTS idx_node_execution_data_api_id ON node_execution_data(api_id);
CREATE INDEX IF NOT EXISTS idx_node_execution_data_node_id ON node_execution_data(node_id);

-- Auto-update timestamp
CREATE TRIGGER node_execution_data_updated_at
    BEFORE UPDATE ON node_execution_data
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
