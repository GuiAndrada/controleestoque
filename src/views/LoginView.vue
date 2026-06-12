<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <span class="login-icon">⚙️</span>
        <h2>AutoStock</h2>
        <p>{{ modoLogin ? 'Faça login para continuar' : 'Crie sua conta' }}</p>
      </div>

      <div class="form-group">
        <label>E-mail</label>
        <input v-model="email" type="email" placeholder="seu@email.com" />
      </div>

      <div class="form-group">
        <label>Senha</label>
        <input v-model="senha" type="password" placeholder="••••••••" />
      </div>

      <p v-if="erro" class="erro">{{ erro }}</p>

      <button class="btn-submit" @click="submeter" :disabled="carregando">
        {{ carregando ? 'Aguarde...' : (modoLogin ? 'Entrar' : 'Cadastrar') }}
      </button>

      <p class="trocar">
        {{ modoLogin ? 'Não tem conta?' : 'Já tem conta?' }}
        <span @click="modoLogin = !modoLogin">
          {{ modoLogin ? 'Cadastre-se' : 'Faça login' }}
        </span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()
const router = useRouter()

const email = ref('')
const senha = ref('')
const erro = ref('')
const carregando = ref(false)
const modoLogin = ref(true)

async function submeter() {
  erro.value = ''
  carregando.value = true
  try {
    if (modoLogin.value) {
      await authStore.login(email.value, senha.value)
    } else {
      await authStore.cadastrar(email.value, senha.value)
    }
    router.push('/dashboard')
  } catch (e) {
    erro.value = traduzirErro(e.code)
  } finally {
    carregando.value = false
  }
}

function traduzirErro(code) {
  const erros = {
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-not-found': 'Usuário não encontrado.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/email-already-in-use': 'E-mail já cadastrado.',
    'auth/weak-password': 'Senha com mínimo 6 caracteres.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.'
  }
  return erros[code] || 'Erro ao autenticar. Tente novamente.'
}
</script>

<style scoped>
.login-page {
  min-height: calc(100vh - 60px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.login-card {
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 16px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.login-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 0.5rem;
}

.login-icon {
  font-size: 2.5rem;
}

.login-header h2 {
  font-size: 1.8rem;
  font-weight: 900;
  color: #e8a200;
}

.login-header p {
  color: #8a9bb0;
  font-size: 0.9rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

label {
  font-size: 0.85rem;
  color: #8a9bb0;
  font-weight: 600;
}

input {
  padding: 0.75rem 1rem;
  background: #0f1923;
  border: 1.5px solid #1e2f42;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #e0e0e0;
  transition: border-color 0.2s;
}

input:focus {
  outline: none;
  border-color: #e8a200;
}

input::placeholder {
  color: #3a4a5a;
}

.btn-submit {
  padding: 0.8rem;
  background: #e8a200;
  color: #0f1923;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 0.3rem;
}

.btn-submit:hover:not(:disabled) {
  background: #ffb800;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.erro {
  color: #e05555;
  font-size: 0.88rem;
  text-align: center;
}

.trocar {
  text-align: center;
  font-size: 0.88rem;
  color: #8a9bb0;
}

.trocar span {
  color: #e8a200;
  cursor: pointer;
  font-weight: 600;
}

.trocar span:hover {
  text-decoration: underline;
}
</style>