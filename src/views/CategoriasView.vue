<template>
  <div class="categorias">
    <div class="page-header">
      <h2>🗂️ Categorias</h2>
      <p>Gerencie as categorias das peças do seu estoque.</p>
    </div>

    <div class="form-card">
      <h3>{{ modoEdicao ? '✏️ Editar categoria' : '➕ Nova categoria' }}</h3>
      <div class="form-inline">
        <input
          v-model="nomeCategoria"
          type="text"
          placeholder="Ex: Freios, Motor, Suspensão..."
          @keyup.enter="salvarCategoria"
        />
        <button class="btn-cancelar" v-if="modoEdicao" @click="cancelarEdicao">
          Cancelar
        </button>
        <button class="btn-salvar" @click="salvarCategoria" :disabled="salvando">
          {{ salvando ? 'Salvando...' : (modoEdicao ? 'Salvar' : 'Adicionar') }}
        </button>
      </div>
      <p v-if="erro" class="erro">{{ erro }}</p>
    </div>

    <div v-if="categorias.length === 0" class="vazio">
      Nenhuma categoria cadastrada ainda.
    </div>

    <div v-else class="lista-categorias">
      <div
        v-for="cat in categorias"
        :key="cat.id"
        class="categoria-item"
      >
        <span class="cat-nome">{{ cat.nome }}</span>
        <div class="cat-acoes">
          <button class="btn-editar" @click="iniciarEdicao(cat)">✏️ Editar</button>
          <button class="btn-remover" @click="removerCategoria(cat.id)">🗑️ Excluir</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, where, onSnapshot
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()

const nomeCategoria = ref('')
const erro = ref('')
const salvando = ref(false)
const modoEdicao = ref(false)
const idEdicao = ref(null)
const categorias = ref([])

async function salvarCategoria() {
  erro.value = ''
  if (!nomeCategoria.value.trim()) {
    erro.value = 'Informe o nome da categoria.'
    return
  }
  salvando.value = true
  try {
    if (modoEdicao.value) {
      await updateDoc(doc(db, 'categorias', idEdicao.value), {
        nome: nomeCategoria.value.trim()
      })
      cancelarEdicao()
    } else {
      await addDoc(collection(db, 'categorias'), {
        nome: nomeCategoria.value.trim(),
        userId: authStore.user.uid
      })
      nomeCategoria.value = ''
    }
  } catch (e) {
    erro.value = 'Erro ao salvar. Tente novamente.'
  } finally {
    salvando.value = false
  }
}

function iniciarEdicao(cat) {
  modoEdicao.value = true
  idEdicao.value = cat.id
  nomeCategoria.value = cat.nome
}

function cancelarEdicao() {
  modoEdicao.value = false
  idEdicao.value = null
  nomeCategoria.value = ''
  erro.value = ''
}

async function removerCategoria(id) {
  await deleteDoc(doc(db, 'categorias', id))
}

const q = query(
  collection(db, 'categorias'),
  where('userId', '==', authStore.user.uid)
)
const unsubscribe = onSnapshot(q, (snapshot) => {
  categorias.value = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
})

onUnmounted(() => unsubscribe())
</script>

<style scoped>
.categorias {
  max-width: 700px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.page-header h2 {
  font-size: 1.6rem;
  color: #fff;
  font-weight: 800;
}

.page-header p {
  color: #8a9bb0;
  font-size: 0.9rem;
  margin-top: 0.3rem;
}

.form-card {
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-card h3 {
  font-size: 0.95rem;
  color: #e8a200;
  font-weight: 700;
}

.form-inline {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

input {
  flex: 1;
  min-width: 200px;
  padding: 0.7rem 1rem;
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

.btn-salvar {
  padding: 0.7rem 1.5rem;
  background: #e8a200;
  color: #0f1923;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-salvar:hover:not(:disabled) {
  background: #ffb800;
}

.btn-salvar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-cancelar {
  padding: 0.7rem 1.2rem;
  background: transparent;
  color: #8a9bb0;
  border: 1.5px solid #1e2f42;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-cancelar:hover {
  border-color: #8a9bb0;
  color: #e0e0e0;
}

.erro {
  color: #e05555;
  font-size: 0.88rem;
}

.vazio {
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 12px;
  padding: 2rem;
  text-align: center;
  color: #8a9bb0;
}

.lista-categorias {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.categoria-item {
  background: #141e2b;
  border: 1px solid #1e2f42;
  border-radius: 10px;
  padding: 1rem 1.2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: border-color 0.2s;
}

.categoria-item:hover {
  border-color: #e8a200;
}

.cat-nome {
  font-weight: 600;
  color: #e0e0e0;
}

.cat-acoes {
  display: flex;
  gap: 0.5rem;
}

.btn-editar,
.btn-remover {
  padding: 0.35rem 0.8rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-editar {
  background: rgba(232, 162, 0, 0.12);
  color: #e8a200;
}

.btn-editar:hover {
  background: rgba(232, 162, 0, 0.25);
}

.btn-remover {
  background: rgba(224, 85, 85, 0.12);
  color: #e05555;
}

.btn-remover:hover {
  background: rgba(224, 85, 85, 0.25);
}
</style>