import { api } from '@/apis/axiosClient'

export async function loginRequest({ email, password }) {
  const response = await api.post('/auth/login', { email, password })
  return response.data.data
}

export async function registerRequest({ nama, email, password }) {
  const response = await api.post('/auth/register', { nama, email, password })
  return response.data.data
}

export async function logoutRequest(refreshToken) {
  await api.post('/auth/logout', { refreshToken })
}

export async function getProfileRequest() {
  const response = await api.get('/auth/me')
  return response.data.data
}
