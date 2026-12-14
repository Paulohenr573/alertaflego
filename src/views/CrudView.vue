<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useEventsStore } from '../stores/events'
import { apiMessage } from '../services/api'
import { formatCep, lookupCep } from '../services/viacep'
import type { EventoTragada } from '../types'
import { intensidades, produtos } from '../types'
type FormState = Omit<EventoTragada, 'id' | 'categoriaNome'>
const store = useEventsStore(); const events = store.events; const categories = store.categories; const dialog = ref(false); const deleteDialog = ref(false); const editingId = ref<number | string | null>(null); const deletingEvent = ref<EventoTragada | null>(null); const cepLoading = ref(false); const cepError = ref(''); const errors = ref<Record<string,string>>({}); const notice = ref({ show: false, text: '', color: 'success' })
const emptyForm = (): FormState => ({ data: new Date().toISOString().slice(0,10), quantidade: 1, tipoProduto: 'Cigarro', intensidade: 'Ocasional', gatilho: '', categoriaId: categories[0]?.id || 1, cep: '', bairro: '', cidade: '', estado: '', alertaAtivo: true, observacoes: '' })
const form = ref<FormState>(emptyForm()); const isEditing = computed(() => editingId.value !== null)
const headers = [{ title:'Data',key:'data' },{ title:'Quantidade',key:'quantidade' },{ title:'Produto',key:'tipoProduto' },{ title:'Intensidade',key:'intensidade' },{ title:'Categoria',key:'categoriaNome' },{ title:'Gatilho',key:'gatilho' },{ title:'Região',key:'regiao' },{ title:'Alerta',key:'alertaAtivo' },{ title:'Ações',key:'actions',sortable:false,align:'end' as const }]
onMounted(async () => { try { await Promise.all([store.fetchEvents(), store.fetchCategories()]) } catch (e) { showNotice(apiMessage(e),'error') } })
function showNotice(text:string,color='success'){ notice.value={show:true,text,color} }
function openCreate(){ editingId.value=null; form.value=emptyForm(); errors.value={}; cepError.value=''; dialog.value=true }
function openEdit(event:EventoTragada){ editingId.value=event.id; form.value={ data:event.data, quantidade:event.quantidade, tipoProduto:event.tipoProduto, intensidade:event.intensidade, gatilho:event.gatilho, categoriaId:event.categoriaId, cep:event.cep, bairro:event.bairro, cidade:event.cidade, estado:event.estado, alertaAtivo:event.alertaAtivo, observacoes:event.observacoes }; errors.value={}; dialog.value=true }
function closeDialog(){dialog.value=false}
function validate(){const n:Record<string,string>={}; if(!form.value.data)n.data='Informe a data.'; if(!Number.isInteger(form.value.quantidade)||form.value.quantidade<1||form.value.quantidade>999)n.quantidade='Use um inteiro entre 1 e 999.'; if(!form.value.categoriaId)n.categoriaId='Selecione uma categoria.'; if(!form.value.gatilho.trim())n.gatilho='Informe o gatilho.'; if(form.value.cep&&form.value.cep.replace(/\D/g,'').length!==8)n.cep='CEP inválido.'; errors.value=n; return !Object.keys(n).length}
async function fetchCep(){cepError.value=''; const n=form.value.cep.replace(/\D/g,''); if(n.length!==8){cepError.value='Digite um CEP com 8 dígitos.';return}; cepLoading.value=true; try{const r=await lookupCep(n); form.value.cep=formatCep(r.cep??n); form.value.bairro=r.bairro??''; form.value.cidade=r.localidade??''; form.value.estado=r.uf??''; showNotice('Localização encontrada; somente dados agregados são salvos.')}catch(e){cepError.value=apiMessage(e)}finally{cepLoading.value=false}}
async function submitForm(){if(!validate())return; try{if(editingId.value!==null){await store.updateEvent(editingId.value,form.value);showNotice('Evento atualizado com sucesso.')}else{await store.createEvent(form.value);showNotice('Evento registrado com sucesso.')} dialog.value=false}catch(e){showNotice(apiMessage(e),'error')}}
function askDelete(event:EventoTragada){deletingEvent.value=event;deleteDialog.value=true}
async function confirmDelete(){if(!deletingEvent.value)return;try{await store.deleteEvent(deletingEvent.value.id);showNotice('Evento removido.');deleteDialog.value=false;deletingEvent.value=null}catch(e){showNotice(apiMessage(e),'error')}}
function formatDate(date:string){return date?new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC'}).format(new Date(`${date}T00:00:00Z`)):'—'}
function regionLabel(event:EventoTragada){const p=[event.cidade,event.estado].filter(Boolean);return p.length?p.join(' · '):'Não informado'}
function intensityColor(i:string){return i==='Alta'?'error':i==='Moderada'?'secondary':'info'}
</script>

<template>
  <div class="d-flex flex-column ga-7">
    <section class="d-flex flex-wrap justify-space-between align-end ga-4">
      <div><div class="hero-kicker mb-3">REGISTRO E ACOMPANHAMENTO</div><h1 class="text-h3 font-weight-bold mb-3">Eventos de tragada</h1><p class="text-body-1 text-medium-emphasis mb-0">Cadastre sinais do dia a dia para visualizar padrões sem expor sua localização exata.</p></div>
      <v-btn color="primary" size="large" prepend-icon="mdi-plus" @click="openCreate">Novo evento</v-btn>
    </section>

    <v-row>
      <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-start"><div><div class="section-label mb-3">TOTAL</div><div class="stat-number">{{ events.length }}</div><div class="text-body-2 text-medium-emphasis">registros locais</div></div><v-avatar color="primary" variant="tonal"><v-icon icon="mdi-clipboard-check-outline" /></v-avatar></div></v-card></v-col>
      <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-start"><div><div class="section-label mb-3">TRAGADAS</div><div class="stat-number">{{ events.reduce((sum, item) => sum + item.quantidade, 0) }}</div><div class="text-body-2 text-medium-emphasis">quantidade acumulada</div></div><v-avatar color="secondary" variant="tonal"><v-icon icon="mdi-chart-line-variant" /></v-avatar></div></v-card></v-col>
      <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-start"><div><div class="section-label mb-3">PRIVACIDADE</div><div class="stat-number">local</div><div class="text-body-2 text-medium-emphasis">persistência no MySQL</div></div><v-avatar color="info" variant="tonal"><v-icon icon="mdi-lock-outline" /></v-avatar></div></v-card></v-col>
    </v-row>

    <v-card class="surface-card pa-2 pa-md-4">
      <div class="d-flex flex-wrap justify-space-between align-center px-3 py-3 ga-3"><div><h2 class="text-h6 font-weight-bold">Histórico da API</h2><div class="text-caption text-medium-emphasis">Os registros são compartilhados com a página de consulta.</div></div><v-chip color="primary" variant="tonal" size="small" prepend-icon="mdi-database-outline">{{ events.length }} itens</v-chip></div>
      <div class="table-wrap">
        <v-data-table :headers="headers" :items="events" item-value="id" :items-per-page="8" no-data-text="Nenhum evento registrado ainda.">
          <template #item.data="{ item }"><span class="text-body-2">{{ formatDate(item.data) }}</span></template>
          <template #item.quantidade="{ item }"><span class="font-weight-bold">{{ item.quantidade }}</span></template>
          <template #item.tipoProduto="{ item }"><v-chip size="small" variant="tonal" color="primary">{{ item.tipoProduto }}</v-chip></template>
          <template #item.intensidade="{ item }"><v-chip size="small" variant="tonal" :color="intensityColor(item.intensidade)">{{ item.intensidade }}</v-chip></template>
          <template #item.gatilho="{ item }"><span class="text-body-2">{{ item.gatilho }}</span></template>
          <template #item.regiao="{ item }"><span class="text-body-2 text-medium-emphasis">{{ regionLabel(item) }}</span></template>
          <template #item.alertaAtivo="{ item }"><v-icon :icon="item.alertaAtivo ? 'mdi-bell-ring-outline' : 'mdi-bell-off-outline'" :color="item.alertaAtivo ? 'error' : 'grey'" size="20" /></template>
          <template #item.actions="{ item }"><div class="d-flex justify-end ga-1"><v-btn icon="mdi-pencil-outline" variant="text" size="small" color="info" aria-label="Editar evento" @click="openEdit(item)" /><v-btn icon="mdi-trash-can-outline" variant="text" size="small" color="error" aria-label="Excluir evento" @click="askDelete(item)" /></div></template>
        </v-data-table>
      </div>
      <div class="px-4 pb-4 pt-2 text-caption text-medium-emphasis d-flex align-center ga-2"><v-icon icon="mdi-shield-lock-outline" size="16" color="primary" /> A localização exata não é exibida na tabela; apenas cidade e estado são apresentados.</div>
    </v-card>

    <v-dialog v-model="dialog" max-width="880" scrollable>
      <v-card class="surface-card">
        <v-card-title class="d-flex justify-space-between align-center pa-6"><div><div class="section-label mb-2">{{ isEditing ? 'EDITAR REGISTRO' : 'NOVO REGISTRO' }}</div><div class="text-h5 font-weight-bold">{{ isEditing ? 'Atualizar evento' : 'Registrar uma tragada' }}</div></div><v-btn icon="mdi-close" variant="text" aria-label="Fechar" @click="closeDialog" /></v-card-title>
        <v-divider />
        <v-card-text class="pa-6"><v-form @submit.prevent="submitForm"><v-row>
          <v-col cols="12" sm="6"><v-text-field v-model="form.data" type="date" label="Data do evento *" :error-messages="errors.data" /></v-col>
          <v-col cols="12" sm="6"><v-text-field v-model.number="form.quantidade" type="number" min="1" max="999" label="Quantidade de tragadas *" prepend-inner-icon="mdi-counter" :error-messages="errors.quantidade" /></v-col>
          <v-col cols="12" sm="6"><v-select v-model="form.tipoProduto" :items="produtos" label="Tipo de produto *" prepend-inner-icon="mdi-format-list-bulleted" :error-messages="errors.tipoProduto" /></v-col>
          <v-col cols="12" sm="6"><v-select v-model="form.intensidade" :items="intensidades" label="Intensidade percebida *" prepend-inner-icon="mdi-signal-cellular-3" :error-messages="errors.intensidade" /></v-col><v-col cols="12" sm="6"><v-select v-model="form.categoriaId" :items="categories" item-title="nome" item-value="id" label="Categoria *" prepend-inner-icon="mdi-shape-outline" :error-messages="errors.categoriaId" /></v-col>
          <v-col cols="12"><v-text-field v-model="form.gatilho" label="Gatilho ou contexto *" placeholder="Ex.: intervalo, ansiedade, social" prepend-inner-icon="mdi-thought-bubble-outline" :error-messages="errors.gatilho" /></v-col>
          <v-col cols="12"><div class="location-box pa-4"><div class="d-flex align-center ga-2 mb-3"><v-icon icon="mdi-map-marker-radius-outline" color="primary" /><div><div class="text-body-2 font-weight-bold">Localização agregada</div><div class="text-caption text-medium-emphasis">O ViaCEP preenche bairro, cidade e estado; o logradouro nunca é armazenado.</div></div></div><v-row align="center"><v-col cols="12" sm="5"><v-text-field v-model="form.cep" label="CEP" placeholder="00000-000" prepend-inner-icon="mdi-map-marker-outline" :error-messages="errors.cep || cepError" :loading="cepLoading" @update:model-value="cepError = ''" /></v-col><v-col cols="12" sm="3"><v-btn color="primary" variant="tonal" block :loading="cepLoading" prepend-icon="mdi-cloud-search-outline" @click="fetchCep">Consultar</v-btn></v-col><v-col cols="12" sm="4"><div class="text-caption text-medium-emphasis">{{ form.bairro || 'Bairro não informado' }}<br />{{ form.cidade || 'Cidade não informada' }}{{ form.estado ? ` · ${form.estado}` : '' }}</div></v-col></v-row></div></v-col>
          <v-col cols="12" sm="5"><v-switch v-model="form.alertaAtivo" color="primary" label="Manter alerta ativo" hide-details inset /></v-col>
          <v-col cols="12"><v-textarea v-model="form.observacoes" label="Observações" rows="3" auto-grow placeholder="Anote um contexto opcional…" /></v-col>
        </v-row><div class="d-flex justify-end ga-3 mt-3"><v-btn variant="text" @click="closeDialog">Cancelar</v-btn><v-btn type="submit" color="primary" prepend-icon="mdi-content-save-outline">{{ isEditing ? 'Salvar alterações' : 'Salvar evento' }}</v-btn></div></v-form></v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="deleteDialog" max-width="460"><v-card class="surface-card pa-2"><v-card-title class="text-h6 font-weight-bold pa-5">Excluir este registro?</v-card-title><v-card-text class="pt-0">Essa ação remove o evento de todas as telas. Os dados são removidos da API e do banco.</v-card-text><v-card-actions class="px-5 pb-5"><v-spacer /><v-btn variant="text" @click="deleteDialog = false">Cancelar</v-btn><v-btn color="error" prepend-icon="mdi-trash-can-outline" @click="confirmDelete">Excluir</v-btn></v-card-actions></v-card></v-dialog>
    <v-snackbar v-model="notice.show" :color="notice.color" timeout="3200">{{ notice.text }}<template #actions><v-btn variant="text" @click="notice.show = false">Fechar</v-btn></template></v-snackbar>
  </div>
</template>

<style scoped>
.location-box { border: 1px solid rgba(45,212,191,.18); background: rgba(45,212,191,.045); border-radius: 16px; }
</style>
