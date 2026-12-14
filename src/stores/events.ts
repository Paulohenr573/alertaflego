import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '../services/api'
import type { Categoria, EventoTragada } from '../types'

export const useEventsStore = defineStore('events', () => {
  const events = ref<EventoTragada[]>([]); const categories = ref<Categoria[]>([]); const loading = ref(false)
  async function fetchEvents(params: Record<string, string | number | null | undefined> = {}) { loading.value = true; try { const { data } = await api.get('/eventos', { params }); events.value = data; return data } finally { loading.value = false } }
  async function fetchCategories() { const { data } = await api.get('/categorias'); categories.value = data; return data }
  async function createEvent(payload: Omit<EventoTragada, 'id' | 'categoriaNome'>) { const { data } = await api.post('/eventos', payload); events.value = [data, ...events.value]; return data }
  async function updateEvent(id: number | string, payload: Omit<EventoTragada, 'id' | 'categoriaNome'>) { const { data } = await api.put(`/eventos/${id}`, payload); events.value = events.value.map(item => item.id === id ? data : item); return data }
  async function deleteEvent(id: number | string) { await api.delete(`/eventos/${id}`); events.value = events.value.filter(item => item.id !== id) }
  async function createCategory(payload: Pick<Categoria, 'nome' | 'descricao'>) { const { data } = await api.post('/categorias', payload); categories.value.push(data); return data }
  return { events, categories, loading, fetchEvents, fetchCategories, createEvent, updateEvent, deleteEvent, createCategory }
})
