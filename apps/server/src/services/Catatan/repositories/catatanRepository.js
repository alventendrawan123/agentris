import prisma from '../../../utils/prisma.js'

const buildFilterWhere = ({ startDate, endDate, sumberData } = {}) => {
  const where = {}

  if (startDate || endDate) {
    where.tanggal = {}
    if (startDate) {
      where.tanggal.gte = new Date(`${startDate}T00:00:00.000Z`)
    }
    if (endDate) {
      where.tanggal.lte = new Date(`${endDate}T00:00:00.000Z`)
    }
  }

  if (sumberData) {
    where.sumberData = sumberData
  }

  return where
}

export const findMenusByIds = (menuIds) => {
  return prisma.menu.findMany({
    where: {
      idMenu: { in: menuIds },
      aktif: true,
    },
  })
}

export const findLatestPenjualan = () => {
  return prisma.penjualan.findFirst({
    orderBy: { idTransaksi: 'desc' },
    select: { idTransaksi: true },
  })
}

export const createPenjualan = (data) => {
  return prisma.penjualan.create({
    data,
    include: { details: true },
  })
}

export const findAllPenjualan = (filter = {}) => {
  return prisma.penjualan.findMany({
    where: buildFilterWhere(filter),
    include: { details: true },
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
  })
}

export const findLatestPengeluaran = () => {
  return prisma.pengeluaran.findFirst({
    orderBy: { idPengeluaran: 'desc' },
    select: { idPengeluaran: true },
  })
}

export const createPengeluaran = (records) => {
  return prisma.$transaction(
    records.map((record) => prisma.pengeluaran.create({ data: record })),
  )
}

export const findAllPengeluaran = (filter = {}) => {
  return prisma.pengeluaran.findMany({
    where: buildFilterWhere(filter),
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
  })
}
