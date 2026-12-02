import { assertIsSuperAdmin, openAdminDatabase } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid tag ID' })
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request body' })
  }

  const tagId = Number(rawId)
  const requesterAdminID = Number(body.requesterAdminID)

  if (
    !Number.isSafeInteger(tagId) || tagId < 1 ||
    !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid tag or requester ID' })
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

    const tag = await get('SELECT TagID FROM Tag WHERE TagID = ?', [tagId])
    if (!tag) {
      throw createError({ statusCode: 404, statusMessage: 'Tag not found' })
    }

    await run('DELETE FROM InterTag WHERE TagID = ?', [tagId])
    await run('DELETE FROM Tag WHERE TagID = ?', [tagId])
    await run('COMMIT')

    return { success: true, TagID: tagId }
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
