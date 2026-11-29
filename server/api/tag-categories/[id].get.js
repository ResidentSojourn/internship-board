import { assertIsSuperAdmin, openAdminDatabase } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')
  const rawRequesterId = getQuery(event).requesterAdminID
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category ID' })
  }
  if (typeof rawRequesterId !== 'string' || !/^\d+$/.test(rawRequesterId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const categoryId = Number(rawId)
  const requesterAdminID = Number(rawRequesterId)
  if (
    !Number.isSafeInteger(categoryId) || categoryId < 1 ||
    !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category or admin ID' })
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
    const category = await get(
      'SELECT CategoryID, Category FROM TagCategory WHERE CategoryID = ?',
      [categoryId]
    )

    if (!category) {
      throw createError({ statusCode: 404, statusMessage: 'Tag category not found' })
    }

    return category
  } finally {
    await new Promise((resolve, reject) => {
      db.close(closeError => closeError ? reject(closeError) : resolve())
    })
  }
})
