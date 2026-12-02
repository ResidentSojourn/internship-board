import { openAdminDatabase, assertIsSuperAdmin } from '../../utils/adminDatabase.js'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid request body' })
  }

  const tagTitle = typeof body.TagTitle === 'string' ? body.TagTitle.trim() : ''
  const categoryId = Number(body.CategoryID)
  const requesterAdminID = Number(body.requesterAdminID)
  if (
    !tagTitle ||
    !Number.isSafeInteger(categoryId) ||
    categoryId < 1 ||
    !Number.isSafeInteger(requesterAdminID) ||
    requesterAdminID < 1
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
      else resolve({ lastID: this.lastID })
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

    const existingTag = await get(
      'SELECT TagID FROM Tag WHERE CategoryID = ? AND TagTitle = ? COLLATE NOCASE',
      [categoryId, tagTitle]
    )
    if (existingTag) {
      throw createError({ statusCode: 409, statusMessage: 'Tag already exists in this category' })
    }

    const result = await run(
      'INSERT INTO Tag (TagTitle, CategoryID) VALUES (?, ?)',
      [tagTitle, categoryId]
    )
    await run('COMMIT')

    return { success: true, TagID: result.lastID }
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
