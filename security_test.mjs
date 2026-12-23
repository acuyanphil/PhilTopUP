// ============================================================================
// PhilTopUp Security Smoke Test (Anon / Visitor RLS & Constraint Checks)
// Run: node security_test.mjs   (Node 18+, after schema.sql and config.js)
// ============================================================================

import { readFileSync } from 'node:fs';

// --- Load Config ---
const configText = readFileSync('config.js', 'utf8');

function extractConfigValue(name) {
  const match = configText.match(new RegExp(`${name}\\s*=\\s*'([^']*)'`));
  return match?.[1]?.trim() || '';
}

const supabaseUrl = extractConfigValue('SUPABASE_URL');
const supabaseKey = extractConfigValue('SUPABASE_KEY');

if (!supabaseUrl || !supabaseKey) {
  console.error('Add your keys to config.js first.');
  process.exit(1);
}

// --- HTTP Helper ---
async function requestRest(endpoint, method = 'GET', payload) {
  const headers = {
    apikey: supabaseKey,
    'Content-Type': 'application/json',
    Prefer: method === 'PATCH' ? 'return=representation' : 'return=minimal'
  };

  const response = await fetch(`${supabaseUrl}/rest/v1/${endpoint}`, {
    method,
    headers,
    body: payload !== undefined ? JSON.stringify(payload) : undefined
  });

  return {
    ok: response.ok,
    status: response.status,
    bodyText: await response.text()
  };
}

function isBlockedOrEmpty(result) {
  return !result.ok || result.bodyText === '[]';
}

// --- Security Test Cases ---
const SECURITY_TESTS = [
  {
    name: 'Visitor cannot read orders',
    endpoint: 'orders?select=*'
  },
  {
    name: 'Visitor cannot read accounts',
    endpoint: 'profiles?select=*'
  },
  {
    name: 'Visitor cannot read admin list',
    endpoint: 'admins?select=*'
  },
  {
    name: 'Visitor cannot make itself admin',
    endpoint: 'admins',
    method: 'POST',
    payload: { user_id: '00000000-0000-0000-0000-000000000000' }
  },
  {
    name: 'Visitor cannot change prices',
    endpoint: 'packages?id=eq.1',
    method: 'PATCH',
    payload: { price: 0 }
  },
  {
    name: 'Visitor cannot change settings',
    endpoint: 'settings?id=eq.1',
    method: 'PATCH',
    payload: { is_open: true }
  },
  {
    name: 'Unconfirmed order rejected',
    endpoint: 'orders',
    method: 'POST',
    payload: { username: 'test_user', package_id: 1, confirmed: false }
  },
  {
    name: 'Script in username rejected',
    endpoint: 'orders',
    method: 'POST',
    payload: { username: '<script>', package_id: 1, confirmed: true }
  }
];

// --- Run Suite ---
let failures = 0;

for (const test of SECURITY_TESTS) {
  const result = await requestRest(test.endpoint, test.method, test.payload);
  const passed = isBlockedOrEmpty(result);

  if (!passed) {
    failures += 1;
  }

  console.log(`${passed ? 'PASS' : 'FAIL'} ${test.name}`);
}

console.log(failures ? `${failures} test(s) failed` : 'All tests passed');
process.exit(failures ? 1 : 0);