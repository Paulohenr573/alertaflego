import axios from 'axios'
import type { ViaCepResponse } from '../types'

function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, '').slice(0, 8)
}

export async function lookupCep(cep: string): Promise<ViaCepResponse> {
  const normalized = normalizeCep(cep)
  if (normalized.length !== 8) throw new Error('Informe um CEP válido com 8 dígitos.')
  const { data } = await axios.get<ViaCepResponse>(`https://viacep.com.br/ws/${normalized}/json/`, { timeout: 7000 })
  if (data.erro) throw new Error('CEP não encontrado. Confira os números e tente novamente.')
  return data
}

export function formatCep(cep: string): string {
  const normalized = normalizeCep(cep)
  return normalized.length > 5 ? `${normalized.slice(0, 5)}-${normalized.slice(5)}` : normalized
}
