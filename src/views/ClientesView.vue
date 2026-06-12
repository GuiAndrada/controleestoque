<template>
  <div class="clientes">
    <div class="page-header">
      <h2>👤 Clientes</h2>
      <p>Gerencie os clientes cadastrados.</p>
    </div>

    <!-- Formulário -->
    <div class="form-card">
      <h3>{{ modoEdicao ? '✏️ Editar cliente' : '➕ Novo cliente' }}</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Nome *</label>
          <input v-model="form.nome" type="text" placeholder="Nome completo" />
        </div>
        <div class="form-group">
          <label>Telefone</label>
          <input v-model="form.telefone" type="text" placeholder="(11) 99999-9999" />
        </div>
        <div class="form-group">
          <label>E-mail</label>
          <input v-model="form.email" type="email" placeholder="cliente@email.com" />
        </div>
      </div>
      <p v-if="erroForm" class="erro">{{ erroForm }}</p>
      <div class="form-botoes">
        <button class="btn-cancelar" v-if="modoEdicao" @click="cancelarEdicao">Cancelar</button>
        <button class="btn-salvar" @click="salvarCliente" :disabled="salvando">
          {{ salvando ? 'Salvando...' : (modoEdicao ? 'Salvar alterações' : 'Adicionar cliente') }}
        </button>
      </div>
    </div>

    <!-- Busca -->
    <input
      v-model="busca"
      type="text"
      placeholder="🔍 Pesquisar cliente por nome..."
      class="input-busca"
    />

    <!-- Vazio -->
    <div v-if="clientes.length === 0" class="vazio">
      Nenhum cliente cadastrado ainda.
    </div>
    <div v-else-if="clientesFiltrados.length === 0" class="vazio">
      Nenhum cliente encontrado.
    </div>

    <!-- Lista -->
    <div v-else class="lista-clientes">
      <div v-for="cli in clientesFiltrados" :key="cli.id" class="cliente-card">
        <div class="cli-info">
          <span class="cli-nome">{{ cli.nome }}</span>
          <span class="cli-detalhe" v-if="cli.telefone">📞 {{ cli.telefone }}</span>
          <span class="cli-detalhe" v-if="cli.email">✉️ {{ cli.email }}</span>
        </div>
        <div class="cli-acoes">
          <button class="btn-editar" @click="iniciarEdicao(cli)">✏️ Editar</button>
          <button class="btn-remover" @click="removerCliente(cli.id)">🗑️ Excluir</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, where, onSnapshot
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()

const form = ref({ nome: '', telefone: '', email: '' })
const erroForm = ref('')
const salvando = ref(false)
const modoEdicao = ref(false)
const idEdicao = ref(null)
const busca = ref('')
const clientes = ref([])

const clientesFiltrados = computed(() => {
  if (!busca.value.trim()) return clientes.value
  const t = busca.value.toLowerCase()
  return clientes.value.filter((c) => c.nome.toLowerCase().includes(t))
})

async function salvarCliente() {
  erroForm.value = ''
  if (!form.value.nome.trim()) { erroForm.value = 'Informe o nome do cliente.'; return }
  salvando.value = true
  try {
    if (modoEdicao.value) {
      await updateDoc(doc(db, 'clientes', idEdicao.value), {
        nome: form.value.nome.trim(),
        telefone: form.value.telefone.trim(),
        email: form.value.email.trim()
      })
      cancelarEdicao()
    } else {
      await addDoc(collection(db, 'clientes'), {
        nome: form.value.nome.trim(),
        telefone: form.value.telefone.trim(),
        email: form.value.email.trim(),
        userId: authStore.user.uid,
        criadoEm: new Date()
      })
      form.value = { nome: '', telefone: '', email: '' }
    }
  } catch (e) {
    erroForm.value = 'Erro ao salvar. Tente novamente.'
  } finally {
    salvando.value = false
  }
}

function iniciarEdicao(cli) {
  modoEdicao.value = true
  idEdicao.value = cli.id
  form.value = { nome: cli.nome, telefone: cli.telefone || '', email: cli.email || '' }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicao() {
  modoEdicao.value = false
  idEdicao.value = null
  form.value = { nome: '', telefone: '', email: '' }
  erroForm.value = ''
}

async function removerCliente(id) {
  await deleteDoc(doc(db, 'clientes', id))
}

const q = query(collection(db, 'clientes'), where('userId', '==', authStore.user.uid))
const unsub = onSnapshot(q, (s) => {
  clientes.value = s.docs.map((d) => ({ id: d.id, ...d.data() }))
})
onUnmounted(() => unsub())
</script>

<style scoped>
.clientes {
  max-width: 800px; margin: 0 auto; padding: 2rem 1.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
}
.page-header h2 { font-size: 1.6rem; color: #fff; font-weight: 800; }
.page-header p { color: #8a9bb0; font-size: 0.9rem; margin-top: 0.3rem; }
.form-card {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;
}
.form-card h3 { font-size: 0.95rem; color: #e8a200; font-weight: 700; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
.form-group { display: flex; flex-direction: column; gap: 0.4rem; }
label { font-size: 0.82rem; color: #8a9bb0; font-weight: 600; }
input {
  padding: 0.65rem 0.9rem; background: #0f1923; border: 1.5px solid #1e2f42;
  border-radius: 8px; font-size: 0.9rem; color: #e0e0e0; transition: border-color 0.2s;
}
input:focus { outline: none; border-color: #e8a200; }
input::placeholder { color: #3a4a5a; }
.form-botoes { display: flex; gap: 0.75rem; justify-content: flex-end; }
.btn-salvar {
  padding: 0.6rem 1.5rem; background: #e8a200; color: #0f1923;
  border: none; border-radius: 8px; font-weight: 700; cursor: pointer; transition: all 0.2s;
}
.btn-salvar:hover:not(:disabled) { background: #ffb800; }
.btn-salvar:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-cancelar {
  padding: 0.6rem 1.2rem; background: transparent; color: #8a9bb0;
  border: 1.5px solid #1e2f42; border-radius: 8px; font-weight: 600; cursor: pointer;
}
.input-busca {
  width: 100%; padding: 0.7rem 1rem; background: #141e2b; border: 1.5px solid #1e2f42;
  border-radius: 8px; font-size: 0.9rem; color: #e0e0e0; transition: border-color 0.2s;
}
.input-busca:focus { outline: none; border-color: #e8a200; }
.input-busca::placeholder { color: #3a4a5a; }
.lista-clientes { display: flex; flex-direction: column; gap: 0.75rem; }
.cliente-card {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 10px;
  padding: 1rem 1.2rem; display: flex; align-items: center;
  justify-content: space-between; gap: 1rem; flex-wrap: wrap; transition: border-color 0.2s;
}
.cliente-card:hover { border-color: #e8a200; }
.cli-info { display: flex; flex-direction: column; gap: 0.3rem; }
.cli-nome { font-weight: 700; color: #e0e0e0; font-size: 1rem; }
.cli-detalhe { font-size: 0.82rem; color: #8a9bb0; }
.cli-acoes { display: flex; gap: 0.5rem; }
.btn-editar, .btn-remover {
  padding: 0.35rem 0.8rem; border: none; border-radius: 6px;
  cursor: pointer; font-size: 0.82rem; font-weight: 600; transition: all 0.2s;
}
.btn-editar { background: rgba(232, 162, 0, 0.12); color: #e8a200; }
.btn-editar:hover { background: rgba(232, 162, 0, 0.25); }
.btn-remover { background: rgba(224, 85, 85, 0.12); color: #e05555; }
.btn-remover:hover { background: rgba(224, 85, 85, 0.25); }
.vazio {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 2rem; text-align: center; color: #8a9bb0;
}
.erro { color: #e05555; font-size: 0.88rem; }
</style>