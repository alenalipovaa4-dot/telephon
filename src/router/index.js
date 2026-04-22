import { createRouter, createWebHistory } from 'vue-router'
import { getAuth } from 'firebase/auth'
import LoginView from '../views/LoginView.vue'
import CentersView from '../views/CentersView.vue'
import AddCenterView from '../views/AddCenterView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'centers', component: CentersView },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/add-center', name: 'add-center', component: AddCenterView, meta: { requiresAuth: true } }
  ]
})

router.beforeEach((to, from, next) => {
  const auth = getAuth()
  if (to.meta.requiresAuth && !auth.currentUser) {
    next('/login')
  } else {
    next()
  }
})

export default router