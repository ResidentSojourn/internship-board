import { resolve } from 'node:path'
import sqlite3 from 'sqlite3'

const databasePath = resolve(process.cwd(), 'app', 'database', 'db.sqlite')

export default defineEventHandler(async () => {
  const db = await new Promise((resolve, reject) => {
    const database = new sqlite3.Database(databasePath, sqlite3.OPEN_READONLY, (openError) => {
      if (openError) {
        reject(openError)
        return
      }

      resolve(database)
    })
  })

  const query = (sql) => new Promise((resolve, reject) => {
    db.all(sql, [], (queryError, rows) => {
      if (queryError) {
        reject(queryError)
      } else {
        resolve(rows)
      }
    })
  })

  try {
    const [Internships, Tags, InterTags, TagCategories] = await Promise.all([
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
          Internship.EmployerContact
        FROM Internship
      `),
      query(`
        SELECT Tag.TagID, Tag.TagTitle, Tag.CategoryID, TagCategory.Category
        FROM Tag
        LEFT JOIN TagCategory ON TagCategory.CategoryID = Tag.CategoryID
      `),
      query('SELECT InternshipID, TagID FROM InterTag'),
      query('SELECT CategoryID, Category FROM TagCategory'),
    ])

    return { Internships, Tags, InterTags, TagCategories }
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
})
