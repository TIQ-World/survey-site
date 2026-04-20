const { Pool } = require('pg')
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') })

const IS_PROD = process.env.NODE_ENV === 'production'

const pool = new Pool({
  host:     process.env.PG_HOST     || 'localhost',
  port:     parseInt(process.env.PG_PORT || '5432'),
  database: process.env.PG_DATABASE || 'feedback_db',
  user:     process.env.PG_USER     || 'postgres',
  password: process.env.PG_PASSWORD || '',
  ...(process.env.DATABASE_URL && { connectionString: process.env.DATABASE_URL }),
  ssl: IS_PROD ? { rejectUnauthorized: false } : false,
})

pool.on('error', (err) => console.error('PostgreSQL error:', err.message))

module.exports = pool
