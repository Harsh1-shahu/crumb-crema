import './config/env.js'
import dns from 'node:dns'
import express from 'express'
import helmet from 'helmet'
import multer from 'multer'
import { production, allowedOrigins } from './config/env.js'
import { connectStore, store, storageStatus, closeStore } from './store.js'
import { safeError, isDatabaseUnavailable } from './reliability.js'
import { prepareAuth } from './controllers/authController.js'
import { getImage } from './controllers/uploadController.js'
import { wrap, cors } from './middleware/http.js'
import menuRoutes from './routes/menuRoutes.js'
import adminRoutes from './routes/adminRoutes.js'

// Keep the working Windows DNS workaround out of Railway's production DNS.
if (process.env.NODE_ENV === 'development') dns.setServers(['8.8.8.8', '1.1.1.1'])

const port = Number(process.env.PORT || 5000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer between 1 and 65535.')
let server
let stopping = false
process.on('uncaughtExceptionMonitor', (error, origin) => {
  console.error(`[Fatal] ${origin}:`, safeError(error))
})

const app = express()
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: production ? undefined : false }))
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next() }, cors(allowedOrigins), express.json({ limit: '100kb' }))
app.get('/', (_, res) => res.json({ name: 'Crumb & Crema API', health: '/api/health' }))
app.get('/api/health', (_, res) => {
  const status = storageStatus()
  res.status(status.ok && !stopping ? 200 : 503).json({ ...status, ok: status.ok && !stopping, uptime: Math.floor(process.uptime()) })
})
// CORS preflight is handled before this gate. During an outage, return a
// controlled 503 rather than holding database-dependent requests open.
function requireDatabase(req, res, next) {
  if (stopping || !storageStatus().ok) return res.status(503).json({ message: 'Database temporarily unavailable. Please try again shortly.' })
  next()
}
app.use('/api/menu', requireDatabase, menuRoutes)
app.use('/api/admin', requireDatabase, adminRoutes)
app.get('/uploads/:name', requireDatabase, wrap(getImage))
app.use((_, res) => res.status(404).json({ message: 'Route not found.' }))
app.use((err, req, res, next) => {
  console.error(`[Request] ${req.method}:`, safeError(err))
  if (res.headersSent) return next(err)
  if (!storageStatus().ok || isDatabaseUnavailable(err)) return res.status(503).json({ message: 'Database temporarily unavailable. Please try again shortly.' })
  const bad = err instanceof multer.MulterError || err.status === 400
  res.status(err.status === 413 ? 413 : bad ? 400 : 500).json({ message: err instanceof multer.MulterError ? 'Image upload failed. Maximum size is 5 MB.' : err.status === 413 ? 'Request is too large.' : bad ? 'Invalid request.' : 'Something went wrong on the server.' })
})

async function shutdown(signal) {
  if (stopping) return
  stopping = true
  console.log(`[Server] ${signal}; shutting down`)
  const deadline = setTimeout(() => { console.error('[Server] Shutdown timed out'); process.exit(1) }, 10000)
  deadline.unref()
  try {
    if (server?.listening) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
    await closeStore()
    clearTimeout(deadline)
    process.exitCode = 0
  } catch (error) {
    console.error('[Server] Shutdown failed:', safeError(error))
    process.exit(1)
  }
}

async function start() {
  await connectStore()
  if (process.env.SEED_DEMO_DATA === 'true') console.log(await store.seed() ? 'Sample menu inserted.' : 'Menu already contains items.')
  await prepareAuth()
  server = app.listen(port, '0.0.0.0', () => console.log(`API listening on port ${port}`))
  server.on('error', error => { console.error('[Server] Listen error:', safeError(error)); process.exit(1) })
  process.once('SIGTERM', () => void shutdown('SIGTERM'))
  process.once('SIGINT', () => void shutdown('SIGINT'))
}

start().catch(async error => {
  console.error('[Startup] Failed:', safeError(error))
  try { await closeStore() } catch (closeError) { console.error('[Startup] Cleanup failed:', safeError(closeError)) }
  process.exit(1) // Railway can restart a failed startup; never silently use local JSON in production.
})
