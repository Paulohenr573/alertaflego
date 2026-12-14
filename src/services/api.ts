import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api', timeout: 10000 })
api.interceptors.request.use((config) => { const token = localStorage.getItem('alerta-flego:token'); if (token) config.headers.Authorization = `Bearer ${token}`; return config })
api.interceptors.response.use((response) => response, (error) => { if (error.response?.status === 401) { localStorage.removeItem('alerta-flego:token'); localStorage.removeItem('alerta-flego:user'); if (window.location.pathname !== '/login') window.location.assign('/login') } return Promise.reject(error) })
export function apiMessage(error: unknown) { return axios.isAxiosError(error) ? error.response?.data?.message || 'Não foi possível concluir a operação.' : error instanceof Error ? error.message : 'Erro inesperado.' }
