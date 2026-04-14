import axios from 'axios';

function maskSecrets(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(maskSecrets);

  const obj = value;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k.toLowerCase().includes('password')) out[k] = '***';
    else out[k] = maskSecrets(v);
  }
  return out;
}

function extractErrorMessage(err) {
  const status = err?.response?.status;
  const data = err?.response?.data;

  const messageFromBody = typeof data?.message === 'string' ? data.message.trim() : undefined;
  const firstFieldError =
    data?.errors && Object.values(data.errors).flat().find((v) => typeof v === 'string' && v.trim().length);

  return messageFromBody || firstFieldError || (status ? `Request failed (${status})` : 'Network error');
}

const client = axios.create({
  baseURL: 'https://mobileappindia.com/spiritualwellness/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

async function postJson(path, payload) {
  console.log('[API] POST', path, 'payload=', maskSecrets(payload));
  try {
    const res = await client.post(path, payload);
    console.log('[API] OK', path, 'response=', res.data);
    return res.data;
  } catch (e) {
    const msg = extractErrorMessage(e);
    console.log('[API] ERROR', path, 'status=', e?.response?.status, 'message=', msg);
    throw new Error(msg);
  }
}

export function apiRegister(payload) {
  return postJson('/register', payload);
}

export function apiVerifyOtp(payload) {
  return postJson('/verify-otp', payload);
}

export function apiLogin(payload) {
  return postJson('/login', payload);
}

