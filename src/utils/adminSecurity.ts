import { saveAdminPasscode, verifyAdminPasscode } from '@/data/offlineRates';

export const PRIVATE_STUDIO_PATH = '/wallora-owner-studio';
export const PRIVATE_RATES_PATH = '/wallora-owner-rates';

const SESSION_AUTH_KEY = 'wallora_studio_unlocked_session';
const SESSION_LAST_ACTIVE_KEY = 'wallora_studio_last_active_v1';
const LOCKOUT_STORAGE_KEY = 'wallora_admin_lockout_v1';
const OWNER_EMAIL_STORAGE_KEY = 'wallora_admin_owner_email_v1';

export const MAX_ADMIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 5 * 60 * 1000; // 5 minutes
export const IDLE_AUTO_LOCK_MS = 15 * 60 * 1000; // 15 minutes

interface LockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

function readLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: null };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const lockedUntil = typeof parsed.lockedUntil === 'number' ? parsed.lockedUntil : null;
    if (lockedUntil && Date.now() >= lockedUntil) {
      localStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return { failedAttempts: 0, lockedUntil: null };
    }
    return {
      failedAttempts: typeof parsed.failedAttempts === 'number' ? parsed.failedAttempts : 0,
      lockedUntil,
    };
  } catch {
    return { failedAttempts: 0, lockedUntil: null };
  }
}

function writeLockoutState(state: LockoutState): void {
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function clearAdminLockout(): void {
  try {
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getAdminLockoutRemainingMs(): number {
  const state = readLockoutState();
  if (!state.lockedUntil) return 0;
  return Math.max(0, state.lockedUntil - Date.now());
}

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

export function isAdminSessionUnlocked(): boolean {
  try {
    if (sessionStorage.getItem(SESSION_AUTH_KEY) !== '1') return false;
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
    sessionStorage.removeItem(SESSION_LAST_ACTIVE_KEY);
  } catch {
    // ignore
  }
}

export function attemptAdminLogin(
  password: string,
  ownerEmailInput?: string
): { ok: boolean; error?: string; lockedRemainingMs?: number } {
  const remaining = getAdminLockoutRemainingMs();
  if (remaining > 0) {
    const mins = Math.ceil(remaining / 60000);
    return {
      ok: false,
      lockedRemainingMs: remaining,
      error: `Too many failed attempts. Portal locked for ~${mins} min.`,
    };
  }

  const configuredEmail = getOwnerEmail();
  const emailOk =
    !configuredEmail ||
    (ownerEmailInput || '').trim().toLowerCase() === configuredEmail.toLowerCase();
  const passOk = verifyAdminPasscode(password);

  if (emailOk && passOk) {
    clearAdminLockout();
    try {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      sessionStorage.setItem(SESSION_LAST_ACTIVE_KEY, String(Date.now()));
    } catch {
      // ignore
    }
    return { ok: true };
  }

  const current = readLockoutState();
  const nextFailed = current.failedAttempts + 1;
  if (nextFailed >= MAX_ADMIN_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    writeLockoutState({ failedAttempts: nextFailed, lockedUntil });
    return {
      ok: false,
      lockedRemainingMs: LOCKOUT_DURATION_MS,
      error: '5 incorrect attempts. Admin access locked for 5 minutes.',
    };
  }

  writeLockoutState({ failedAttempts: nextFailed, lockedUntil: null });
  const left = MAX_ADMIN_ATTEMPTS - nextFailed;
  return {
    ok: false,
    error: `Invalid owner credentials. ${left} attempt${left === 1 ? '' : 's'} left before temporary lock.`,
  };
}

export function updateAdminPassword(nextPassword: string): { ok: boolean; error?: string } {
  const clean = nextPassword.trim();
  if (clean.length < 6) {
    return { ok: false, error: 'Use at least 6 characters for strong admin security.' };
  }
  saveAdminPasscode(clean);
  return { ok: true };
}
