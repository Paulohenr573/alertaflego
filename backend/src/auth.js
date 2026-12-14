import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from './db.js'
import { asyncRoute } from './middleware.js'

const router = Router()
const secret = () => process.env.JWT_SECRET || 'dev-secret-change-me'

function issueToken(user) {
  return jwt.sign({ id: user.id, nome: user.nome, email: user.email }, secret(), { expiresIn: process.env.JWT_EXPIRES_IN || '2h' })
}

router.post('/register', asyncRoute(async (req, res) => {
  const { nome, email, senha } = req.body
  if (!nome?.trim() || !email?.trim() || !senha || senha.length < 6) return res.status(400).json({ message: 'Nome, e-mail e senha com pelo menos 6 caracteres são obrigatórios.' })
  const [existing] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email.trim().toLowerCase()])
  if (existing.length) return res.status(409).json({ message: 'Este e-mail já está cadastrado.' })
  const hash = await bcrypt.hash(senha, 10)
  const [result] = await pool.execute('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', [nome.trim(), email.trim().toLowerCase(), hash])
  const user = { id: result.insertId, nome: nome.trim(), email: email.trim().toLowerCase() }
  res.status(201).json({ token: issueToken(user), user })
}))

router.post('/login', asyncRoute(async (req, res) => {
  const { email, senha } = req.body
  const [rows] = await pool.query('SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?', [String(email || '').trim().toLowerCase()])
  const user = rows[0]
  if (!user || !(await bcrypt.compare(String(senha || ''), user.senha_hash))) return res.status(401).json({ message: 'E-mail ou senha inválidos.' })
  const safeUser = { id: user.id, nome: user.nome, email: user.email }
  res.json({ token: issueToken(safeUser), user: safeUser })
}))

export default router
