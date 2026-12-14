import { Router } from 'express'
import { pool } from './db.js'
import { asyncRoute } from './middleware.js'

const router = Router()
router.get('/', asyncRoute(async (req, res) => {
  const [rows] = await pool.query('SELECT id, nome, descricao FROM categorias ORDER BY nome')
  res.json(rows)
}))

router.post('/', asyncRoute(async (req, res) => {
  const { nome, descricao = '' } = req.body
  if (!nome?.trim()) return res.status(400).json({ message: 'Informe o nome da categoria.' })
  const [result] = await pool.execute('INSERT INTO categorias (nome, descricao) VALUES (?, ?)', [nome.trim(), descricao.trim()])
  res.status(201).json({ id: result.insertId, nome: nome.trim(), descricao: descricao.trim() })
}))

router.put('/:id', asyncRoute(async (req, res) => {
  const { nome, descricao = '' } = req.body
  if (!nome?.trim()) return res.status(400).json({ message: 'Informe o nome da categoria.' })
  const [result] = await pool.execute('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?', [nome.trim(), descricao.trim(), req.params.id])
  if (!result.affectedRows) return res.status(404).json({ message: 'Categoria não encontrada.' })
  res.json({ id: Number(req.params.id), nome: nome.trim(), descricao: descricao.trim() })
}))

router.delete('/:id', asyncRoute(async (req, res) => {
  const [used] = await pool.query('SELECT id FROM eventos_tragada WHERE categoria_id = ? LIMIT 1', [req.params.id])
  if (used.length) return res.status(409).json({ message: 'A categoria possui eventos e não pode ser excluída.' })
  const [result] = await pool.execute('DELETE FROM categorias WHERE id = ?', [req.params.id])
  if (!result.affectedRows) return res.status(404).json({ message: 'Categoria não encontrada.' })
  res.status(204).end()
}))
export default router
