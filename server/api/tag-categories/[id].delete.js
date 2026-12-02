import { assertIsSuperAdmin, openAdminDatabase } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category ID' })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request body' })
  }

  const categoryId = Number(rawId)
  const requesterAdminID = Number(body.requesterAdminID)

  if (
    !Number.isSafeInteger(categoryId) || categoryId < 1 ||
    !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid category or requester ID' })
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
      else resolve({ changes: this.changes })
    })
  })

  try {
    await run('BEGIN IMMEDIATE')
    await assertIsSuperAdmin(db, requesterAdminID)

    const category = await get(
      'SELECT CategoryID FROM TagCategory WHERE CategoryID = ?',
      [categoryId]
    )
    if (!category) {
      throw createError({ statusCode: 404, statusMessage: 'Tag category not found' })
    }

    await run(
      'DELETE FROM InterTag WHERE TagID IN (SELECT TagID FROM Tag WHERE CategoryID = ?)',
      [categoryId]
    )
    await run('DELETE FROM Tag WHERE CategoryID = ?', [categoryId])
    await run('DELETE FROM TagCategory WHERE CategoryID = ?', [categoryId])
    await run('COMMIT')

    return { success: true, CategoryID: categoryId }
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
