// ============================================================================
// PhilTopUp Configuration & Shared Helpers
// Supabase > Project Settings > API Keys
// ============================================================================

const SUPABASE_URL = 'https://juextouyktppeccbfkhs.supabase.co'; // e.g. https://xxxx.supabase.co
const SUPABASE_KEY = 'sb_publishable_KbvuTKk7TU3FhzCBEvAqTw_HFQP70fX'; // Public anon / publishable key ONLY (never service_role)

// Initialize Supabase client only when both keys are provided
const db = SUPABASE_URL && SUPABASE_KEY
  ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

// --- DOM & Formatting Helpers ---

// Shorthand query selector
const $ = selector => document.querySelector(selector);

// Escape HTML characters to prevent XSS when inserting strings into templates
const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => HTML_ESCAPE_MAP[char]);
}

// Format a number as Philippine Pesos
function peso(amount) {
  return `₱${Number(amount || 0).toLocaleString()}`;
}

// --- Notifications ---

let toastTimer = null;

function toast(message) {
  const toastEl = $('#toast');
  if (!toastEl) return;

  toastEl.textContent = message;
  toastEl.hidden = false;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 4000);
}

// --- Authentication ---

async function auth(mode, email, password) {
  if (!db) {
    return toast('Add your Supabase keys in config.js first.');
  }

  // Google OAuth sign-in (strip hash so redirect lands cleanly)
  if (mode === 'google') {
    const redirectTo = location.href.split('#')[0];
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo }
    });

    if (error) {
      toast(error.message);
    }
    return;
  }

  // Email & password sign-up or log-in
  const authMethod = mode === 'up' ? 'signUp' : 'signInWithPassword';
  const { data, error } = await db.auth[authMethod]({ email, password });

  if (error) {
    return toast(error.message);
  }

  if (mode === 'up' && !data.session) {
    return toast('Check your email to confirm your account.');
  }

  location.reload();
}