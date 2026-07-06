import dotenv from 'dotenv'
import express from 'express'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import pg from 'pg'
import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware'
import jwt from 'jsonwebtoken'
import cors from 'cors'

dotenv.config({ path: new URL('../../.env', import.meta.url) })

const app = express()
const PORT = process.env.PORT || 3000
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'
const ALLOWED_ORIGINS = CLIENT_URL.split(',').map(url => url.trim())
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || '').toLowerCase()
const JWT_SECRET = process.env.JWT_SECRET || 'cambiar-por-un-secreto-largo'
const IS_PRODUCTION = process.env.NODE_ENV === 'production'

if (IS_PRODUCTION && (!process.env.JWT_SECRET || !process.env.SESSION_SECRET || !ADMIN_EMAIL)) {
  throw new Error('JWT_SECRET, SESSION_SECRET y ADMIN_EMAIL son obligatorios en producción')
}

app.set('trust proxy', IS_PRODUCTION ? 1 : false)
app.use(cors({ origin: ALLOWED_ORIGINS, credentials: true }))
app.use(express.json())
const sessionOptions = {
  secret: process.env.SESSION_SECRET || 'dev-session-secret',
  resave: false,
  saveUninitialized: false,
  proxy: IS_PRODUCTION,
  cookie: { httpOnly: true, sameSite: IS_PRODUCTION ? 'none' : 'lax', secure: IS_PRODUCTION, maxAge: 7 * 24 * 60 * 60 * 1000 },
}
if (IS_PRODUCTION && process.env.DATABASE_URL) {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined })
  await pool.query('CREATE SCHEMA IF NOT EXISTS private')
  sessionOptions.store = new (connectPgSimple(session))({ pool, schemaName: 'private', tableName: 'user_sessions', createTableIfMissing: true })
}
app.use(session(sessionOptions))
app.use(passport.initialize())
app.use(passport.session())
passport.serializeUser((user, done) => done(null, user))
passport.deserializeUser((user, done) => done(null, user))

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || `http://localhost:${PORT}/auth/google/callback`,
  }, (_, __, profile, done) => {
    const email = profile.emails?.[0]?.value?.toLowerCase()
    done(null, { id: profile.id, name: profile.displayName, email, avatar: profile.photos?.[0]?.value, is_admin: email === ADMIN_EMAIL })
  }))
}

app.get('/health', (_, res) => res.json({ status: 'ok' }))
app.get('/auth/google', (req, res, next) => {
  if (!process.env.GOOGLE_CLIENT_ID) return res.status(503).json({ detail: 'Google OAuth todavía no está configurado' })
  passport.authenticate('google', { scope: ['profile', 'email'], state: true })(req, res, next)
})
app.get('/auth/google/callback', passport.authenticate('google', { failureRedirect: `${ALLOWED_ORIGINS[0]}/?login=error` }), (_, res) => res.redirect(ALLOWED_ORIGINS[0]))
app.get('/auth/me', (req, res) => res.json({ user: req.user || null }))
app.post('/auth/logout', (req, res, next) => req.logout(err => err ? next(err) : req.session.destroy(() => res.status(204).end())))

app.post('/auth/dev-login', (req, res) => {
  if (IS_PRODUCTION || process.env.DEV_AUTH_BYPASS !== 'true') return res.sendStatus(404)
  const asAdmin = req.body?.admin === true
  req.login({ id: asAdmin ? 'dev-admin' : 'dev-user', name: asAdmin ? 'Administrador local' : 'Cliente local', email: asAdmin ? ADMIN_EMAIL : 'cliente@local.dev', is_admin: asAdmin }, err => err ? res.status(500).json({ detail: err.message }) : res.json({ user: req.user }))
})

const catalogProxy = createProxyMiddleware({
  target: process.env.FASTAPI_URL || 'http://localhost:8000', changeOrigin: true, pathRewrite: { '^/api': '' },
  on: {
    proxyReq(proxyReq, req) {
      fixRequestBody(proxyReq, req)
      if (req.user) proxyReq.setHeader('Authorization', `Bearer ${jwt.sign({ sub: req.user.id, email: req.user.email, is_admin: req.user.is_admin }, JWT_SECRET, { expiresIn: '10m' })}`)
    },
  },
})
app.use('/api', catalogProxy)
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ detail: 'Error interno del servidor' }) })
app.listen(PORT, () => console.log(`Gateway listo en http://localhost:${PORT}`))
