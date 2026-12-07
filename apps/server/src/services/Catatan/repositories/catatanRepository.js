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
    include: { details: { orderBy: { idDetail: 'asc' } } },
    orderBy: [{ tanggal: 'desc' }, { createdAt: 'desc' }],
  })
}

export const findPenjualanById = (idTransaksi) => {
  return prisma.penjualan.findUnique({
    where: { idTransaksi },
    include: { details: { orderBy: { idDetail: 'asc' } } },
  })
}

// Detail nota dibangun ulang dalam satu transaksi agar total & detail selalu konsisten.
export const replacePenjualan = (idTransaksi, { details, ...data }) => {
  return prisma.$transaction(async (tx) => {
    await tx.penjualanDetail.deleteMany({ where: { idTransaksi } })
    return tx.penjualan.update({
      where: { idTransaksi },
      data: { ...data, details: { create: details } },
      include: { details: { orderBy: { idDetail: 'asc' } } },
    })
  })
}

export const deletePenjualanById = (idTransaksi) => {
  return prisma.penjualan.delete({ where: { idTransaksi } })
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

export const findPengeluaranById = (idPengeluaran) => {
  return prisma.pengeluaran.findUnique({ where: { idPengeluaran } })
}

export const updatePengeluaranById = (idPengeluaran, data) => {
  return prisma.pengeluaran.update({ where: { idPengeluaran }, data })
}

export const deletePengeluaranById = (idPengeluaran) => {
  return prisma.pengeluaran.delete({ where: { idPengeluaran } })
}
