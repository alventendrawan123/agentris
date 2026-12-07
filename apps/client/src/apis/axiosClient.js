import axios from 'axios'
import { tokenStorage } from '@/lib/tokenStorage'

export const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

const REQUEST_TIMEOUT = 15000
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh']

export const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

let refreshRequest = null
let sessionExpiredHandler = null

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler
}

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

async function requestNewAccessToken() {
  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) {
    throw new Error('Refresh token tidak tersedia')
  }

  // Memakai axios polos agar permintaan refresh tidak melewati interceptor ini lagi.
  const response = await axios.post(
    `${API_URL}/auth/refresh`,
    { refreshToken },
    { timeout: REQUEST_TIMEOUT },
  )
  const accessToken = response.data?.data?.accessToken
  if (!accessToken) {
    throw new Error('Respons refresh tidak berisi accessToken')
  }

  tokenStorage.setAccessToken(accessToken)
  return accessToken
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((path) => original?.url?.endsWith(path))

    if (error.response?.status !== 401 || !original || original._retry || isPublicAuthCall) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      // Beberapa permintaan yang gagal bersamaan cukup memakai satu proses refresh.
      if (!refreshRequest) {
        refreshRequest = requestNewAccessToken().finally(() => {
          refreshRequest = null
        })
      }
      const accessToken = await refreshRequest
      original.headers.Authorization = `Bearer ${accessToken}`
      return api(original)
    } catch {
      tokenStorage.clear()
      sessionExpiredHandler?.()
      return Promise.reject(error)
    }
  },
)

const STATUS_MESSAGES = {
  400: 'Data yang dikirim belum sesuai. Periksa kembali isian form.',
  401: 'Sesi tidak valid. Silakan masuk kembali.',
  403: 'Kamu tidak memiliki izin untuk melakukan aksi ini.',
  404: 'Data yang dicari tidak ditemukan.',
  409: 'Data sudah ada sebelumnya.',
  429: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
}

export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (error?.code === 'ECONNABORTED') {
    return 'Server terlalu lama merespons. Silakan coba lagi.'
  }
  if (!error?.response) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'
  }

  const { status, data } = error.response
  if (data?.message) {
    return data.message
  }
  if (status >= 500) {
    return 'Server sedang bermasalah. Silakan coba beberapa saat lagi.'
  }
  return STATUS_MESSAGES[status] ?? fallback
}

export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors
  if (!Array.isArray(errors)) {
    return {}
  }

  return errors.reduce((result, item) => {
    if (item?.field && item?.message && !result[item.field]) {
      result[item.field] = item.message
    }
    return result
  }, {})
}
