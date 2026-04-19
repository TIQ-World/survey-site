// Run once: ADMIN_EMAIL=admin@tiqworld.com ADMIN_PASSWORD=YourStrongPass node db/seed_admin.js

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })
const bcrypt = require('bcryptjs')
const pool   = require('./pool')

async function seed() {
  const email    = process.env.ADMIN_EMAIL    || 'admin@tiqworld.com'
  const password = process.env.ADMIN_PASSWORD

  if (!password) {
    console.error('ERROR: Set ADMIN_PASSWORD env var before running seed.')
    process.exit(1)
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id            SERIAL PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TIMESTAMPTZ DEFAULT NOW()
    )
  `)

  const hash = await bcrypt.hash(password, 10)

  await pool.query(
    `INSERT INTO admin_users (email, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = $2`,
    [email, hash]
  )

  console.log(`Admin user seeded: ${email}`)
  await pool.end()
}

seed().catch(err => { console.error(err.message); process.exit(1) })
