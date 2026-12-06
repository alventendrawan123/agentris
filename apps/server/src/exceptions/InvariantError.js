import ClientError from './ClientError.js'

class InvariantError extends ClientError {
  constructor(message = 'Validasi input gagal', errors = undefined) {
    super(message, 400, errors)
    this.name = 'InvariantError'
  }
}

export default InvariantError
