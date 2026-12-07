import bcrypt from 'bcryptjs'
import * as userRepository from '../repositories/userRepository.js'
import { ConflictError, NotFoundError } from '../../../exceptions/index.js'
import response from '../../../utils/response.js'

const getInitials = (nama = '') => {
  const words = nama.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export const formatUser = (user, { includeCreatedAt = false } = {}) => {
  const formatted = {
    id: user.id,
    nama: user.nama,
    initials: getInitials(user.nama),
    email: user.email,
    role: user.role,
  }

  if (includeCreatedAt) {
    formatted.createdAt = user.createdAt
  }

  return formatted
}

const generateNextUserId = (latestId) => {
  if (!latestId) return 'USR-001'
  const numeric = Number.parseInt(latestId.replace(/^USR-/i, ''), 10)
  const next = Number.isNaN(numeric) ? 1 : numeric + 1
  return `USR-${String(next).padStart(3, '0')}`
}

export const register = async (req, res) => {
  const { nama, email, password } = req.validate

  const existing = await userRepository.findUserByEmail(email)
  if (existing) {
    throw new ConflictError('Email sudah terdaftar')
  }

  const latest = await userRepository.findLatestUser()
  const id = generateNextUserId(latest?.id)
  const passwordHash = await bcrypt.hash(password, 10)

  const created = await userRepository.createUser({
    id,
    nama,
    email,
    passwordHash,
    role: 'owner',
  })

  return response(res, 201, 'Registrasi berhasil', {
    user: formatUser(created, { includeCreatedAt: true }),
  })
}

export const getMe = async (req, res) => {
  const user = await userRepository.findUserById(req.user.id)

  if (!user) {
    throw new NotFoundError('Pengguna tidak ditemukan')
  }

  return response(res, 200, 'Profil berhasil diambil', formatUser(user))
}
