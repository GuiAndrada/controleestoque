import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase/config'
import { useAuthStore } from './stores/authStore'
import router from './router'
import App from './App.vue'
import './style.css'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)

const authStore = useAuthStore()

onAuthStateChanged(auth, (usuarioAtual) => {
  authStore.user = usuarioAtual
  if (!authStore.authIsReady) {
    authStore.authIsReady = true
    app.mount('#app')
  }
})