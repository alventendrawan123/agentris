import jwt from 'jsonwebtoken'
import InvariantError from '../exceptions/InvariantError.js'

const TokenManager = {
  generateAccessToken: (payload) =>
    jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, {
      expiresIn: process.env.ACCESS_TOKEN_AGE || '1h',
    }),
  generateRefreshToken: (payload) =>
    jwt.sign(payload, process.env.REFRESH_TOKEN_KEY, {
      expiresIn: process.env.REFRESH_TOKEN_AGE || '7d',
    }),
  verifyRefreshToken: (refreshToken) => {
    try {
      const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY)
      return payload
    } catch (error) {
      console.log(error)
      throw new InvariantError('Refresh token tidak valid')
    }
  },
  verify: (accessToken, secret) => {
    try {
      const payload = jwt.verify(accessToken, secret)
      return payload
    } catch (error) {
      console.log(error)
      throw new InvariantError('Access token tidak valid')
    }
  },
}

export default TokenManager
