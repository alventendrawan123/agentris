const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body ?? {}, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  })

  if (error) return next(error)

  req.validate = value
  req.body = value
  return next()
}

const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  })

  if (error) return next(error)

  req.validate = value
  return next()
}

export default validate
export { validateQuery }
