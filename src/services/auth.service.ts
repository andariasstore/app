import { supabasePublishableKey, supabaseUrl } from '../lib/supabaseClient'
import type {
  AuthSession,
  AuthUser,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from '../types/auth'

export type AuthServiceErrorCode =
  | 'UNAUTHORIZED'
  | 'VALIDATION'
  | 'NETWORK'
  | 'HTTP'
  | 'INVALID_RESPONSE'

export class AuthServiceError extends Error {
  code: AuthServiceErrorCode
  status?: number

  constructor(message: string, code: AuthServiceErrorCode, status?: number) {
    super(message)
    this.name = 'AuthServiceError'
    this.code = code
    this.status = status
  }
}

const USERS_ENDPOINT = `${supabaseUrl}/functions/v1/app-users`
const REQUEST_TIMEOUT_MS = 15000

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (isRecord(payload)) {
    if (typeof payload.error === 'string' && payload.error.trim()) {
      return payload.error
    }
    if (typeof payload.message === 'string' && payload.message.trim()) {
      return payload.message
    }
  }
  return fallback
}

function extractUser(payload: unknown): AuthUser | null {
  if (!isRecord(payload)) return null

  const candidates: unknown[] = [
    payload.user,
    isRecord(payload.data) ? payload.data.user : undefined,
    payload.profile,
    isRecord(payload.data) ? payload.data.profile : undefined,
    payload.data,
    payload,
  ]

  for (const candidate of candidates) {
    if (!isRecord(candidate)) continue
    const phone =
      typeof candidate.phone === 'string' ? candidate.phone : undefined
    const fullName =
      typeof candidate.full_name === 'string'
        ? candidate.full_name
        : typeof candidate.name === 'string'
          ? candidate.name
          : null

    if (phone || fullName || candidate.id !== undefined) {
      return {
        id:
          typeof candidate.id === 'string' || typeof candidate.id === 'number'
            ? candidate.id
            : undefined,
        phone: phone ?? '',
        full_name: fullName,
        name: typeof candidate.name === 'string' ? candidate.name : fullName,
        created_at:
          typeof candidate.created_at === 'string'
            ? candidate.created_at
            : null,
        updated_at:
          typeof candidate.updated_at === 'string'
            ? candidate.updated_at
            : null,
      }
    }
  }

  return null
}

function extractSession(payload: unknown): AuthSession {
  if (!isRecord(payload)) {
    throw new AuthServiceError(
      'Format respons autentikasi tidak valid.',
      'INVALID_RESPONSE',
    )
  }

  const dataObj = isRecord(payload.data) ? payload.data : undefined
  const sessionObj = isRecord(payload.session)
    ? payload.session
    : isRecord(dataObj?.session)
      ? dataObj.session
      : undefined

  const tokenCandidates = [
    payload.session_token,
    payload.token,
    payload.access_token,
    dataObj?.session_token,
    dataObj?.token,
    dataObj?.access_token,
    sessionObj?.token,
    sessionObj?.session_token,
    sessionObj?.access_token,
  ]

  const token = tokenCandidates.find(
    (v): v is string => typeof v === 'string' && v.trim().length > 0,
  )

  if (!token) {
    throw new AuthServiceError(
      'Token sesi tidak ditemukan pada respons server.',
      'INVALID_RESPONSE',
    )
  }

  const expiresAtCandidates = [
    payload.expires_at,
    dataObj?.expires_at,
    sessionObj?.expires_at,
  ]
  const expiresAt =
    expiresAtCandidates.find((v): v is string => typeof v === 'string') ?? null

  return {
    token,
    expiresAt,
    user: extractUser(payload),
  }
}

async function requestUsersEndpoint(options: {
  method: 'GET' | 'POST' | 'PATCH'
  token?: string
  body?: Record<string, unknown>
}): Promise<unknown> {
  const controller = new AbortController()
  const timeoutId = globalThis.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  )

  const headers: Record<string, string> = {
    apikey: supabasePublishableKey,
    Accept: 'application/json',
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }

  try {
    const response = await fetch(USERS_ENDPOINT, {
      method: options.method,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })

    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    if (!response.ok) {
      const msg = extractErrorMessage(
        payload,
        `Permintaan akun gagal (HTTP ${response.status}).`,
      )
      if (response.status === 401) {
        throw new AuthServiceError(msg, 'UNAUTHORIZED', 401)
      }
      if (response.status === 400 || response.status === 422) {
        throw new AuthServiceError(msg, 'VALIDATION', response.status)
      }
      throw new AuthServiceError(msg, 'HTTP', response.status)
    }

    if (isRecord(payload) && payload.success === false) {
      throw new AuthServiceError(
        extractErrorMessage(payload, 'Operasi akun gagal.'),
        'VALIDATION',
        response.status,
      )
    }

    return payload
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new AuthServiceError(
        'Waktu koneksi ke layanan akun habis. Silakan coba lagi.',
        'NETWORK',
      )
    }
    throw new AuthServiceError(
      'Tidak dapat terhubung ke layanan akun. Periksa koneksi Anda.',
      'NETWORK',
    )
  } finally {
    globalThis.clearTimeout(timeoutId)
  }
}

export async function registerUser(input: RegisterInput): Promise<AuthSession> {
  const payload = await requestUsersEndpoint({
    method: 'POST',
    body: {
      action: 'register',
      phone: input.phone.trim(),
      full_name: input.full_name.trim(),
      password: input.password,
    },
  })
  return extractSession(payload)
}

export async function loginUser(input: LoginInput): Promise<AuthSession> {
  const payload = await requestUsersEndpoint({
    method: 'POST',
    body: {
      action: 'login',
      phone: input.phone.trim(),
      password: input.password,
    },
  })
  return extractSession(payload)
}

export async function fetchProfile(token: string): Promise<AuthUser> {
  const payload = await requestUsersEndpoint({
    method: 'GET',
    token,
  })
  const user = extractUser(payload)
  if (!user) {
    throw new AuthServiceError(
      'Data profil tidak tersedia pada respons server.',
      'INVALID_RESPONSE',
    )
  }
  return user
}

export async function updateProfile(
  token: string,
  input: UpdateProfileInput,
): Promise<AuthUser> {
  const payload = await requestUsersEndpoint({
    method: 'PATCH',
    token,
    body: {
      full_name: input.full_name.trim(),
    },
  })
  const user = extractUser(payload)
  return (
    user ?? {
      phone: '',
      full_name: input.full_name.trim(),
      name: input.full_name.trim(),
    }
  )
}

export async function logoutUser(token: string): Promise<void> {
  await requestUsersEndpoint({
    method: 'POST',
    token,
    body: {
      action: 'logout',
    },
  })
}
