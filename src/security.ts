import { Capacitor } from '@capacitor/core'
import { Device } from '@capacitor/device'
import { LICENSE_PUBLIC_KEY } from './licensePublicKey'

const LICENSE_KEY = 'truckhisab.license'
const WEB_DEVICE_KEY = 'truckhisab.device'
const AUTH_KEY = 'truckhisab.auth'
const SESSION_KEY = 'truckhisab.session'
const PREFIX = 'ABGT-LICENSE-v1:'
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ' // Crockford base32 (no I, L, O, U)

const encoder = new TextEncoder()

function store(key: string, value: string | null, area: Storage = localStorage) {
  try { if (value === null) area.removeItem(key); else area.setItem(key, value) } catch { /* storage blocked */ }
}
function load(key: string, area: Storage = localStorage) {
  try { return area.getItem(key) } catch { return null }
}

export function cryptoAvailable() {
  return typeof crypto !== 'undefined' && Boolean(crypto.subtle)
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
function base64UrlToBytes(text: string) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

/** Formats any device ID input as XXXX-XXXX-XXXX. */
export function normalizeDeviceId(value: string) {
  const clean = value.toUpperCase().replace(/[^0-9A-Z]/g, '')
  return clean.match(/.{1,4}/g)?.join('-') ?? ''
}

/**
 * Stable per-device ID. On Android it is derived from the system Android ID (survives reinstall
 * of the same app); in a browser it is a random ID saved in that browser's storage.
 */
export async function getDeviceId() {
  let raw = ''
  if (Capacitor.isNativePlatform()) {
    try { raw = `android:${(await Device.getId()).identifier}` } catch { raw = '' }
  }
  if (!raw) {
    raw = load(WEB_DEVICE_KEY) ?? ''
    if (!raw) {
      raw = `web:${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`}`
      store(WEB_DEVICE_KEY, raw)
    }
  }
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(`ABGT-DEVICE:${raw}`)))
  let id = ''
  for (let i = 0; i < 12; i++) id += ALPHABET[hash[i] % 32]
  return normalizeDeviceId(id)
}

let publicKey: Promise<CryptoKey> | null = null
export async function verifyLicense(deviceId: string, licenseKey: string) {
  try {
    const signature = base64UrlToBytes(licenseKey.replace(/\s+/g, ''))
    if (signature.length !== 64) return false
    publicKey ??= crypto.subtle.importKey('jwk', LICENSE_PUBLIC_KEY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify'])
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await publicKey, signature, encoder.encode(PREFIX + normalizeDeviceId(deviceId)))
  } catch {
    return false
  }
}

export function savedLicense() { return load(LICENSE_KEY) ?? '' }
export function saveLicense(key: string) { store(LICENSE_KEY, key.replace(/\s+/g, '')) }

/* ---------- Login ---------- */

interface StoredAuth { username: string; salt: string; hash: string; iterations: number }

function readAuth(): StoredAuth | null {
  try {
    const value = JSON.parse(load(AUTH_KEY) ?? 'null') as StoredAuth | null
    return value && typeof value.username === 'string' && typeof value.hash === 'string' ? value : null
  } catch { return null }
}

async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, material, 256)
  return bytesToBase64Url(new Uint8Array(bits))
}

export function hasAccount() { return readAuth() !== null }
export function currentUsername() { return readAuth()?.username ?? '' }

export async function setAccount(username: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iterations = 120_000
  const auth: StoredAuth = { username: username.trim(), salt: bytesToBase64Url(salt), hash: await hashPassword(password, salt, iterations), iterations }
  store(AUTH_KEY, JSON.stringify(auth))
}

export async function checkLogin(username: string, password: string) {
  const auth = readAuth()
  if (!auth || auth.username.toLowerCase() !== username.trim().toLowerCase()) return false
  const hash = await hashPassword(password, base64UrlToBytes(auth.salt), auth.iterations)
  return hash === auth.hash
}

export function isLoggedIn() { return load(SESSION_KEY, sessionStorage) === '1' && hasAccount() }
export function startSession() { store(SESSION_KEY, '1', sessionStorage) }
export function endSession() { store(SESSION_KEY, null, sessionStorage) }
