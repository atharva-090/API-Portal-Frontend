import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import pool from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

// ── Helper ──
const q = (text, params) => pool.query(text, params);

// Convert comma-separated string to Postgres array, or pass through if already array
const toArray = (val) => {
  if (!val) return null;
  if (Array.isArray(val)) return val;
  if (typeof val === 'string' && val.trim()) {
    return val.split(',').map(s => s.trim()).filter(Boolean);
  }
  return null;
};

// ══════════════════════════════════════
// VENDORS
// ══════════════════════════════════════
app.get('/api/vendors', async (_req, res) => {
  const { rows } = await q('SELECT * FROM vendors ORDER BY created_at DESC');
  res.json(rows);
});

app.get('/api/vendors/:id', async (req, res) => {
  const { rows } = await q('SELECT * FROM vendors WHERE id = $1', [req.params.id]);
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
});

app.post('/api/vendors', async (req, res) => {
  try {
  const b = req.body;
  const { rows } = await q(
    `INSERT INTO vendors (vendor_name, vendor_legal_name, vendor_type, vendor_category, status, onboarding_date, description,
      contact_person_name, contact_designation, email, phone, alternate_phone, support_email, support_phone, website_url,
      address_line1, address_line2, city, state, country, pincode,
      pan_number, gst_number, cin, msme_registered, contract_start_date, contract_end_date, nda_signed, compliance_status, risk_rating,
      payment_terms, currency, bank_account_name, bank_account_number, ifsc_swift, bank_name, billing_email, billing_contact_person,
      services_provided, api_integration_available, api_base_url, sla_percentage, rate_limit, pricing_model, sandbox_available, production_access,
      vendor_owner, business_unit, priority_vendor, tags, remarks, verification_status)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41,$42,$43,$44,$45,$46,$47,$48,$49,$50,$51,$52)
    RETURNING *`,
    [b.vendor_name, b.vendor_legal_name, b.vendor_type, b.vendor_category, b.status || 'onboarding', b.onboarding_date || null, b.description,
     b.contact_person_name, b.contact_designation, b.email, b.phone, b.alternate_phone, b.support_email, b.support_phone, b.website_url,
     b.address_line1, b.address_line2, b.city, b.state, b.country || 'India', b.pincode,
     b.pan_number, b.gst_number, b.cin, b.msme_registered || false, b.contract_start_date || null, b.contract_end_date || null, b.nda_signed || false, b.compliance_status, b.risk_rating,
     b.payment_terms, b.currency || 'INR', b.bank_account_name, b.bank_account_number, b.ifsc_swift, b.bank_name, b.billing_email, b.billing_contact_person,
     b.services_provided ? toArray(b.services_provided) : null, b.api_integration_available || false, b.api_base_url, b.sla_percentage || null, b.rate_limit || null, b.pricing_model, b.sandbox_available || false, b.production_access || false,
     b.vendor_owner, b.business_unit, b.priority_vendor || false, b.tags ? toArray(b.tags) : null, b.remarks, b.verification_status || null]
  );
  res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.put('/api/vendors/:id', async (req, res) => {
  try {
  const b = req.body;
  const { rows } = await q(
    `UPDATE vendors SET
      vendor_name=$1, vendor_legal_name=$2, vendor_type=$3, vendor_category=$4, status=$5, onboarding_date=$6, description=$7,
      contact_person_name=$8, contact_designation=$9, email=$10, phone=$11, alternate_phone=$12, support_email=$13, support_phone=$14, website_url=$15,
      address_line1=$16, address_line2=$17, city=$18, state=$19, country=$20, pincode=$21,
      pan_number=$22, gst_number=$23, cin=$24, msme_registered=$25, contract_start_date=$26, contract_end_date=$27, nda_signed=$28, compliance_status=$29, risk_rating=$30,
      payment_terms=$31, currency=$32, bank_account_name=$33, bank_account_number=$34, ifsc_swift=$35, bank_name=$36, billing_email=$37, billing_contact_person=$38,
      services_provided=$39, api_integration_available=$40, api_base_url=$41, sla_percentage=$42, rate_limit=$43, pricing_model=$44, sandbox_available=$45, production_access=$46,
      vendor_owner=$47, business_unit=$48, priority_vendor=$49, tags=$50, remarks=$51, verification_status=$52
    WHERE id=$53 RETURNING *`,
    [b.vendor_name, b.vendor_legal_name, b.vendor_type, b.vendor_category, b.status, b.onboarding_date || null, b.description,
     b.contact_person_name, b.contact_designation, b.email, b.phone, b.alternate_phone, b.support_email, b.support_phone, b.website_url,
     b.address_line1, b.address_line2, b.city, b.state, b.country, b.pincode,
     b.pan_number, b.gst_number, b.cin, b.msme_registered || false, b.contract_start_date || null, b.contract_end_date || null, b.nda_signed || false, b.compliance_status, b.risk_rating,
     b.payment_terms, b.currency, b.bank_account_name, b.bank_account_number, b.ifsc_swift, b.bank_name, b.billing_email, b.billing_contact_person,
     b.services_provided ? toArray(b.services_provided) : null, b.api_integration_available || false, b.api_base_url, b.sla_percentage || null, b.rate_limit || null, b.pricing_model, b.sandbox_available || false, b.production_access || false,
     b.vendor_owner, b.business_unit, b.priority_vendor || false, b.tags ? toArray(b.tags) : null, b.remarks, b.verification_status || null, req.params.id]
  );
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.delete('/api/vendors/:id', async (req, res) => {
  await q('DELETE FROM vendors WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

// ══════════════════════════════════════
// APIS
// ══════════════════════════════════════
app.get('/api/apis', async (req, res) => {
  const vendorId = req.query.vendor_id;
  const { rows } = vendorId
    ? await q('SELECT a.*, v.vendor_name FROM apis a JOIN vendors v ON a.vendor_id = v.id WHERE a.vendor_id = $1 ORDER BY a.created_at DESC', [vendorId])
    : await q('SELECT a.*, v.vendor_name FROM apis a JOIN vendors v ON a.vendor_id = v.id ORDER BY a.created_at DESC');
  res.json(rows);
});

app.get('/api/apis/:id', async (req, res) => {
  const { rows } = await q('SELECT * FROM apis WHERE id = $1', [req.params.id]);
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
});

app.post('/api/apis', async (req, res) => {
  const b = req.body;
  const { rows } = await q(
    `INSERT INTO apis (vendor_id, api_name, api_display_name, api_category, api_subcategory, api_version, description, status, environment,
      public_endpoint_url, http_method, auth_type, timeout_ms, retry_policy, idempotency_supported,
      rate_limit_enabled, requests_per_minute, requests_per_hour, requests_per_day, burst_limit, concurrency_limit, throttling_strategy,
      pricing_model, cost_per_call, currency, minimum_billing_unit, vendor_cost, margin_percentage, is_billable, billing_category,
      expected_response_time_ms, sla_percentage, alert_threshold, circuit_breaker_enabled, health_check_url, is_critical,
      request_schema, response_schema, sample_request, sample_response, error_mapping_enabled, response_transformation_required,
      api_owner, product_owner, tags, remarks)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41,$42,$43,$44,$45,$46)
    RETURNING *`,
    [b.vendor_id, b.api_name, b.api_display_name, b.api_category, b.api_subcategory || null, b.api_version || 'v1.0', b.description, b.status || 'draft', b.environment || 'sandbox',
     b.public_endpoint_url, b.http_method || 'POST', b.auth_type || 'none', b.timeout_ms || 30000, b.retry_policy, b.idempotency_supported || false,
     b.rate_limit_enabled || false, b.requests_per_minute || null, b.requests_per_hour || null, b.requests_per_day || null, b.burst_limit || null, b.concurrency_limit || null, b.throttling_strategy,
     b.pricing_model, b.cost_per_call || null, b.currency || 'INR', b.minimum_billing_unit || null, b.vendor_cost || null, b.margin_percentage || null, b.is_billable !== false, b.billing_category,
     b.expected_response_time_ms || null, b.sla_percentage || null, b.alert_threshold || null, b.circuit_breaker_enabled || false, b.health_check_url, b.is_critical || false,
     b.request_schema || null, b.response_schema || null, b.sample_request || null, b.sample_response || null, b.error_mapping_enabled || false, b.response_transformation_required || false,
     b.api_owner, b.product_owner, b.tags || null, b.remarks]
  );
  res.status(201).json(rows[0]);
});

app.put('/api/apis/:id', async (req, res) => {
  const b = req.body;
  const { rows } = await q(
    `UPDATE apis SET
      api_name=$1, api_display_name=$2, api_category=$3, api_subcategory=$4, api_version=$5, description=$6, status=$7, environment=$8,
      public_endpoint_url=$9, http_method=$10, auth_type=$11, timeout_ms=$12, retry_policy=$13, idempotency_supported=$14,
      rate_limit_enabled=$15, requests_per_minute=$16, requests_per_hour=$17, requests_per_day=$18, burst_limit=$19, concurrency_limit=$20, throttling_strategy=$21,
      pricing_model=$22, cost_per_call=$23, currency=$24, minimum_billing_unit=$25, vendor_cost=$26, margin_percentage=$27, is_billable=$28, billing_category=$29,
      expected_response_time_ms=$30, sla_percentage=$31, alert_threshold=$32, circuit_breaker_enabled=$33, health_check_url=$34, is_critical=$35,
      request_schema=$36, response_schema=$37, sample_request=$38, sample_response=$39, error_mapping_enabled=$40, response_transformation_required=$41,
      api_owner=$42, product_owner=$43, tags=$44, remarks=$45
    WHERE id=$46 RETURNING *`,
    [b.api_name, b.api_display_name, b.api_category, b.api_subcategory || null, b.api_version, b.description, b.status, b.environment,
     b.public_endpoint_url, b.http_method, b.auth_type, b.timeout_ms, b.retry_policy, b.idempotency_supported || false,
     b.rate_limit_enabled || false, b.requests_per_minute || null, b.requests_per_hour || null, b.requests_per_day || null, b.burst_limit || null, b.concurrency_limit || null, b.throttling_strategy,
     b.pricing_model, b.cost_per_call || null, b.currency, b.minimum_billing_unit || null, b.vendor_cost || null, b.margin_percentage || null, b.is_billable !== false, b.billing_category,
     b.expected_response_time_ms || null, b.sla_percentage || null, b.alert_threshold || null, b.circuit_breaker_enabled || false, b.health_check_url, b.is_critical || false,
     b.request_schema || null, b.response_schema || null, b.sample_request || null, b.sample_response || null, b.error_mapping_enabled || false, b.response_transformation_required || false,
     b.api_owner, b.product_owner, b.tags || null, b.remarks, req.params.id]
  );
  rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
});

app.delete('/api/apis/:id', async (req, res) => {
  await q('DELETE FROM apis WHERE id = $1', [req.params.id]);
  res.json({ ok: true });
});

// ══════════════════════════════════════
// FLOWS
// ══════════════════════════════════════
app.get('/api/flows/:apiId', async (req, res) => {
  const { rows } = await q('SELECT * FROM api_flows WHERE api_id = $1 ORDER BY created_at DESC LIMIT 1', [req.params.apiId]);
  rows[0] ? res.json(rows[0]) : res.json({ nodes: [], edges: [] });
});

app.put('/api/flows/:apiId', async (req, res) => {
  const { nodes, edges } = req.body;
  const apiId = req.params.apiId;
  // Upsert: check if flow exists
  const existing = await q('SELECT id FROM api_flows WHERE api_id = $1', [apiId]);
  if (existing.rows[0]) {
    const { rows } = await q(
      'UPDATE api_flows SET nodes=$1, edges=$2 WHERE api_id=$3 RETURNING *',
      [JSON.stringify(nodes), JSON.stringify(edges), apiId]
    );
    res.json(rows[0]);
  } else {
    const { rows } = await q(
      'INSERT INTO api_flows (api_id, nodes, edges) VALUES ($1, $2, $3) RETURNING *',
      [apiId, JSON.stringify(nodes), JSON.stringify(edges)]
    );
    res.status(201).json(rows[0]);
  }
});

// ══════════════════════════════════════
// SIMULATED RESPONSES
// ══════════════════════════════════════
app.get('/api/simulations/:apiId', async (req, res) => {
  const { rows } = await q('SELECT * FROM simulated_responses WHERE api_id = $1', [req.params.apiId]);
  res.json(rows);
});

app.put('/api/simulations/:apiId', async (req, res) => {
  const apiId = req.params.apiId;
  await q('DELETE FROM simulated_responses WHERE api_id = $1', [apiId]);
  const items = req.body;
  for (const item of items) {
    await q(
      'INSERT INTO simulated_responses (api_id, node_id, node_type, request_data, response_data, status_code, delay_ms) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [apiId, item.node_id, item.node_type, JSON.stringify(item.request_data), JSON.stringify(item.response_data), item.status_code || 200, item.delay_ms || 500]
    );
  }
  const { rows } = await q('SELECT * FROM simulated_responses WHERE api_id = $1', [apiId]);
  res.json(rows);
});

// ══════════════════════════════════════
// CREDENTIALS
// ══════════════════════════════════════
app.get('/api/credentials', async (_req, res) => {
  try {
    const { rows } = await q('SELECT * FROM credentials ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.get('/api/credentials/:id', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM credentials WHERE id = $1', [req.params.id]);
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.post('/api/credentials', async (req, res) => {
  try {
    const b = req.body;
    const { rows } = await q(
      `INSERT INTO credentials (name, auth_type, username, password, header_name, header_value,
        jwt_secret, jwt_algorithm, api_key_name, api_key_value, api_key_location,
        bearer_token, allowed_domains, domain_list,
        custom_auth_json,
        oauth1_authorization_url, oauth1_access_token_url, oauth1_consumer_key, oauth1_consumer_secret, oauth1_request_token_url, oauth1_signature_method,
        oauth2_grant_type, oauth2_authorization_url, oauth2_access_token_url, oauth2_client_id, oauth2_client_secret, oauth2_scope, oauth2_auth_type,
        query_auth_name, query_auth_value)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30) RETURNING *`,
      [b.name || 'Unnamed credential', b.auth_type, b.username, b.password,
       b.header_name, b.header_value, b.jwt_secret, b.jwt_algorithm || 'HS256',
       b.api_key_name, b.api_key_value, b.api_key_location || 'header',
       b.bearer_token, b.allowed_domains || 'all', b.domain_list,
       b.custom_auth_json,
       b.oauth1_authorization_url, b.oauth1_access_token_url, b.oauth1_consumer_key, b.oauth1_consumer_secret, b.oauth1_request_token_url, b.oauth1_signature_method || 'HMAC-SHA1',
       b.oauth2_grant_type || 'authorization_code', b.oauth2_authorization_url, b.oauth2_access_token_url, b.oauth2_client_id, b.oauth2_client_secret, b.oauth2_scope, b.oauth2_auth_type || 'header',
       b.query_auth_name, b.query_auth_value]
    );
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.put('/api/credentials/:id', async (req, res) => {
  try {
    const b = req.body;
    const { rows } = await q(
      `UPDATE credentials SET name=$1, auth_type=$2, username=$3, password=$4,
        header_name=$5, header_value=$6, jwt_secret=$7, jwt_algorithm=$8,
        api_key_name=$9, api_key_value=$10, api_key_location=$11,
        bearer_token=$12, allowed_domains=$13, domain_list=$14,
        custom_auth_json=$15,
        oauth1_authorization_url=$16, oauth1_access_token_url=$17, oauth1_consumer_key=$18, oauth1_consumer_secret=$19, oauth1_request_token_url=$20, oauth1_signature_method=$21,
        oauth2_grant_type=$22, oauth2_authorization_url=$23, oauth2_access_token_url=$24, oauth2_client_id=$25, oauth2_client_secret=$26, oauth2_scope=$27, oauth2_auth_type=$28,
        query_auth_name=$29, query_auth_value=$30
      WHERE id=$31 RETURNING *`,
      [b.name, b.auth_type, b.username, b.password,
       b.header_name, b.header_value, b.jwt_secret, b.jwt_algorithm,
       b.api_key_name, b.api_key_value, b.api_key_location,
       b.bearer_token, b.allowed_domains, b.domain_list,
       b.custom_auth_json,
       b.oauth1_authorization_url, b.oauth1_access_token_url, b.oauth1_consumer_key, b.oauth1_consumer_secret, b.oauth1_request_token_url, b.oauth1_signature_method,
       b.oauth2_grant_type, b.oauth2_authorization_url, b.oauth2_access_token_url, b.oauth2_client_id, b.oauth2_client_secret, b.oauth2_scope, b.oauth2_auth_type,
       b.query_auth_name, b.query_auth_value, req.params.id]
    );
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.delete('/api/credentials/:id', async (req, res) => {
  try {
    await q('DELETE FROM credentials WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════
// NODE EXECUTION DATA
// ══════════════════════════════════════
app.get('/api/node-executions/:apiId', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM node_execution_data WHERE api_id = $1', [req.params.apiId]);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.get('/api/node-executions/:apiId/:nodeId', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM node_execution_data WHERE api_id = $1 AND node_id = $2', [req.params.apiId, req.params.nodeId]);
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'Not found' });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.put('/api/node-executions/:apiId/:nodeId', async (req, res) => {
  try {
    const { apiId, nodeId } = req.params;
    const b = req.body;
    const existing = await q('SELECT id FROM node_execution_data WHERE api_id = $1 AND node_id = $2', [apiId, nodeId]);
    if (existing.rows[0]) {
      const { rows } = await q(
        'UPDATE node_execution_data SET input_data=$1, output_data=$2, status_code=$3, delay_ms=$4, error_message=$5 WHERE api_id=$6 AND node_id=$7 RETURNING *',
        [JSON.stringify(b.input_data || {}), JSON.stringify(b.output_data || {}), b.status_code || 200, b.delay_ms || 500, b.error_message || null, apiId, nodeId]
      );
      res.json(rows[0]);
    } else {
      const { rows } = await q(
        'INSERT INTO node_execution_data (api_id, node_id, input_data, output_data, status_code, delay_ms, error_message) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
        [apiId, nodeId, JSON.stringify(b.input_data || {}), JSON.stringify(b.output_data || {}), b.status_code || 200, b.delay_ms || 500, b.error_message || null]
      );
      res.status(201).json(rows[0]);
    }
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

app.delete('/api/node-executions/:apiId/:nodeId', async (req, res) => {
  try {
    await q('DELETE FROM node_execution_data WHERE api_id = $1 AND node_id = $2', [req.params.apiId, req.params.nodeId]);
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════
// API USAGE / REPORTS
// ══════════════════════════════════════

// Summary stats
app.get('/api/usage/summary', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const vendorId = req.query.vendor_id || null;
    const apiId = req.query.api_id || null;
    const env = req.query.environment || null;

    let where = `WHERE called_at >= NOW() - INTERVAL '${days} days'`;
    const params = [];
    let idx = 1;
    if (vendorId) { where += ` AND vendor_id = $${idx++}`; params.push(vendorId); }
    if (apiId) { where += ` AND api_id = $${idx++}`; params.push(apiId); }
    if (env) { where += ` AND environment = $${idx++}`; params.push(env); }

    const { rows } = await q(`
      SELECT
        COUNT(*)::int AS total_calls,
        COUNT(*) FILTER (WHERE status_code BETWEEN 200 AND 299)::int AS success_calls,
        COUNT(*) FILTER (WHERE status_code >= 400)::int AS error_calls,
        ROUND(COUNT(*) FILTER (WHERE status_code BETWEEN 200 AND 299)::numeric / GREATEST(COUNT(*), 1) * 100, 2) AS success_rate,
        ROUND(COALESCE(SUM(cost), 0), 2) AS total_cost,
        ROUND(COALESCE(SUM(vendor_cost), 0), 2) AS total_vendor_cost,
        ROUND(COALESCE(SUM(cost) - SUM(vendor_cost), 0), 2) AS total_margin,
        ROUND(AVG(response_time_ms))::int AS avg_response_time,
        ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY response_time_ms))::int AS p95_response_time,
        ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY response_time_ms))::int AS p99_response_time
      FROM api_usage_logs ${where}
    `, params);
    res.json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Daily usage trend
app.get('/api/usage/daily', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const vendorId = req.query.vendor_id || null;
    const apiId = req.query.api_id || null;

    let where = `WHERE called_at >= NOW() - INTERVAL '${days} days'`;
    const params = [];
    let idx = 1;
    if (vendorId) { where += ` AND vendor_id = $${idx++}`; params.push(vendorId); }
    if (apiId) { where += ` AND api_id = $${idx++}`; params.push(apiId); }

    const { rows } = await q(`
      SELECT
        DATE(called_at) AS date,
        COUNT(*)::int AS calls,
        COUNT(*) FILTER (WHERE status_code BETWEEN 200 AND 299)::int AS success,
        COUNT(*) FILTER (WHERE status_code >= 400)::int AS errors,
        ROUND(AVG(response_time_ms))::int AS avg_latency,
        ROUND(COALESCE(SUM(cost), 0), 2) AS cost,
        ROUND(COALESCE(SUM(vendor_cost), 0), 2) AS vendor_cost
      FROM api_usage_logs ${where}
      GROUP BY DATE(called_at)
      ORDER BY date
    `, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Per-API breakdown
app.get('/api/usage/by-api', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const vendorId = req.query.vendor_id || null;

    let where = `WHERE u.called_at >= NOW() - INTERVAL '${days} days'`;
    const params = [];
    let idx = 1;
    if (vendorId) { where += ` AND u.vendor_id = $${idx++}`; params.push(vendorId); }

    const { rows } = await q(`
      SELECT
        a.id AS api_id, a.api_name, a.api_display_name, v.vendor_name, v.id AS vendor_id,
        a.api_category, a.sla_percentage AS sla_target, a.expected_response_time_ms,
        a.cost_per_call, a.vendor_cost AS vendor_cost_per_call,
        COUNT(u.id)::int AS total_calls,
        COUNT(u.id) FILTER (WHERE u.status_code BETWEEN 200 AND 299)::int AS success_calls,
        COUNT(u.id) FILTER (WHERE u.status_code >= 400)::int AS error_calls,
        ROUND(COUNT(u.id) FILTER (WHERE u.status_code BETWEEN 200 AND 299)::numeric / GREATEST(COUNT(u.id), 1) * 100, 2) AS success_rate,
        ROUND(AVG(u.response_time_ms))::int AS avg_latency,
        ROUND(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY u.response_time_ms))::int AS p95_latency,
        ROUND(PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY u.response_time_ms))::int AS p99_latency,
        ROUND(COALESCE(SUM(u.cost), 0), 2) AS total_cost,
        ROUND(COALESCE(SUM(u.vendor_cost), 0), 2) AS total_vendor_cost,
        ROUND(COALESCE(SUM(u.cost) - SUM(u.vendor_cost), 0), 2) AS margin
      FROM api_usage_logs u
      JOIN apis a ON u.api_id = a.id
      JOIN vendors v ON u.vendor_id = v.id
      ${where}
      GROUP BY a.id, a.api_name, a.api_display_name, v.vendor_name, v.id, a.api_category, a.sla_percentage, a.expected_response_time_ms, a.cost_per_call, a.vendor_cost
      ORDER BY total_calls DESC
    `, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Hourly heatmap
app.get('/api/usage/heatmap', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const apiId = req.query.api_id || null;

    let where = `WHERE called_at >= NOW() - INTERVAL '${days} days'`;
    const params = [];
    let idx = 1;
    if (apiId) { where += ` AND api_id = $${idx++}`; params.push(apiId); }

    const { rows } = await q(`
      SELECT
        EXTRACT(HOUR FROM called_at AT TIME ZONE 'Asia/Kolkata')::int AS hour,
        EXTRACT(DOW FROM called_at AT TIME ZONE 'Asia/Kolkata')::int AS day_of_week,
        ROUND(AVG(response_time_ms))::int AS avg_latency,
        COUNT(*)::int AS call_count
      FROM api_usage_logs ${where}
      GROUP BY hour, day_of_week
      ORDER BY day_of_week, hour
    `, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════
// API TEST CONFIG & LOGS
// ══════════════════════════════════════

// Get test config for an API (input fields + response fields)
app.get('/api/api-test-config/:apiId', async (req, res) => {
  try {
    const { rows } = await q('SELECT * FROM api_test_config WHERE api_id = $1', [req.params.apiId]);
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'No test config found' });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Get test logs for an API (with optional filters)
app.get('/api/api-test-logs/:apiId', async (req, res) => {
  try {
    const apiId = req.params.apiId;
    const { status, from, to } = req.query;
    let sql = 'SELECT * FROM api_test_logs WHERE api_id = $1';
    const params = [apiId];
    let idx = 2;
    if (status && status !== 'all') { sql += ` AND status = $${idx++}`; params.push(status); }
    if (from) { sql += ` AND executed_at >= $${idx++}`; params.push(from); }
    if (to) { sql += ` AND executed_at <= $${idx++}::date + INTERVAL '1 day'`; params.push(to); }
    sql += ' ORDER BY executed_at DESC';
    const { rows } = await q(sql, params);
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// Execute a test (simulated — looks up sample_response from the API and stores a log)
app.post('/api/api-test-logs/:apiId/execute', async (req, res) => {
  try {
    const apiId = req.params.apiId;
    const requestData = req.body;

    // Get the API to fetch sample_response
    const apiResult = await q('SELECT api_name, sample_response FROM apis WHERE id = $1', [apiId]);
    if (!apiResult.rows[0]) return res.status(404).json({ error: 'API not found' });

    const api = apiResult.rows[0];
    const responseData = api.sample_response || {};

    // Generate request_id: prefix from api_name + incrementing number
    const prefix = (api.api_name || 'API').split('-').map(w => w[0]?.toUpperCase()).join('').substring(0, 3);
    const countResult = await q('SELECT COUNT(*)::int AS cnt FROM api_test_logs WHERE api_id = $1', [apiId]);
    const nextNum = (countResult.rows[0]?.cnt || 0) + 1;
    const requestId = `${prefix}_${nextNum}`;

    const { rows } = await q(
      `INSERT INTO api_test_logs (api_id, request_id, request_data, response_data, status, status_code, executed_at)
       VALUES ($1, $2, $3, $4, 'completed', 200, NOW()) RETURNING *`,
      [apiId, requestId, JSON.stringify(requestData), JSON.stringify(responseData)]
    );
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// ══════════════════════════════════════
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`FINCO API server running on http://localhost:${PORT}`));
