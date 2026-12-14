import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../services/api'
import type { AuthUser } from '../types'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('alerta-flego:token') || '')
  const user = ref<AuthUser | null>(JSON.parse(localStorage.getItem('alerta-flego:user') || 'null'))
  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  function setSession(nextToken: string, nextUser: AuthUser) { token.value = nextToken; user.value = nextUser; localStorage.setItem('alerta-flego:token', nextToken); localStorage.setItem('alerta-flego:user', JSON.stringify(nextUser)) }
  async function login(email: string, senha: string) { const { data } = await api.post('/auth/login', { email, senha }); setSession(data.token, data.user) }
  async function register(nome: string, email: string, senha: string) { const { data } = await api.post('/auth/register', { nome, email, senha }); setSession(data.token, data.user) }
  function logout() { token.value = ''; user.value = null; localStorage.removeItem('alerta-flego:token'); localStorage.removeItem('alerta-flego:user') }
  return { token, user, isAuthenticated, login, register, logout }
})
