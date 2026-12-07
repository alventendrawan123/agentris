// Token TIDAK pernah disimpan atau dibaca oleh JavaScript di apps/client.
export const ACCESS_TOKEN_COOKIE = 'accessToken'
export const REFRESH_TOKEN_COOKIE = 'refreshToken'

const isProduction = () => process.env.NODE_ENV === 'production'

const baseOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  // Vercel (FE) & Render (BE) beda domain saat production → wajib 'none' + secure.
  sameSite: isProduction() ? 'none' : 'lax',
  path: '/',
})

export const accessTokenCookieOptions = () => ({
  ...baseOptions(),
  maxAge: 60 * 60 * 1000,
})

export const refreshTokenCookieOptions = () => ({
  ...baseOptions(),
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
})

export const clearAccessTokenCookieOptions = () => baseOptions()

export const clearRefreshTokenCookieOptions = () => ({
  ...baseOptions(),
  path: '/api/auth',
})
