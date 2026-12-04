import prisma from '../../../utils/prisma.js'

export const findLatestMenu = () => {
  return prisma.menu.findFirst({
    orderBy: { idMenu: 'desc' },
    select: { idMenu: true },
  })
}

export const createMenu = (data) => {
  return prisma.menu.create({ data })
}

export const findAllMenus = ({ search, kategori, aktif } = {}) => {
  const where = {}

  if (typeof search === 'string' && search.trim()) {
    where.namaMenu = { contains: search.trim(), mode: 'insensitive' }
  }

  if (typeof kategori === 'string' && kategori.trim()) {
    where.kategori = { equals: kategori.trim(), mode: 'insensitive' }
  }

  if (aktif !== undefined) {
    if (aktif === true || aktif === 'true') {
      where.aktif = true
    } else if (aktif === false || aktif === 'false') {
      where.aktif = false
    }
  }

  return prisma.menu.findMany({
    where,
    orderBy: { idMenu: 'asc' },
  })
}

export const findMenusByName = (name) => {
  return prisma.menu.findMany({
    where: {
      namaMenu: { contains: name.trim(), mode: 'insensitive' },
    },
    orderBy: { idMenu: 'asc' },
  })
}

export const findMenuByExactName = (name) => {
  return prisma.menu.findFirst({
    where: {
      namaMenu: { equals: name.trim(), mode: 'insensitive' },
    },
  })
}

export const findMenuById = (idMenu) => {
  return prisma.menu.findUnique({
    where: { idMenu },
  })
}

export const updateMenuById = (idMenu, data) => {
  return prisma.menu.update({
    where: { idMenu },
    data,
  })
}

export const deleteMenuById = (idMenu) => {
  return prisma.menu.delete({
    where: { idMenu },
  })
}
