import { openAdminDatabase, assertIsSuperAdmin } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawAdminId = getQuery(event).requesterAdminID

  if (typeof rawAdminId !== 'string' || !/^\d+$/.test(rawAdminId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const requesterAdminID = Number(rawAdminId)
  if (!Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const db = await openAdminDatabase()
  const all = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (queryError, rows) => {
      if (queryError) reject(queryError)
      else resolve(rows)
    })
  })

  try {
    await assertIsSuperAdmin(db, requesterAdminID)
    return await all(
      'SELECT CategoryID, Category FROM TagCategory ORDER BY Category COLLATE NOCASE'
    )
  } finally {
    await new Promise((resolve, reject) => {
      db.close(closeError => closeError ? reject(closeError) : resolve())
    })
  }
})
