import { openAdminDatabase } from '../../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')

  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const adminID = Number(rawId)

  if (!Number.isSafeInteger(adminID) || adminID < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid admin ID' })
  }

  const db = await openAdminDatabase()

  try {
    const admin = await new Promise((resolve, reject) => {
      db.get(
        'SELECT isActive FROM Admin WHERE AdminID = ?',
        [adminID],
        (queryError, row) => {
          if (queryError) reject(queryError)
          else resolve(row)
        }
      )
    })

    return { isActive: Boolean(admin && Number(admin.isActive) === 1) }
  } finally {
    await new Promise((resolve, reject) => {
      db.close(closeError => closeError ? reject(closeError) : resolve())
    })
  }
})
