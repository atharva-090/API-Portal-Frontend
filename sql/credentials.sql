-- ============================================
-- FINCO API Portal — Credentials Table
-- ============================================
-- Run this in pgAdmin on the "finco" database
-- after running init.sql
-- ============================================

CREATE TABLE IF NOT EXISTS credentials (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL DEFAULT 'Unnamed credential',
    auth_type       TEXT NOT NULL,  -- basic_auth, header_auth, jwt_auth, api_key, bearer_token
    
    -- Basic Auth fields
    username        TEXT,
    password        TEXT,
    
    -- Header Auth fields
    header_name     TEXT,
    header_value    TEXT,
    
    -- JWT Auth fields
    jwt_secret      TEXT,
    jwt_algorithm   TEXT DEFAULT 'HS256',
    
    -- API Key fields
    api_key_name    TEXT,
    api_key_value   TEXT,
    api_key_location TEXT DEFAULT 'header',  -- header, query
    
    -- Bearer Token fields
    bearer_token    TEXT,
    
    -- Domain restrictions
    allowed_domains TEXT DEFAULT 'all',  -- all, specific, none
    domain_list     TEXT,                -- comma-separated domains
    
    -- Metadata
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER credentials_updated_at
    BEFORE UPDATE ON credentials
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE INDEX idx_credentials_auth_type ON credentials(auth_type);
