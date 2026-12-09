import './config/env.js';
import dns from 'node:dns';

if (process.env.NODE_ENV === 'development') {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
}
import express from 'express'
import helmet from 'helmet'
import multer from 'multer'
import { production, allowedOrigins } from './config/env.js'
import { connectStore, store } from './store.js'
import { prepareAuth } from './controllers/authController.js'
import { getImage } from './controllers/uploadController.js'
import { wrap, cors } from './middleware/http.js'
import menuRoutes from './routes/menuRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
await connectStore()
if (process.env.SEED_DEMO_DATA === 'true') console.log(await store.seed() ? 'Sample menu inserted.' : 'Menu already contains items.')
await prepareAuth()
const app = express()
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(helmet({ contentSecurityPolicy: production ? undefined : false }))
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next() }, cors(allowedOrigins), express.json({ limit: '100kb' }))
app.get('/', (_, res) => res.json({ name: 'Crumb & Crema API', health: '/api/health' }))
app.get('/api/health', (_, res) => res.json({ ok: true, storage: process.env.MONGODB_URI ? 'mongodb' : 'local-json' }))
app.use('/api/menu', menuRoutes)
app.use('/api/admin', adminRoutes)
app.get('/uploads/:name', wrap(getImage))
app.use((_, res) => res.status(404).json({ message: 'Route not found.' }))
app.use((err, req, res, next) => { console.error(err.message); if (res.headersSent) return next(err); const bad = err instanceof multer.MulterError || err.status === 400; res.status(err.status === 413 ? 413 : bad ? 400 : 500).json({ message: err instanceof multer.MulterError ? 'Image upload failed. Maximum size is 5 MB.' : err.status === 413 ? 'Request is too large.' : bad ? 'Invalid request.' : 'Something went wrong on the server.' }) })
app.listen(process.env.PORT || 5000, '0.0.0.0', () => console.log(`API listening on port ${process.env.PORT || 5000}`))
