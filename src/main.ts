import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import './styles.css'
import App from './App.vue'
import router from './router'

const vuetify = createVuetify({ components, directives, icons: { defaultSet: 'mdi', aliases, sets: { mdi } }, theme: { defaultTheme: 'alertaDark', themes: { alertaDark: { dark: true, colors: { background: '#08111f', surface: '#101d31', 'surface-variant': '#1b2a40', primary: '#2dd4bf', secondary: '#f59e0b', error: '#fb7185', info: '#60a5fa', success: '#34d399' } } } }, defaults: { VBtn: { rounded: 'lg', variant: 'flat' }, VCard: { rounded: 'xl' }, VTextField: { variant: 'outlined', density: 'comfortable' }, VSelect: { variant: 'outlined', density: 'comfortable' } } })
const app = createApp(App)
app.use(createPinia()).use(router).use(vuetify).mount('#app')
