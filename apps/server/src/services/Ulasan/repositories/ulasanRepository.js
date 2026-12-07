import prisma from '../../../utils/prisma.js'

export const findLatestUlasan = () => {
  return prisma.ulasan.findFirst({
    orderBy: { idUlasan: 'desc' },
    select: { idUlasan: true },
  })
}

export const findAllUlasan = ({ startDate, endDate, sentimen, sumber, search } = {}) => {
  const where = {}

  if (startDate || endDate) {
    where.tanggalUlasan = {}
    if (startDate) where.tanggalUlasan.gte = new Date(`${startDate}T00:00:00.000Z`)
    if (endDate) where.tanggalUlasan.lte = new Date(`${endDate}T00:00:00.000Z`)
  }
  if (sentimen) where.sentimen = sentimen
  if (sumber) where.sumber = sumber
  if (search) {
    where.OR = [
      { isiUlasan: { contains: search, mode: 'insensitive' } },
      { namaPelanggan: { contains: search, mode: 'insensitive' } },
    ]
  }

  return prisma.ulasan.findMany({
    where,
    orderBy: [{ tanggalUlasan: 'desc' }, { createdAt: 'desc' }],
  })
}

export const createManyUlasan = (records) => {
  return prisma.$transaction(
    records.map((data) => prisma.ulasan.create({ data })),
  )
}

export const findUlasanById = (idUlasan) => {
  return prisma.ulasan.findUnique({ where: { idUlasan } })
}

export const deleteUlasanById = (idUlasan) => {
  return prisma.ulasan.delete({ where: { idUlasan } })
}
