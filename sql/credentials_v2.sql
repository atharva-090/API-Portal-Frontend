-- ============================================
-- FINCO API Portal — Credentials Table v2
-- ============================================
-- Run this in pgAdmin on the "finco" database
-- Adds columns for Custom Auth, Digest Auth,
-- OAuth1, OAuth2, and Query Auth
-- ============================================

-- Custom Auth
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS custom_auth_json TEXT;

-- OAuth1
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_authorization_url TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_access_token_url TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_consumer_key TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_consumer_secret TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_request_token_url TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth1_signature_method TEXT DEFAULT 'HMAC-SHA1';

-- OAuth2
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_grant_type TEXT DEFAULT 'authorization_code';
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_authorization_url TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_access_token_url TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_client_id TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_client_secret TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_scope TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS oauth2_auth_type TEXT DEFAULT 'header';

-- Query Auth
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS query_auth_name TEXT;
ALTER TABLE credentials ADD COLUMN IF NOT EXISTS query_auth_value TEXT;
