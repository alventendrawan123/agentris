import { ClientError } from '../exceptions/index.js'
import response from '../utils/response.js'

const errorHandler = (err, req, res, next) => {
  if (err instanceof ClientError) {
    if (err.errors) {
      return res.status(err.statusCode).json({
        status: 'fail',
        message: err.message,
        errors: err.errors,
      })
    }

    return response(res, err.statusCode, err.message)
  }

  if (err.isJoi) {
    const errors = err.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }))

    return res.status(400).json({
      status: 'fail',
      message: 'Validasi input gagal',
      errors,
    })
  }

  console.error(err)
  return response(res, 500, 'Terjadi kesalahan pada server')
}

export default errorHandler
