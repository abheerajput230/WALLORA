import {
  clearPrivateAdminRatesFromStorage,
  saveExtraOfflineRates,
  saveFrameSizeRates,
  type FrameSizeRateEntry,
  type OfflineExtraRateRow,
} from '@/data/offlineRates';
import { saveStudioProducts, saveStudioSettings } from '@/utils/pricingEngine';
import type { FramePricingProduct, GlobalPricingSettings } from '@/types/pricingStudio';

export const PRIVATE_STUDIO_PATH = '/wallora-owner-studio';
export const PRIVATE_RATES_PATH = '/wallora-owner-rates';

const SESSION_AUTH_KEY = 'wallora_studio_unlocked_session';
const SESSION_TOKEN_KEY = 'wallora_admin_bearer_token_v1';
const SESSION_LAST_ACTIVE_KEY = 'wallora_studio_last_active_v1';
const OWNER_EMAIL_STORAGE_KEY = 'wallora_admin_owner_email_v1';

export const IDLE_AUTO_LOCK_MS = 15 * 60 * 1000; // 15 minutes

export function getOwnerEmail(): string {
  try {
    return (localStorage.getItem(OWNER_EMAIL_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveOwnerEmail(email: string): void {
  const clean = email.trim().toLowerCase();
  try {
    if (clean) localStorage.setItem(OWNER_EMAIL_STORAGE_KEY, clean);
    else localStorage.removeItem(OWNER_EMAIL_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getAdminAuthToken(): string {
  try {
    return sessionStorage.getItem(SESSION_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function isAdminSessionUnlocked(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_AUTH_KEY) !== '1') return false;
    if (!getAdminAuthToken()) return false;
    const lastActive = Number(sessionStorage.getItem(SESSION_LAST_ACTIVE_KEY) || '0');
    if (lastActive > 0 && Date.now() - lastActive > IDLE_AUTO_LOCK_MS) {
      lockAdminSession();
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function touchAdminSession(): void {
  try {
    if (sessionStorage.getItem(SESSION_AUTH_KEY) === '1') {
      sessionStorage.setItem(SESSION_LAST_ACTIVE_KEY, String(Date.now()));
    }
  } catch {
    // ignore
  }
}

export function lockAdminSession(): void {
  try {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_LAST_ACTIVE_KEY);
  } catch {
    // ignore
  }
  clearPrivateAdminRatesFromStorage();
}

export interface AdminBackendPayload {
  sizeRates?: FrameSizeRateEntry[];
  extraRates?: OfflineExtraRateRow[];
  studioProducts?: FramePricingProduct[];
  studioSettings?: GlobalPricingSettings;
}

export async function fetchProtectedAdminData(
  tokenOverride?: string
): Promise<{ ok: boolean; data?: AdminBackendPayload; error?: string }> {
  const token = tokenOverride || getAdminAuthToken();
  if (!token) {
    return { ok: false, error: 'Missing admin session token.' };
  }

  try {
    const res = await fetch('/api/admin/data', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      sizeRates?: FrameSizeRateEntry[];
      extraRates?: OfflineExtraRateRow[];
      studioProducts?: FramePricingProduct[];
      studioSettings?: GlobalPricingSettings;
    };
    if (!res.ok || !json.ok) {
      if (res.status === 401) {
        lockAdminSession();
      }
      return { ok: false, error: json.error || 'Failed to load protected rates from backend.' };
    }

    if (Array.isArray(json.sizeRates)) saveFrameSizeRates(json.sizeRates);
    if (Array.isArray(json.extraRates)) saveExtraOfflineRates(json.extraRates);
    if (Array.isArray(json.studioProducts)) saveStudioProducts(json.studioProducts);
    if (json.studioSettings) saveStudioSettings(json.studioSettings);

    return {
      ok: true,
      data: {
        sizeRates: json.sizeRates,
        extraRates: json.extraRates,
        studioProducts: json.studioProducts,
        studioSettings: json.studioSettings,
      },
    };
  } catch {
    return { ok: false, error: 'Backend API unavailable.' };
  }
}

export async function attemptAdminLogin(
  password: string,
  ownerEmailInput?: string
): Promise<{ ok: boolean; error?: string; lockedRemainingMs?: number; data?: AdminBackendPayload }> {
  const configuredEmail = getOwnerEmail();
  if (
    configuredEmail &&
    (ownerEmailInput || '').trim().toLowerCase() !== configuredEmail.toLowerCase()
  ) {
    return {
      ok: false,
      error: 'Owner email does not match configured workspace owner email.',
    };
  }

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password,
        ownerEmail: ownerEmailInput,
      }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      token?: string;
      error?: string;
      lockedRemainingMs?: number;
    };

    if (!res.ok || !json.ok || !json.token) {
      return {
        ok: false,
        lockedRemainingMs: json.lockedRemainingMs,
        error: json.error || 'Invalid owner credentials.',
      };
    }

    try {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      sessionStorage.setItem(SESSION_TOKEN_KEY, json.token);
      sessionStorage.setItem(SESSION_LAST_ACTIVE_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }

    const hydrated = await fetchProtectedAdminData(json.token);
    return { ok: true, data: hydrated.data };
  } catch {
    return {
      ok: false,
      error: 'Could not reach backend auth endpoint (/api/admin/login).',
    };
  }
}

export async function updateAdminPassword(
  nextPassword: string
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const clean = nextPassword.trim();
  if (clean.length < 6) {
    return { ok: false, error: 'Use at least 6 characters for strong admin security.' };
  }

  const token = getAdminAuthToken();
  if (!token) {
    return { ok: false, error: 'Session expired. Unlock again to update passcode.' };
  }

  try {
    const res = await fetch('/api/admin/password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ nextPassword: clean }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string; message?: string };
    if (!res.ok || !json.ok) {
      return { ok: false, error: json.error || 'Unable to update passcode on backend.' };
    }
    return { ok: true, message: json.message || 'Backend passcode updated.' };
  } catch {
    return { ok: false, error: 'Backend password update endpoint unreachable.' };
  }
}
