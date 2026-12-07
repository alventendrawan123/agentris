import Joi from 'joi'
import { CHANNELS, DEFAULT_CHANNEL, SUMBER_DATA } from '../../../utils/channels.js'

const tanggalSchema = Joi.string().isoDate().raw()
const channelSchema = Joi.string().trim().valid(...CHANNELS)

export const catatanQuerySchema = Joi.object({
  startDate: tanggalSchema.optional(),
  endDate: tanggalSchema.optional(),
  sumberData: Joi.string().valid(...SUMBER_DATA).optional(),
})

export const addPenjualanSchema = Joi.object({
  tanggal: tanggalSchema.required(),
  namaPembeli: channelSchema.default(DEFAULT_CHANNEL),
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

// Item lama dikirim dengan idDetail agar harga historisnya tetap dipakai;
// item baru dikirim dengan menuId dan memakai harga menu saat ini.
export const updatePenjualanSchema = Joi.object({
  tanggal: tanggalSchema.required(),
  namaPembeli: channelSchema.default(DEFAULT_CHANNEL),
  items: Joi.array()
    .items(
      Joi.object({
        idDetail: Joi.string().trim().max(30).optional(),
        menuId: Joi.string().trim().max(10).optional(),
        quantity: Joi.number().integer().min(1).required(),
      }).or('idDetail', 'menuId'),
    )
    .min(1)
    .required(),
})

export const addPengeluaranSchema = Joi.object({
  tanggal: tanggalSchema.required(),
  kategori: channelSchema.default(DEFAULT_CHANNEL),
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

export const updatePengeluaranSchema = Joi.object({
  tanggal: tanggalSchema.optional(),
  kategori: channelSchema.optional(),
  item: Joi.string().trim().min(1).max(150).optional(),
  harga: Joi.number().integer().min(1).optional(),
  keterangan: Joi.string().trim().allow('', null).optional(),
}).min(1)
