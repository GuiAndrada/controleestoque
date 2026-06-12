<template>
  <div class="home">
    <div class="hero">
      <div class="hero-content">
        <p class="hero-tag">⚙️ Gestão de Peças Automotivas</p>
        <h1>AutoStock</h1>
        <p class="hero-sub">
          Controle seu estoque de peças com facilidade. Cadastre, edite,
          filtre por categoria e saiba exatamente o que você tem em mãos.
        </p>
        <div v-if="!authStore.user">
          <router-link to="/login" class="btn-hero">Acessar o sistema</router-link>
        </div>
        <div v-else>
          <router-link to="/dashboard" class="btn-hero">Ir para o Estoque</router-link>
        </div>
      </div>
      <div class="hero-icon">🔩</div>
    </div>

    <div class="features">
      <div class="feature-card">
        <div class="feature-icon">📋</div>
        <h3>Cadastro completo</h3>
        <p>Nome, categoria, aplicação, quantidade e preço em um só lugar.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">🔍</div>
        <h3>Filtro por categoria</h3>
        <p>Encontre rapidamente as peças que você precisa.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">✏️</div>
        <h3>Edição e exclusão</h3>
        <p>Mantenha o estoque sempre atualizado com facilidade.</p>
      </div>
      <div class="feature-card">
        <div class="feature-icon">⚡</div>
        <h3>Tempo real</h3>
        <p>Alterações refletem instantaneamente na tela.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '../stores/authStore'
const authStore = useAuthStore()
</script>

<style scoped>
.home {
  max-width: 1000px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 16px;
  padding: 3rem;
}

.hero-tag {
  font-size: 0.85rem;
  color: #e8a200;
  font-weight: 600;
  letter-spacing: 0.5px;
  margin-bottom: 0.75rem;
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-width: 520px;
}

h1 {
  font-size: 3rem;
  font-weight: 900;
  color: #fff;
  letter-spacing: -1px;
}

.hero-sub {
  color: #8a9bb0;
  font-size: 1rem;
  line-height: 1.7;
}

.hero-icon {
  font-size: 8rem;
  opacity: 0.15;
  flex-shrink: 0;
}

.btn-hero {
  display: inline-block;
  padding: 0.8rem 2rem;
  background: #e8a200;
  color: #0f1923;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.95rem;
  transition: all 0.2s;
  margin-top: 0.5rem;
}

.btn-hero:hover {
  background: #ffb800;
  transform: translateY(-1px);
}

.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.feature-card {
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  transition: border-color 0.2s;
}

.feature-card:hover {
  border-color: #e8a200;
}

.feature-icon {
  font-size: 1.8rem;
}

.feature-card h3 {
  font-size: 0.95rem;
  font-weight: 700;
  color: #fff;
}

.feature-card p {
  font-size: 0.85rem;
  color: #8a9bb0;
  line-height: 1.6;
}
</style>