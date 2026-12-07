import Joi from 'joi'

export const REVIEW_SOURCES = ['google_maps', 'gofood', 'shopeefood', 'manual']
export const SENTIMENTS = ['positif', 'netral', 'negatif']

export const ulasanQuerySchema = Joi.object({
  startDate: Joi.string().isoDate().raw().optional(),
  endDate: Joi.string().isoDate().raw().optional(),
  sentimen: Joi.string().valid(...SENTIMENTS).optional(),
  sumber: Joi.string().valid(...REVIEW_SOURCES).optional(),
  search: Joi.string().trim().max(100).allow('').optional(),
})

export const addUlasanSchema = Joi.object({
  reviews: Joi.array()
    .items(
      Joi.object({
        sumber: Joi.string().valid(...REVIEW_SOURCES).default('manual'),
        namaPelanggan: Joi.string().trim().max(100).allow('', null).optional(),
        rating: Joi.number().integer().min(1).max(5).allow(null).optional(),
        isiUlasan: Joi.string().trim().min(5).max(2000).required(),
        tanggal: Joi.string().isoDate().raw().required(),
      }),
    )
    .min(1)
    .max(50)
    .required(),
})
