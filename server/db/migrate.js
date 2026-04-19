require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })
const fs   = require('fs')
const path = require('path')
const pool = require('./pool')

const migrations = [
  'schema.sql',
  'migrate_admin_users.sql',
  'migrate_revoked_tokens.sql',
]

async function migrate() {
  for (const file of migrations) {
    const sql = fs.readFileSync(path.join(__dirname, file), 'utf8')
    await pool.query(sql)
    console.log(`  Applied: ${file}`)
  }
  console.log('All migrations complete.')
  await pool.end()
}

migrate().catch(err => { console.error('Migration failed:', err.message); process.exit(1) })
