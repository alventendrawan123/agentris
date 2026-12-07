const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Aturan mengikuti docs/API_CONTRACT.md bagian 5.2.
export function validateLogin({ email, password }) {
  const errors = {}
  if (!email.trim()) {
    errors.email = 'Email wajib diisi.'
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Format email belum benar.'
  }
  if (!password) {
    errors.password = 'Password wajib diisi.'
  }
  return errors
}

export function validateRegistration({ nama, email, password, confirmPassword }) {
  const errors = validateLogin({ email, password })
  const trimmedName = nama.trim()

  if (!trimmedName) {
    errors.nama = 'Nama wajib diisi.'
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    errors.nama = 'Nama harus 2–100 karakter.'
  }

  if (password && (password.length < 8 || password.length > 100)) {
    errors.password = 'Password harus 8–100 karakter.'
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Ulangi password.'
  } else if (confirmPassword !== password) {
    errors.confirmPassword = 'Password tidak sama.'
  }

  return errors
}

export function getInitials(nama = '') {
  const words = nama.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
