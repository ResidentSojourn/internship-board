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
  const tagTitle = typeof body.TagTitle === 'string' ? body.TagTitle.trim() : ''
  const categoryId = Number(body.CategoryID)
  const requesterAdminID = Number(body.requesterAdminID)
  if (
    !Number.isSafeInteger(tagId) || tagId < 1 ||
    !tagTitle ||
    !Number.isSafeInteger(categoryId) || categoryId < 1 ||
    !Number.isSafeInteger(requesterAdminID) || requesterAdminID < 1
  ) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid tag information' })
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

    const category = await get(
      'SELECT CategoryID FROM TagCategory WHERE CategoryID = ?',
      [categoryId]
    )
    if (!category) {
      throw createError({ statusCode: 404, statusMessage: 'Tag category not found' })
    }

    const duplicate = await get(
      'SELECT TagID FROM Tag WHERE CategoryID = ? AND TagTitle = ? COLLATE NOCASE AND TagID != ?',
      [categoryId, tagTitle, tagId]
    )
    if (duplicate) {
      throw createError({ statusCode: 409, statusMessage: 'Tag already exists in this category' })
    }

    await run(
      'UPDATE Tag SET TagTitle = ?, CategoryID = ? WHERE TagID = ?',
      [tagTitle, categoryId, tagId]
    )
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
