import jwt from 'jsonwebtoken'
import { AuthenticationError, AuthorizationError } from '../exceptions/index.js'

export const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new AuthenticationError('Token autentikasi tidak ditemukan'))
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
        return next(new AuthenticationError('Token autentikasi tidak valid'))
    }

    const secret = process.env.JWT_ACCESS_SECRET
    if (!secret) {
        return next(new Error('JWT_ACCESS_SECRET belum dikonfigurasi di .env'))
    }

    try {
        const payload = jwt.verify(token, secret)
        req.user = payload
        return next()
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return next(new AuthenticationError('Token telah kedaluwarsa'))
        }
        return next(new AuthenticationError('Token autentikasi tidak valid'))
    }
}

export const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return next(new AuthenticationError('Autentikasi diperlukan'))
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
        return next(
            new AuthorizationError('Anda tidak memiliki izin untuk mengakses resource ini'),
        )
    }

    return next()
}

export default authenticate
