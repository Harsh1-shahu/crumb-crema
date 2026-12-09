import 'dotenv/config'
export const production = process.env.NODE_ENV === 'production'
export const adminEmail = (process.env.ADMIN_EMAIL || 'admin@crumbandcrema.demo').trim().toLowerCase()
export const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
export const jwtSecret = process.env.JWT_SECRET || 'local-development-only-secret-please-change-before-deploying'
export const allowedOrigins = new Set((process.env.FRONTEND_URL || (production ? '' : 'http://localhost:5174,http://127.0.0.1:5174')).split(',').map(x=>x.trim().replace(/\/$/,'')).filter(Boolean))
if (production) {
 if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required in production.')
 if (!allowedOrigins.size || [...allowedOrigins].some(x=>{try{const u=new URL(x);return u.protocol!=='https:'||u.origin!==x}catch{return true}})) throw new Error('Set FRONTEND_URL to your HTTPS Netlify origin (no path).')
 if (!process.env.ADMIN_EMAIL || adminEmail==='admin@crumbandcrema.demo' || adminPassword.length<12 || adminPassword==='ChangeMe123!' || !process.env.JWT_SECRET || jwtSecret.length<32 || /^(local-development|replace-this)/.test(jwtSecret)) throw new Error('Configure ADMIN_EMAIL, a strong ADMIN_PASSWORD and a random JWT_SECRET.')
}
if (Buffer.byteLength(adminPassword,'utf8')>72) throw new Error('ADMIN_PASSWORD must be at most 72 UTF-8 bytes (bcrypt limit).')
