import { ClientError } from '../exceptions/index.js'
import response from '../utils/response.js'

const errorHandler = (err, req, res, next) => {
  if (err instanceof ClientError) {
    return response(res, err.statusCode, err.message)
  }

  if (err.isJoi) {
    const message = err.details.map((detail) => detail.message).join('; ')
    return response(res, 400, message || 'Validasi input gagal')
  }

  console.error(err)
  return response(res, 500, 'Terjadi kesalahan pada server')
}

export default errorHandler
