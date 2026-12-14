import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('./views/LoginView.vue'), meta: { guest: true } },
    { path: '/', name: 'inicio', component: () => import('./views/HomeView.vue'), meta: { requiresAuth: true } },
    { path: '/eventos', name: 'eventos', component: () => import('./views/CrudView.vue'), meta: { requiresAuth: true } },
    { path: '/categorias', name: 'categorias', component: () => import('./views/CategoriasView.vue'), meta: { requiresAuth: true } },
    { path: '/consulta', name: 'consulta', component: () => import('./views/ConsultaView.vue'), meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ], scrollBehavior: () => ({ top: 0 }),
})
router.beforeEach((to) => { const auth = useAuthStore(); if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } }; if (to.meta.guest && auth.isAuthenticated) return { name: 'inicio' } })
export default router
