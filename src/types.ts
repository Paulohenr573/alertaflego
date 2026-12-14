export type Produto = 'Cigarro' | 'Vape' | 'Narguilé' | 'Outro'
export type Intensidade = 'Ocasional' | 'Moderada' | 'Alta'

export interface Categoria { id: number; nome: string; descricao?: string }
export interface EventoTragada {
  id: number | string
  data: string
  quantidade: number
  tipoProduto: Produto
  intensidade: Intensidade
  gatilho: string
  categoriaId: number
  categoriaNome?: string
  cep: string
  bairro: string
  cidade: string
  estado: string
  alertaAtivo: boolean
  observacoes: string
}
export interface AuthUser { id: number; nome: string; email: string }
export interface AuthResponse { token: string; user: AuthUser }
export interface ViaCepResponse { cep?: string; logradouro?: string; bairro?: string; localidade?: string; uf?: string; erro?: boolean }
export const produtos: Produto[] = ['Cigarro', 'Vape', 'Narguilé', 'Outro']
export const intensidades: Intensidade[] = ['Ocasional', 'Moderada', 'Alta']
