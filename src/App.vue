<template>
  <div id="app-container">
    <nav>
      <div class="nav-brand">
        <span class="brand-icon">⚙️</span>
        <span class="brand-text">AutoStock</span>
      </div>
      <div class="nav-links" v-if="authStore.user">
        <router-link to="/">Início</router-link>
        <router-link to="/dashboard">Estoque</router-link>
        <router-link to="/categorias">Categorias</router-link>
        <router-link to="/clientes">Clientes</router-link>
        <router-link to="/vendas">Vendas</router-link>
      </div>
      <div class="nav-links" v-else>
        <router-link to="/">Início</router-link>
        <router-link to="/login">Login</router-link>
      </div>
      <div class="nav-right" v-if="authStore.user">
        <span class="nav-email">{{ authStore.user.email }}</span>
        <button class="btn-sair" @click="sair">Sair</button>
      </div>
    </nav>
    <router-view />
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/authStore'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

async function sair() {
  await authStore.logout()
  router.push('/login')
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', sans-serif;
  background: #0f1923;
  color: #e0e0e0;
  min-height: 100vh;
}

#app {
  max-width: 100%;
  margin: 0;
  padding: 0;
  text-align: left;
}

nav {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 2rem;
  background: #0a1118;
  border-bottom: 2px solid #e8a200;
  position: sticky;
  top: 0;
  z-index: 100;
  flex-wrap: wrap;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.brand-icon { font-size: 1.4rem; }

.brand-text {
  font-size: 1.2rem;
  font-weight: 800;
  color: #e8a200;
  letter-spacing: 1px;
}

.nav-links {
  display: flex;
  gap: 0.3rem;
  flex: 1;
  flex-wrap: wrap;
}

.nav-links a {
  color: #aaa;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.9rem;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  transition: all 0.2s;
}

.nav-links a:hover {
  color: #e8a200;
  background: rgba(232, 162, 0, 0.08);
}

.nav-links a.router-link-active {
  color: #e8a200;
  background: rgba(232, 162, 0, 0.12);
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: auto;
}

.nav-email {
  font-size: 0.78rem;
  color: #555;
}

.btn-sair {
  padding: 0.35rem 1rem;
  background: transparent;
  color: #e05555;
  border: 1.5px solid #e05555;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-sair:hover {
  background: #e05555;
  color: white;
}
</style>