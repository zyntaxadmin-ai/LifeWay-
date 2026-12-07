import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

import {
  afterFailure,
  FRESH_LOCK_STATE,
  isValidPin,
  parseLockState,
  waitRemainingMs,
  type LockState,
} from '@/domain/lock';

// The PIN is kept only as a salted hash, in the secure store. It is never logged
// and never part of a backup.
const PIN_KEY = 'lifeline_pin';
const STATE_KEY = 'lifeline_pin_state';

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

const hashPin = (salt: string, pin: string): Promise<string> =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

type StoredPin = { salt: string; hash: string };

async function readStored(): Promise<StoredPin | null> {
  try {
    const raw = await SecureStore.getItemAsync(PIN_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    const { salt, hash } = (value ?? {}) as Record<string, unknown>;
    return typeof salt === 'string' && typeof hash === 'string' ? { salt, hash } : null;
  } catch {
    return null;
  }
}

export async function hasPin(): Promise<boolean> {
  return (await readStored()) !== null;
}

export async function savePin(pin: string): Promise<void> {
  if (!isValidPin(pin)) throw new RangeError('A PIN is exactly four digits.');
  const salt = toHex(Crypto.getRandomBytes(16));
  const stored: StoredPin = { salt, hash: await hashPin(salt, pin) };
  await SecureStore.setItemAsync(PIN_KEY, JSON.stringify(stored));
  await writeLockState(FRESH_LOCK_STATE);
}

export async function removePin(): Promise<void> {
  await SecureStore.deleteItemAsync(PIN_KEY);
  await SecureStore.deleteItemAsync(STATE_KEY);
}

/** Forgets the PIN and every failed attempt. Used when all data is reset. */
export const wipeSecurity = removePin;

export async function readLockState(): Promise<LockState> {
  try {
    return parseLockState(await SecureStore.getItemAsync(STATE_KEY));
  } catch {
    return FRESH_LOCK_STATE;
  }
}

async function writeLockState(state: LockState): Promise<void> {
  await SecureStore.setItemAsync(STATE_KEY, JSON.stringify(state));
}

export type PinCheck = { result: 'ok' | 'wrong' | 'wait'; state: LockState };

/**
 * Checks a PIN. Failed attempts are stored, so closing the app does not reset the
 * wait. While a wait is running the PIN is not even compared.
 */
export async function tryPin(pin: string, now = Date.now()): Promise<PinCheck> {
  const state = await readLockState();
  if (waitRemainingMs(state, now) > 0) return { result: 'wait', state };
  const stored = await readStored();
  const matches = stored !== null && isValidPin(pin) && (await hashPin(stored.salt, pin)) === stored.hash;
  if (matches) {
    await writeLockState(FRESH_LOCK_STATE);
    return { result: 'ok', state: FRESH_LOCK_STATE };
  }
  const next = afterFailure(state, now);
  await writeLockState(next);
  return { result: 'wrong', state: next };
}

export async function biometricAvailable(): Promise<boolean> {
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function authenticateWithBiometrics(promptMessage: string): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Use PIN',
      disableDeviceFallback: true,
    });
    return result.success;
  } catch {
    return false;
  }
}
