import { openAdminDatabase, assertIsSuperAdmin } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request body' })
  }

  const category = typeof body.Category === 'string' ? body.Category.trim() : ''
  const requesterAdminID = Number(body.requesterAdminID)
  if (!category || !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category information' })
  }

  const db = await openAdminDatabase()
  const get = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (queryError, row) => {
      if (queryError) reject(queryError)
      else resolve(row)
    })
  })
  const run = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function (queryError) {
      if (queryError) reject(queryError)
      else resolve({ lastID: this.lastID })
    })
  })

  try {
    await run('BEGIN IMMEDIATE')
    await assertIsSuperAdmin(db, requesterAdminID)

    const existingCategory = await get(
      'SELECT CategoryID FROM TagCategory WHERE Category = ? COLLATE NOCASE',
      [category]
    )
    if (existingCategory) {
      throw createError({ statusCode: 409, statusMessage: 'Tag category already exists' })
    }

    const result = await run(
      'INSERT INTO TagCategory (Category) VALUES (?)',
      [category]
    )
    await run('COMMIT')

    return { success: true, CategoryID: result.lastID }
  } catch (error) {
    try {
      await run('ROLLBACK')
    } catch {
      // Preserve the original error.
    }
    throw error
  } finally {
    await new Promise((resolve, reject) => {
      db.close(closeError => closeError ? reject(closeError) : resolve())
    })
  }
})
