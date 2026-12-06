import { InvariantError } from '../exceptions/index.js'

const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
  })

  if (error) {
    const errors = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }))

    return next(new InvariantError('Validasi input gagal', errors))
  }

  if (property === 'query') {
    Object.defineProperty(req, 'query', {
      value,
      writable: true,
      configurable: true,
      enumerable: true,
    })
  } else {
    req[property] = value
  }
  return next()
}

export default validate
