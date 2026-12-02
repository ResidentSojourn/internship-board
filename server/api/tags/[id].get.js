import { assertIsSuperAdmin, openAdminDatabase } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')
  const rawRequesterId = getQuery(event).requesterAdminID
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid tag ID' })
  }
  if (typeof rawRequesterId !== 'string' || !/^\d+$/.test(rawRequesterId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const tagId = Number(rawId)
  const requesterAdminID = Number(rawRequesterId)
  if (
    !Number.isSafeInteger(tagId) || tagId < 1 ||
    !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid tag or admin ID' })
  }

  const db = await openAdminDatabase()
  const get = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (queryError, row) => {
      if (queryError) reject(queryError)
      else resolve(row)
    })
  })

  try {
    await assertIsSuperAdmin(db, requesterAdminID)
    const tag = await get(`
      SELECT Tag.TagID, Tag.TagTitle, Tag.CategoryID, TagCategory.Category
      FROM Tag
      LEFT JOIN TagCategory ON TagCategory.CategoryID = Tag.CategoryID
      WHERE Tag.TagID = ?
    `, [tagId])

    if (!tag) {
      throw createError({ statusCode: 404, statusMessage: 'Tag not found' })
    }

    return tag
  } finally {
    await new Promise((resolve, reject) => {
      db.close(closeError => closeError ? reject(closeError) : resolve())
    })
  }
})
