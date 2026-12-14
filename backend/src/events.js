import { Router } from 'express'
import { pool } from './db.js'
import { asyncRoute } from './middleware.js'

const router = Router()
const select = `SELECT e.id, e.data_evento AS data, e.quantidade, e.tipo_produto AS tipoProduto,
 e.intensidade, e.gatilho, e.cep, e.bairro, e.cidade, e.estado, e.alerta_ativo AS alertaAtivo,
 e.observacoes, e.categoria_id AS categoriaId, c.nome AS categoriaNome
 FROM eventos_tragada e INNER JOIN categorias c ON c.id = e.categoria_id`

function filters(req) {
  const where = ['e.usuario_id = ?']; const params = [req.user.id]
  const add = (sql, value) => { if (value !== undefined && value !== null && value !== '') { where.push(sql); params.push(value) } }
  if (req.query.search) { const like = `%${req.query.search}%`; where.push('(e.tipo_produto LIKE ? OR e.intensidade LIKE ? OR e.gatilho LIKE ? OR e.bairro LIKE ? OR e.cidade LIKE ? OR e.estado LIKE ? OR e.observacoes LIKE ? OR c.nome LIKE ?)'); params.push(like, like, like, like, like, like, like, like) }
  add('e.tipo_produto = ?', req.query.tipoProduto); add('e.intensidade = ?', req.query.intensidade); add('e.alerta_ativo = ?', req.query.alertaAtivo === 'ativos' ? 1 : req.query.alertaAtivo === 'inativos' ? 0 : '')
  add('e.quantidade >= ?', req.query.quantidadeMin); add('e.quantidade <= ?', req.query.quantidadeMax); add('e.data_evento >= ?', req.query.dataFrom); add('e.data_evento <= ?', req.query.dataTo); add('e.categoria_id = ?', req.query.categoriaId)
  return { clause: ` WHERE ${where.join(' AND ')}`, params }
}

router.get('/', asyncRoute(async (req, res) => {
  const f = filters(req); const [rows] = await pool.query(`${select}${f.clause} ORDER BY e.data_evento DESC, e.id DESC`, f.params); res.json(rows)
}))
router.get('/:id', asyncRoute(async (req, res) => {
  const [rows] = await pool.query(`${select} WHERE e.usuario_id = ? AND e.id = ?`, [req.user.id, req.params.id]); if (!rows[0]) return res.status(404).json({ message: 'Evento não encontrado.' }); res.json(rows[0])
}))

function payload(body) { return [body.categoriaId, body.data, body.quantidade, body.tipoProduto, body.intensidade, body.gatilho?.trim(), body.cep || null, body.bairro || null, body.cidade || null, body.estado || null, Boolean(body.alertaAtivo), body.observacoes || null] }
function validate(body) { if (!body.categoriaId || !body.data || !Number.isInteger(Number(body.quantidade)) || Number(body.quantidade) < 1 || Number(body.quantidade) > 999 || !body.tipoProduto || !body.intensidade || !body.gatilho?.trim()) return 'Categoria, data, quantidade, produto, intensidade e gatilho são obrigatórios.'; return null }
router.post('/', asyncRoute(async (req, res) => { const error = validate(req.body); if (error) return res.status(400).json({ message: error }); const [result] = await pool.execute('INSERT INTO eventos_tragada (usuario_id, categoria_id, data_evento, quantidade, tipo_produto, intensidade, gatilho, cep, bairro, cidade, estado, alerta_ativo, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [req.user.id, ...payload(req.body)]); const [rows] = await pool.query(`${select} WHERE e.usuario_id = ? AND e.id = ?`, [req.user.id, result.insertId]); res.status(201).json(rows[0]) }))
router.put('/:id', asyncRoute(async (req, res) => { const error = validate(req.body); if (error) return res.status(400).json({ message: error }); const values = payload(req.body); const [result] = await pool.execute('UPDATE eventos_tragada SET categoria_id=?, data_evento=?, quantidade=?, tipo_produto=?, intensidade=?, gatilho=?, cep=?, bairro=?, cidade=?, estado=?, alerta_ativo=?, observacoes=? WHERE id=? AND usuario_id=?', [...values, req.params.id, req.user.id]); if (!result.affectedRows) return res.status(404).json({ message: 'Evento não encontrado.' }); const [rows] = await pool.query(`${select} WHERE e.usuario_id = ? AND e.id = ?`, [req.user.id, req.params.id]); res.json(rows[0]) }))
router.delete('/:id', asyncRoute(async (req, res) => { const [result] = await pool.execute('DELETE FROM eventos_tragada WHERE id = ? AND usuario_id = ?', [req.params.id, req.user.id]); if (!result.affectedRows) return res.status(404).json({ message: 'Evento não encontrado.' }); res.status(204).end() }))
export default router
