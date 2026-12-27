import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

function validUrl(value) {
  if (!value?.trim() || /your[-_ ]|placeholder|replace[-_ ]/i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validPublicKey(value) {
  return Boolean(value?.trim() && !/your[-_ ]|placeholder|replace[-_ ]/i.test(value));
}

export const supabaseConfigured = validUrl(url) && validPublicKey(key);
export const supabase = supabaseConfigured ? createClient(url, key) : null;
