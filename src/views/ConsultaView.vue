<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useEventsStore } from '../stores/events'
import { apiMessage } from '../services/api'
import type { EventoTragada, Intensidade, Produto } from '../types'
import { intensidades, produtos } from '../types'
const store=useEventsStore(); const events=store.events; const search=ref(''); const productFilter=ref<Produto|null>(null); const intensityFilter=ref<Intensidade|null>(null); const quantityMin=ref<number|null>(null); const quantityMax=ref<number|null>(null); const dateFrom=ref(''); const dateTo=ref(''); const alertFilter=ref('todos'); const error=ref('')
const alertOptions=[{title:'Todos os estados',value:'todos'},{title:'Somente alertas ativos',value:'ativos'},{title:'Somente sem alerta',value:'inativos'}]
const headers=[{title:'Data',key:'data'},{title:'Qtd.',key:'quantidade'},{title:'Produto',key:'tipoProduto'},{title:'Intensidade',key:'intensidade'},{title:'Categoria',key:'categoriaNome'},{title:'Gatilho',key:'gatilho'},{title:'Região agregada',key:'regiao'},{title:'CEP',key:'cepSeguro'},{title:'Alerta',key:'alertaAtivo'}]
function params(){return {search:search.value,tipoProduto:productFilter.value,intensidade:intensityFilter.value,quantidadeMin:quantityMin.value,quantidadeMax:quantityMax.value,dataFrom:dateFrom.value,dataTo:dateTo.value,alertaAtivo:alertFilter.value==='todos'?null:alertFilter.value}}
onMounted(async()=>{try{await store.fetchEvents(params())}catch(e){error.value=apiMessage(e)}})
let timer:number|undefined; watch([search,productFilter,intensityFilter,quantityMin,quantityMax,dateFrom,dateTo,alertFilter],()=>{window.clearTimeout(timer);timer=window.setTimeout(async()=>{try{await store.fetchEvents(params())}catch(e){error.value=apiMessage(e)}},250)})
const filteredEvents=computed(()=>events); function aggregate(key:'bairro'|'cidade'|'estado'){const counts=new Map<string,number>();filteredEvents.value.forEach(e=>{const v=e[key]?.trim();if(v&&v!=='Não informado'&&v!=='--')counts.set(v,(counts.get(v)||0)+e.quantidade)});return [...counts.entries()].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count)}
const topNeighborhoods=computed(()=>aggregate('bairro').slice(0,5));const topCities=computed(()=>aggregate('cidade').slice(0,5));const topStates=computed(()=>aggregate('estado').slice(0,5));const maxCityCount=computed(()=>Math.max(topCities.value[0]?.count||1,1));const hasFilters=computed(()=>Boolean(search.value||productFilter.value||intensityFilter.value||quantityMin.value!==null||quantityMax.value!==null||dateFrom.value||dateTo.value||alertFilter.value!=='todos'))
function clearFilters(){search.value='';productFilter.value=null;intensityFilter.value=null;quantityMin.value=null;quantityMax.value=null;dateFrom.value='';dateTo.value='';alertFilter.value='todos'}
function formatDate(date:string){return date?new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC'}).format(new Date(`${date}T00:00:00Z`)):'—'} function regionLabel(e:EventoTragada){const p=[e.bairro,e.cidade,e.estado].filter(Boolean);return p.length?p.join(' · '):'Não informado'} function maskedCep(cep:string){return cep?'Protegido':'Não informado'} function intensityColor(i:string){return i==='Alta'?'error':i==='Moderada'?'secondary':'info'}
</script>

<template>
  <div class="d-flex flex-column ga-7"><v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>
    <section class="d-flex flex-wrap justify-space-between align-end ga-4">
      <div><div class="hero-kicker mb-3">LEITURA SEM EXPOSIÇÃO</div><h1 class="text-h3 font-weight-bold mb-3">Consulta e regiões</h1><p class="text-body-1 text-medium-emphasis mb-0">Combine filtros para encontrar padrões nos seus registros e enxergar somente agrupamentos anônimos.</p></div>
      <v-chip color="primary" variant="tonal" prepend-icon="mdi-database-search-outline">{{ filteredEvents.length }} resultados</v-chip>
    </section>

    <v-card class="surface-card pa-5 pa-md-7">
      <div class="d-flex flex-wrap justify-space-between align-center ga-3 mb-5"><div><div class="section-label mb-2">FILTROS COMBINADOS</div><h2 class="text-h6 font-weight-bold">Refine a consulta</h2></div><v-btn v-if="hasFilters" variant="text" color="primary" prepend-icon="mdi-filter-remove-outline" @click="clearFilters">Limpar filtros</v-btn></div>
      <v-row>
        <v-col cols="12"><v-text-field v-model="search" label="Busca geral" placeholder="Pesquise por produto, gatilho, cidade, estado ou observação" prepend-inner-icon="mdi-magnify" clearable /></v-col>
        <v-col cols="12" sm="6" md="3"><v-select v-model="productFilter" :items="produtos" label="Produto" clearable prepend-inner-icon="mdi-smoking" /></v-col>
        <v-col cols="12" sm="6" md="3"><v-select v-model="intensityFilter" :items="intensidades" label="Intensidade" clearable prepend-inner-icon="mdi-signal-cellular-3" /></v-col>
        <v-col cols="12" sm="6" md="3"><v-select v-model="alertFilter" :items="alertOptions" item-title="title" item-value="value" label="Status do alerta" prepend-inner-icon="mdi-bell-outline" /></v-col>
        <v-col cols="12" sm="6" md="3"><div class="text-caption text-medium-emphasis mb-2">Quantidade por evento</div><div class="d-flex ga-2"><v-text-field v-model.number="quantityMin" type="number" min="1" label="De" hide-details /><v-text-field v-model.number="quantityMax" type="number" min="1" label="Até" hide-details /></div></v-col>
        <v-col cols="12" sm="6"><div class="text-caption text-medium-emphasis mb-2">Período inicial</div><v-text-field v-model="dateFrom" type="date" label="A partir de" hide-details /></v-col>
        <v-col cols="12" sm="6"><div class="text-caption text-medium-emphasis mb-2">Período final</div><v-text-field v-model="dateTo" type="date" label="Até" hide-details /></v-col>
      </v-row>
      <div class="d-flex flex-wrap align-center ga-2 mt-4 text-caption text-medium-emphasis"><v-icon icon="mdi-information-outline" size="16" color="primary" /> Todos os critérios são aplicados juntos. A busca textual percorre diversos campos ao mesmo tempo.</div>
    </v-card>

    <section>
      <div class="d-flex flex-wrap justify-space-between align-end ga-3 mb-4"><div><div class="section-label mb-2">PANORAMA ANÔNIMO</div><h2 class="text-h5 font-weight-bold">Registros por região</h2></div><div class="text-caption text-medium-emphasis">Somatório de tragadas nos filtros atuais</div></div>
      <v-row>
        <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-center mb-5"><div class="text-body-1 font-weight-bold">Estados</div><v-icon icon="mdi-map-outline" color="primary" /></div><div v-if="topStates.length" class="d-flex flex-column ga-3"><div v-for="region in topStates" :key="region.label" class="d-flex justify-space-between"><span class="text-body-2">{{ region.label }}</span><span class="font-weight-bold text-primary">{{ region.count }}</span></div></div><div v-else class="text-caption text-medium-emphasis">Sem regiões para exibir.</div></v-card></v-col>
        <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-center mb-5"><div class="text-body-1 font-weight-bold">Cidades</div><v-icon icon="mdi-city-variant-outline" color="info" /></div><div v-if="topCities.length" class="d-flex flex-column ga-4"><div v-for="region in topCities" :key="region.label"><div class="d-flex justify-space-between text-body-2 mb-1"><span>{{ region.label }}</span><span class="font-weight-bold text-info">{{ region.count }}</span></div><v-progress-linear :model-value="(region.count / maxCityCount) * 100" color="info" bg-color="info" bg-opacity=".12" height="5" rounded /></div></div><div v-else class="text-caption text-medium-emphasis">Sem regiões para exibir.</div></v-card></v-col>
        <v-col cols="12" md="4"><v-card class="surface-card pa-5 h-100"><div class="d-flex justify-space-between align-center mb-5"><div class="text-body-1 font-weight-bold">Bairros</div><v-icon icon="mdi-map-marker-outline" color="secondary" /></div><div v-if="topNeighborhoods.length" class="d-flex flex-wrap ga-2"><v-chip v-for="region in topNeighborhoods" :key="region.label" size="small" color="secondary" variant="tonal">{{ region.label }} · {{ region.count }}</v-chip></div><div v-else class="text-caption text-medium-emphasis">Sem bairros informados nos filtros.</div></v-card></v-col>
      </v-row>
      <div class="privacy-banner mt-4 pa-4 d-flex align-start ga-3"><v-icon icon="mdi-shield-check-outline" color="primary" /><div><div class="text-body-2 font-weight-bold mb-1">Privacidade preservada</div><div class="text-caption text-medium-emphasis">Os agrupamentos acima contam registros do sistema e não representam a concentração real de fumantes. O CEP é mascarado e nenhum endereço exato é exibido.</div></div></div>
    </section>

    <v-card class="surface-card pa-2 pa-md-4">
      <div class="d-flex flex-wrap justify-space-between align-center px-3 py-3 ga-3"><div><h2 class="text-h6 font-weight-bold">Todos os registros</h2><div class="text-caption text-medium-emphasis">Página de leitura; edições acontecem na área de Eventos.</div></div><v-chip size="small" color="primary" variant="tonal">{{ filteredEvents.length }} encontrados</v-chip></div>
      <div v-if="filteredEvents.length" class="table-wrap"><v-data-table :headers="headers" :items="filteredEvents" item-value="id" :items-per-page="8">
        <template #item.data="{ item }"><span class="text-body-2">{{ formatDate(item.data) }}</span></template>
        <template #item.quantidade="{ item }"><span class="font-weight-bold">{{ item.quantidade }}</span></template>
        <template #item.tipoProduto="{ item }"><v-chip size="small" color="primary" variant="tonal">{{ item.tipoProduto }}</v-chip></template>
        <template #item.intensidade="{ item }"><v-chip size="small" :color="intensityColor(item.intensidade)" variant="tonal">{{ item.intensidade }}</v-chip></template>
        <template #item.gatilho="{ item }"><span>{{ item.gatilho }}</span></template>
        <template #item.regiao="{ item }"><span class="text-caption text-medium-emphasis">{{ regionLabel(item) }}</span></template>
        <template #item.cepSeguro="{ item }"><span class="text-caption text-medium-emphasis">{{ maskedCep(item.cep) }}</span></template>
        <template #item.alertaAtivo="{ item }"><v-icon :icon="item.alertaAtivo ? 'mdi-bell-ring-outline' : 'mdi-bell-off-outline'" :color="item.alertaAtivo ? 'error' : 'grey'" size="19" /></template>
      </v-data-table></div>
      <div v-else class="empty-state pa-10 text-center"><v-icon icon="mdi-filter-off-outline" size="46" color="primary" class="mb-4" /><div class="text-h6 font-weight-bold mb-2">Nenhum registro encontrado</div><div class="text-body-2 text-medium-emphasis mb-5">Tente remover algum filtro ou buscar por outro termo.</div><v-btn color="primary" variant="tonal" @click="clearFilters">Limpar filtros</v-btn></div>
    </v-card>
  </div>
</template>

<style scoped>
.privacy-banner { border: 1px solid rgba(45,212,191,.18); background: rgba(45,212,191,.045); border-radius: 16px; }
.empty-state { border: 1px dashed rgba(148,163,184,.20); border-radius: 16px; }
</style>
