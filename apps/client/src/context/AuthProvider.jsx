import { useCallback, useEffect, useMemo, useState } from 'react'
import { setSessionExpiredHandler } from '@/apis/axiosClient'
import { tokenStorage } from '@/lib/tokenStorage'
import {
  getProfileRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '@/apis/authApi'
// Impor lewat alias '@/' (bukan './') agar Vite tidak memuat dua salinan context di Windows.
import { AuthContext } from '@/context/authContext'

// status: 'checking' saat memvalidasi token tersimpan, lalu 'authenticated' atau 'guest'.
function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() =>
    tokenStorage.getAccessToken() ? 'checking' : 'guest',
  )
  const [sessionExpired, setSessionExpired] = useState(false)

  const endSession = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
    setStatus('guest')
  }, [])

  useEffect(() => {
    setSessionExpiredHandler(() => {
      setUser(null)
      setStatus('guest')
      setSessionExpired(true)
    })
    return () => setSessionExpiredHandler(null)
  }, [])

  useEffect(() => {
    if (!tokenStorage.getAccessToken()) return undefined

    let active = true
    getProfileRequest()
      .then((profile) => {
        if (!active) return
        setUser(profile)
        setStatus('authenticated')
      })
      .catch((error) => {
        if (!active) return
        if (error.response) {
          endSession()
          return
        }
        // Server tidak terjangkau: token tetap disimpan, pengguna diminta masuk lagi.
        setUser(null)
        setStatus('guest')
      })

    return () => {
      active = false
    }
  }, [endSession])

  const login = useCallback(async (credentials) => {
    const result = await loginRequest(credentials)
    tokenStorage.setTokens(result)
    setUser(result.user)
    setStatus('authenticated')
    setSessionExpired(false)
    return result.user
  }, [])

  const register = useCallback((payload) => registerRequest(payload), [])

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken()
    try {
      if (refreshToken) {
        await logoutRequest(refreshToken)
      }
    } catch {
      // Sesi lokal tetap diakhiri walaupun server gagal mencabut refresh token.
    } finally {
      endSession()
    }
  }, [endSession])

  const clearSessionExpired = useCallback(() => setSessionExpired(false), [])

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated',
      sessionExpired,
      login,
      register,
      logout,
      clearSessionExpired,
    }),
    [user, status, sessionExpired, login, register, logout, clearSessionExpired],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
