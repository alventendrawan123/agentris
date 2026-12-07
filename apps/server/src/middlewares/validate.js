import { InvariantError } from '../exceptions/index.js'

const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
  })

  if (error) {
    const message = error.details.map((detail) => detail.message).join('; ')
    return next(new InvariantError(message || 'Validasi input gagal'))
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
