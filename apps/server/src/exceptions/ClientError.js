class ClientError extends Error {
  constructor(message, statusCode = 400, errors = undefined) {
    super(message)
    this.statusCode = statusCode
    this.name = 'ClientError'

    if (errors !== undefined) {
      this.errors = errors
    }
  }
}

export default ClientError
