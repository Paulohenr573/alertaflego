import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import authRoutes from './auth.js'
import categoryRoutes from './categories.js'
import eventRoutes from './events.js'
import { verifyToken, errorHandler } from './middleware.js'

const app = express()
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000').split(',').map((item) => item.trim())
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)) }))
app.use(express.json())
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'alerta-flego-api' }))
app.use('/api/auth', authRoutes)
app.use('/api/categorias', verifyToken, categoryRoutes)
app.use('/api/eventos', verifyToken, eventRoutes)
app.use(errorHandler)

const port = Number(process.env.PORT || 3001)
app.listen(port, () => console.log(`API Alerta de Fôlego em http://localhost:${port}`))
