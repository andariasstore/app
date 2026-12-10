export type AuthUser = {
  id?: string | number
  phone: string
  full_name?: string | null
  name?: string | null
  created_at?: string | null
  updated_at?: string | null
}

export type AuthSession = {
  token: string
  expiresAt?: string | null
  user: AuthUser | null
}

export type RegisterInput = {
  phone: string
  full_name: string
  password: string
}

export type LoginInput = {
  phone: string
  password: string
}

export type UpdateProfileInput = {
  full_name: string
}
