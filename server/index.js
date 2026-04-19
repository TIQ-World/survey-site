require('dotenv').config({ path: require('path').join(__dirname, '../.env') })

const path         = require('path')
const express      = require('express')
const cors         = require('cors')
const cookieParser = require('cookie-parser')
const routes       = require('./routes/survey')
const pool         = require('./db/pool')

const app    = express()
const PORT   = process.env.PORT || 4000
const IS_PROD = process.env.NODE_ENV === 'production'

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'https://survey.tiqworld.com',
]

if (process.env.CORS_ORIGINS) {
  process.env.CORS_ORIGINS.split(',').forEach(o => {
    const trimmed = o.trim()
    if (trimmed && !allowedOrigins.includes(trimmed)) allowedOrigins.push(trimmed)
  })
}

const corsMiddleware = cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true)
    cb(new Error('Not allowed by CORS'))
  },
  credentials: true,
})

app.use(express.json())
app.use(cookieParser())

if (IS_PROD) {
  app.set('trust proxy', 1)
}

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  next()
})

app.get('/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

app.use('/api', corsMiddleware, routes)

if (IS_PROD) {
  const clientDist = path.join(__dirname, '../client/dist')
  app.use(express.static(clientDist))
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' })
    res.sendFile(path.join(clientDist, 'index.html'))
  })
} else {
  app.use((_, res) => res.status(404).json({ error: 'Not found' }))
}

app.use((err, _req, res, _next) => {
  console.error(err.message)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`  Server running on port ${PORT} [${IS_PROD ? 'production' : 'development'}]`)
})

if (IS_PROD) {
  const fs = require('fs')
  const https = require('https')
  const certPath = path.join(__dirname, '../cert.pem')
  const keyPath = path.join(__dirname, '../key.pem')
  if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
    https.createServer({
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath),
    }, app).listen(443, () => {
      console.log('  HTTPS server running on port 443')
    })
  }
}

// Cleanup expired revoked tokens every 24 hours (tokens expire after 15 days)
const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000
setInterval(async () => {
  try {
    const result = await pool.query(
      "DELETE FROM revoked_tokens WHERE revoked_at < NOW() - INTERVAL '15 days'"
    )
    if (result.rowCount > 0) {
      console.log(`  Cleaned up ${result.rowCount} expired revoked token(s)`)
    }
  } catch (err) {
    console.error('Revoked token cleanup error:', err.message)
  }
}, CLEANUP_INTERVAL)
