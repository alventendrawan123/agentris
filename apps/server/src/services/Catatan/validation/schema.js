import Joi from 'joi'

export const addPenjualanSchema = Joi.object({
  tanggal: Joi.string().isoDate().raw().required(),
  namaPembeli: Joi.string().trim().max(100).default('Umum'),
  items: Joi.array()
    .items(
      Joi.object({
        menuId: Joi.string().trim().max(10).required(),
        quantity: Joi.number().integer().min(1).required(),
      }),
    )
    .min(1)
    .required(),
})

export const addPengeluaranSchema = Joi.object({
  tanggal: Joi.string().isoDate().raw().required(),
  items: Joi.array()
    .items(
      Joi.object({
        item: Joi.string().trim().min(1).max(150).required(),
        harga: Joi.number().integer().min(1).required(),
        keterangan: Joi.string().trim().allow('', null).optional(),
      }),
    )
    .min(1)
    .required(),
})
