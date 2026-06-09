-- ============================================
-- Add api_subcategory to apis table
-- ============================================
-- Run in pgAdmin on "finco" database
-- ============================================

ALTER TABLE apis ADD COLUMN IF NOT EXISTS api_subcategory TEXT DEFAULT NULL;

-- Update existing APIs with subcategories
UPDATE apis SET api_subcategory = 'Individual Identification' WHERE api_category = 'kyc';
UPDATE apis SET api_subcategory = 'Banking And Finance' WHERE api_category = 'bank_verification';
UPDATE apis SET api_subcategory = 'OCR' WHERE api_category = 'document_verification';
UPDATE apis SET api_subcategory = 'Other' WHERE api_category = 'fraud';
UPDATE apis SET api_subcategory = 'Other' WHERE api_subcategory IS NULL;
