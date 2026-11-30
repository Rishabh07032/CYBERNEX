import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import caseRoutes from './routes/caseRoutes.js'
import aiRoutes from './routes/aiRoutes.js'

dotenv.config()
const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'  || 'https://cybernex-frontend.onrender.com'}))
app.use(express.json({ limit: '1mb' }))
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: 'draft-7', legacyHeaders: false }))
app.get('/', (_req, res) => res.json({ message: 'CYBERNEX API is online', status: 'ok' }))
app.use('/api/auth', authRoutes)
app.use('/api/cases', caseRoutes)
app.use('/api/ai', aiRoutes)
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' })
})
const port = process.env.PORT || 5000
connectDB().then(() => app.listen(port, () => console.log(`CYBERNEX API running on port ${port}`))).catch(err => {
  console.error('Database connection failed:', err.message)
  process.exit(1)
})
