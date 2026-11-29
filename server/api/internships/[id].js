import { resolve } from 'node:path'
import sqlite3 from 'sqlite3'

const databasePath = resolve(process.cwd(), 'app', 'database', 'db.sqlite')

export default defineEventHandler(async (event) => {
  const rawId = getRouterParam(event, 'id')
  if (!rawId || !/^\d+$/.test(rawId)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid internship ID' })
  }

  const internshipId = Number(rawId)
  if (!Number.isSafeInteger(internshipId) || internshipId < 1) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid internship ID' })
  }

  const db = await new Promise((resolve, reject) => {
    const database = new sqlite3.Database(databasePath, sqlite3.OPEN_READONLY, (openError) => {
      if (openError) {
        reject(openError)
        return
      }

      resolve(database)
    })
  })

  const query = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (queryError, rows) => {
      if (queryError) {
        reject(queryError)
      } else {
        resolve(rows)
      }
    })
  })

  let internships
  let tags

  try {
    [internships, tags] = await Promise.all([
      query(`
        SELECT
          Internship.InternshipID,
          Internship.AdminID,
          Internship.Title,
          Internship.Description,
          Internship.PostDate,
          Internship.ExpDate,
          Internship.Link,
          Internship.EmployerName,
          Internship.EmployerContact,
          Admin.Email AS AdminEmail
        FROM Internship
        LEFT JOIN Admin ON Admin.AdminID = Internship.AdminID
        WHERE Internship.InternshipID = ?
      `, [internshipId]),
      query(`
        SELECT Tag.TagID, Tag.TagTitle, Tag.CategoryID, TagCategory.Category
        FROM InterTag
        JOIN Tag ON Tag.TagID = InterTag.TagID
        LEFT JOIN TagCategory ON TagCategory.CategoryID = Tag.CategoryID
        WHERE InterTag.InternshipID = ?
        ORDER BY
          CASE WHEN COALESCE(TagCategory.Category, 'Other') COLLATE NOCASE = 'Major' THEN 0 ELSE 1 END,
          COALESCE(TagCategory.Category, 'Other') COLLATE NOCASE,
          Tag.TagTitle COLLATE NOCASE
      `, [internshipId]),
    ])
  } finally {
    await new Promise((resolve, reject) => {
      db.close((closeError) => {
        if (closeError) {
          reject(closeError)
        } else {
          resolve()
        }
      })
    })
  }

  if (internships.length === 0) {
    throw createError({ statusCode: 404, statusMessage: 'Internship not found' })
  }

  return { internship: internships[0], tags }
})
