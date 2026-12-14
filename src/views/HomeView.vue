<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useEventsStore } from '../stores/events'
import { apiMessage } from '../services/api'
const store=useEventsStore(); const events=store.events; const isAlert=ref(false); const isShaking=ref(false); const lastSimulation=ref(false); const error=ref(''); let resetTimer:number|undefined
onMounted(async()=>{try{await store.fetchEvents()}catch(e){error.value=apiMessage(e)}})
const totalPuffs=computed(()=>events.reduce((s,e)=>s+e.quantidade,0)); const activeAlerts=computed(()=>events.filter(e=>e.alertaAtivo).length); const citiesTracked=computed(()=>new Set(events.filter(e=>e.cidade&&e.cidade!=='Não informado').map(e=>e.cidade)).size); const lifeLostSeconds=computed(()=>totalPuffs.value*30); const lifeLostText=computed(()=>`${Math.floor(lifeLostSeconds.value/60)}m ${String(lifeLostSeconds.value%60).padStart(2,'0')}s`)
const impactCards=computed(()=>[{icon:'mdi-lungs',label:'Pulmões',detail:'risco de bronquite',value:`${Math.min(totalPuffs.value*1.5,99).toFixed(1)}%`,color:'#60a5fa'},{icon:'mdi-heart-pulse',label:'Coração',detail:'oxigenação reduzida',value:`${Math.min(totalPuffs.value*1.2,99).toFixed(1)}%`,color:'#fb7185'},{icon:'mdi-brain',label:'Cérebro',detail:'risco cognitivo',value:totalPuffs.value>12?'Alto':totalPuffs.value>5?'Leve':'Normal',color:'#c084fc'},{icon:'mdi-blood-bag',label:'Sangue',detail:'inflamação vascular',value:totalPuffs.value>18?'Grave':totalPuffs.value>8?'Moderado':'Baixo',color:'#f87171'},{icon:'mdi-dna',label:'DNA',detail:'substâncias inaladas',value:`${(totalPuffs.value*.5).toFixed(1)} mg`,color:'#facc15'},{icon:'mdi-eye-outline',label:'Olhos / pele',detail:'nutrição dos tecidos',value:totalPuffs.value>16?'Comprometida':'Normal',color:'#4ade80'}])
async function simulatePuff(){try{await store.createEvent({data:new Date().toISOString().slice(0,10),quantidade:1,tipoProduto:'Cigarro',intensidade:'Moderada',gatilho:'Simulação educativa',categoriaId:1,cep:'',bairro:'',cidade:'',estado:'',alertaAtivo:true,observacoes:'Evento criado pela simulação educativa.'});isAlert.value=true;isShaking.value=true;lastSimulation.value=true;window.clearTimeout(resetTimer);resetTimer=window.setTimeout(()=>{isAlert.value=false;isShaking.value=false;lastSimulation.value=false},3500)}catch(e){error.value=apiMessage(e)}}
</script>

<template>
  <div class="d-flex flex-column ga-8">
    <section class="hero-grid">
      <div class="hero-copy py-2 py-md-7">
        <div class="hero-kicker mb-4">MONITORAMENTO EDUCATIVO · PRIVACIDADE EM PRIMEIRO LUGAR</div>
        <h1 class="hero-title mb-5">Cada sinal importa.<br /><span>Respire melhor.</span></h1>
        <p class="text-body-1 text-medium-emphasis hero-description mb-7">Uma experiência visual para perceber o efeito cumulativo das tragadas e observar padrões de forma responsável — sem expor endereços ou identificar pessoas.</p>
        <div class="d-flex flex-wrap ga-3">
          <v-btn color="primary" size="large" prepend-icon="mdi-plus" to="/eventos">Registrar evento</v-btn>
          <v-btn color="primary" variant="tonal" size="large" prepend-icon="mdi-filter-variant" to="/consulta">Explorar consulta</v-btn>
        </div>
      </div>
      <v-card class="surface-card hero-orbit pa-5 pa-md-7">
        <div class="d-flex justify-space-between align-start mb-6">
          <div><div class="section-label mb-2">LEITURA DO SISTEMA</div><div class="text-h5 font-weight-bold">Sinais de hoje</div></div>
          <v-chip color="success" size="small" variant="tonal" prepend-icon="mdi-shield-check">local</v-chip>
        </div>
        <div class="orbit-content">
          <div class="orbit-circle orbit-circle-large"><div class="orbit-circle orbit-circle-medium"><div class="orbit-core"><v-icon icon="mdi-weather-windy" size="36" /></div></div></div>
          <div class="orbit-tag orbit-tag-a"><span class="dot dot-teal" /> {{ totalPuffs }} tragadas</div>
          <div class="orbit-tag orbit-tag-b"><span class="dot dot-amber" /> {{ activeAlerts }} alertas</div>
          <div class="orbit-tag orbit-tag-c"><span class="dot dot-blue" /> {{ citiesTracked }} regiões</div>
        </div>
        <div class="d-flex align-end justify-space-between mt-6"><div><div class="text-caption text-medium-emphasis">tempo estimado perdido</div><div class="stat-number text-primary">{{ lifeLostText }}</div></div><v-icon color="primary" icon="mdi-arrow-top-right" /></div>
      </v-card>
    </section>

    <section class="d-flex flex-column ga-4">
      <div class="d-flex flex-wrap justify-space-between align-end ga-3"><div><div class="section-label mb-2">EXPERIÊNCIA EM TEMPO REAL</div><h2 class="text-h4 font-weight-bold">Simule o alerta</h2></div><p class="text-caption text-medium-emphasis mb-1">A ação abaixo cria um registro na API.</p></div>
      <v-card class="surface-card pa-4 pa-md-7">
        <v-row align="center">
          <v-col cols="12" md="4" class="text-center">
            <div class="d-flex justify-center"><div class="device-watch" :class="{ shake: isShaking }"><div class="device-watch-screen" :class="{ alert: isAlert }"><template v-if="isAlert"><v-icon icon="mdi-alert-circle-outline" color="error" size="35" class="pulse-soft" /><div class="text-caption text-error mt-2">TRAGADA DETECTADA</div><div class="text-h5 font-weight-black text-white">-0:30</div><div class="text-caption text-medium-emphasis">tempo estimado</div></template><template v-else><v-icon icon="mdi-weather-windy" color="primary" size="40" /><div class="text-caption text-medium-emphasis mt-3">pronto para</div><div class="text-body-2 font-weight-bold">monitorar</div></template></div></div></div>
            <v-btn class="mt-6" :color="isAlert ? 'error' : 'primary'" size="large" block prepend-icon="mdi-flash" @click="simulatePuff">{{ isAlert ? 'Alerta ativo' : 'Simular tragada' }}</v-btn>
            <div class="text-caption text-medium-emphasis mt-3">Use para demonstrar a resposta imediata do sistema.</div>
          </v-col>
          <v-col cols="12" md="8">
            <div class="phone-shell"><div class="phone-screen"><div class="d-flex justify-space-between align-center mb-5"><div><div class="text-overline text-primary">PAINEL CUMULATIVO</div><div class="text-subtitle-1 font-weight-bold">Danos monitorados</div></div><v-avatar size="32" color="primary" variant="tonal"><v-icon icon="mdi-chart-line" size="17" /></v-avatar></div><div class="d-flex ga-2 mb-4"><v-chip size="small" variant="tonal" color="error">{{ totalPuffs }} tragadas</v-chip><v-chip size="small" variant="tonal" color="secondary">{{ lastSimulation ? 'atualizado agora' : 'acompanhando' }}</v-chip></div><div class="d-flex flex-column ga-2"><div v-for="card in impactCards" :key="card.label" class="dashboard-row pa-3 d-flex align-center ga-3" :class="{ flash: lastSimulation }"><v-avatar size="36" variant="tonal" :color="card.color"><v-icon :icon="card.icon" size="19" /></v-avatar><div class="flex-grow-1 min-width-0"><div class="text-body-2 font-weight-bold">{{ card.label }}</div><div class="text-caption text-medium-emphasis text-truncate">{{ card.detail }}</div></div><div class="text-body-2 font-weight-bold" :style="{ color: card.color }">{{ card.value }}</div></div></div></div></div>
          </v-col>
        </v-row>
      </v-card>
    </section>

    <section>
      <div class="d-flex justify-space-between align-end mb-4"><div><div class="section-label mb-2">VISÃO RÁPIDA</div><h2 class="text-h5 font-weight-bold">O que está acontecendo</h2></div><v-btn variant="text" color="primary" to="/consulta" append-icon="mdi-arrow-right">Ver dados</v-btn></div>
      <v-row>
        <v-col cols="12" sm="4"><v-card class="surface-card pa-5 h-100"><v-icon icon="mdi-database-outline" color="primary" size="28" class="mb-5" /><div class="stat-number">{{ events.length }}</div><div class="text-body-2 text-medium-emphasis">eventos registrados</div></v-card></v-col>
        <v-col cols="12" sm="4"><v-card class="surface-card pa-5 h-100"><v-icon icon="mdi-map-marker-outline" color="info" size="28" class="mb-5" /><div class="stat-number">{{ citiesTracked }}</div><div class="text-body-2 text-medium-emphasis">cidades com registros</div></v-card></v-col>
        <v-col cols="12" sm="4"><v-card class="surface-card pa-5 h-100"><v-icon icon="mdi-lock-outline" color="secondary" size="28" class="mb-5" /><div class="stat-number">API</div><div class="text-body-2 text-medium-emphasis">autenticada e protegida</div></v-card></v-col>
      </v-row>
    </section>

    <div class="footer-note pt-5 text-caption text-medium-emphasis d-flex flex-wrap justify-space-between ga-3"><span><v-icon icon="mdi-information-outline" size="15" class="mr-1" /> Dados demonstrativos e autodeclarados.</span><span>Os agrupamentos regionais mostram registros do sistema, não prevalência populacional.</span></div>
  </div>
</template>

<style scoped>
.hero-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(360px, .85fr); gap: 34px; align-items: center; }
.hero-description { max-width: 610px; line-height: 1.7; }
.hero-orbit { min-height: 380px; overflow: hidden; }
.orbit-content { position: relative; min-height: 220px; display: grid; place-items: center; }
.orbit-circle { border-radius: 50%; border: 1px solid rgba(45,212,191,.18); display: grid; place-items: center; }
.orbit-circle-large { width: 210px; height: 210px; box-shadow: 0 0 60px rgba(45,212,191,.08); }
.orbit-circle-medium { width: 146px; height: 146px; border-color: rgba(96,165,250,.22); }
.orbit-core { width: 78px; height: 78px; border-radius: 26px; display: grid; place-items: center; color: #06221f; background: #2dd4bf; transform: rotate(-8deg); box-shadow: 0 14px 35px rgba(45,212,191,.3); }
.orbit-tag { position: absolute; font-size: 11px; color: #d8e2ef; background: #15243a; padding: 8px 11px; border-radius: 999px; border: 1px solid rgba(148,163,184,.14); }
.orbit-tag-a { top: 14px; left: 5px; }.orbit-tag-b { top: 85px; right: 0; }.orbit-tag-c { bottom: 12px; left: 20px; }
.dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; margin-right: 6px; }.dot-teal { background: #2dd4bf; }.dot-amber { background: #f59e0b; }.dot-blue { background: #60a5fa; }
@media (max-width: 900px) { .hero-grid { grid-template-columns: 1fr; } .hero-orbit { min-height: 330px; } }
</style>
