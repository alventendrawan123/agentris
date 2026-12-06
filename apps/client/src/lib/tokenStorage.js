const ACCESS_TOKEN_KEY = 'agentris.accessToken'
const REFRESH_TOKEN_KEY = 'agentris.refreshToken'

function read(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key, value) {
  try {
    if (value) {
      window.localStorage.setItem(key, value)
    } else {
      window.localStorage.removeItem(key)
    }
  } catch {
    // localStorage bisa tidak tersedia (mode privat); sesi hanya bertahan selama tab terbuka.
  }
}

export const tokenStorage = {
  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),
  setAccessToken: (token) => write(ACCESS_TOKEN_KEY, token),
  setTokens: ({ accessToken, refreshToken }) => {
    write(ACCESS_TOKEN_KEY, accessToken)
    write(REFRESH_TOKEN_KEY, refreshToken)
  },
  clear: () => {
    write(ACCESS_TOKEN_KEY, null)
    write(REFRESH_TOKEN_KEY, null)
  },
}
