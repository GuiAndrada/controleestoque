<template>
  <div class="dashboard">
    <div class="page-header">
      <h2>📦 Estoque de Peças</h2>
      <p>Logado como: {{ authStore.user?.email }}</p>
    </div>

    <!-- Formulário -->
    <div class="form-card">
      <h3>{{ modoEdicao ? '✏️ Editar peça' : '➕ Nova peça' }}</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>Nome da peça *</label>
          <input v-model="form.nome" type="text" placeholder="Ex: Pastilha de freio dianteira" />
        </div>
        <div class="form-group">
          <label>Categoria *</label>
          <select v-model="form.categoria">
            <option value="">Selecione...</option>
            <option v-for="cat in categorias" :key="cat.id" :value="cat.nome">
              {{ cat.nome }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Aplicação</label>
          <input v-model="form.aplicacao" type="text" placeholder="Ex: Gol 2013-2018" />
        </div>
        <div class="form-group">
          <label>Quantidade *</label>
          <input v-model.number="form.quantidade" type="number" min="0" placeholder="0" />
        </div>
        <div class="form-group">
          <label>Preço unitário (R$) *</label>
          <input v-model.number="form.preco" type="number" min="0" step="0.01" placeholder="0.00" />
        </div>
      </div>
      <p v-if="erroForm" class="erro">{{ erroForm }}</p>
      <div class="form-botoes">
        <button class="btn-cancelar" v-if="modoEdicao" @click="cancelarEdicao">Cancelar</button>
        <button class="btn-salvar" @click="salvarPeca" :disabled="salvando">
          {{ salvando ? 'Salvando...' : (modoEdicao ? 'Salvar alterações' : 'Adicionar peça') }}
        </button>
      </div>
    </div>

    <!-- Resumo -->
    <div class="resumo" v-if="pecas.length > 0">
      <div class="resumo-card">
        <span class="resumo-icon">📦</span>
        <div>
          <strong>{{ pecas.length }}</strong>
          <p>tipos de peças</p>
        </div>
      </div>
      <div class="resumo-card">
        <span class="resumo-icon">🔢</span>
        <div>
          <strong>{{ totalItens }}</strong>
          <p>itens em estoque</p>
        </div>
      </div>
      <div class="resumo-card">
        <span class="resumo-icon">💰</span>
        <div>
          <strong>R$ {{ valorTotal }}</strong>
          <p>valor em estoque</p>
        </div>
      </div>
    </div>

    <!-- Barra de busca + filtro -->
    <div class="busca-bar">
      <input
        v-model="busca"
        type="text"
        placeholder="🔍 Pesquisar peça por nome ou aplicação..."
        class="input-busca"
      />
    </div>

    <div class="filtro-bar" v-if="categorias.length > 0">
      <button
        class="filtro-btn"
        :class="{ ativo: filtroCategoria === '' }"
        @click="filtroCategoria = ''"
      >Todas</button>
      <button
        v-for="cat in categorias"
        :key="cat.id"
        class="filtro-btn"
        :class="{ ativo: filtroCategoria === cat.nome }"
        @click="filtroCategoria = cat.nome"
      >{{ cat.nome }}</button>
    </div>

    <!-- Vazio -->
    <div v-if="pecas.length === 0" class="vazio">
      Nenhuma peça cadastrada ainda. Adicione a primeira peça acima!
    </div>
    <div v-else-if="pecasFiltradas.length === 0" class="vazio">
      Nenhuma peça encontrada com esse filtro.
    </div>

    <!-- Tabela -->
    <div v-else class="tabela-wrap">
      <table class="tabela">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Categoria</th>
            <th>Aplicação</th>
            <th>Qtd.</th>
            <th>Preço unit.</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="peca in pecasFiltradas"
            :key="peca.id"
            :class="{ 'estoque-baixo': peca.quantidade <= 2 }"
          >
            <td class="td-nome">{{ peca.nome }}</td>
            <td><span class="badge-cat">{{ peca.categoria }}</span></td>
            <td class="td-aplicacao">{{ peca.aplicacao || '—' }}</td>
            <td>
              <span :class="peca.quantidade <= 2 ? 'qtd-baixa' : 'qtd-ok'">
                {{ peca.quantidade }}
              </span>
            </td>
            <td>R$ {{ peca.preco.toFixed(2) }}</td>
            <td class="acoes">
              <button class="btn-editar" @click="iniciarEdicao(peca)">✏️</button>
              <button class="btn-remover" @click="removerPeca(peca.id)">🗑️</button>
            </td>
          </tr>
        </tbody>
      </table>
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

const form = ref({ nome: '', categoria: '', aplicacao: '', quantidade: 0, preco: 0 })
const erroForm = ref('')
const salvando = ref(false)
const modoEdicao = ref(false)
const idEdicao = ref(null)
const filtroCategoria = ref('')
const busca = ref('')

const pecas = ref([])
const categorias = ref([])

const totalItens = computed(() =>
  pecas.value.reduce((acc, p) => acc + p.quantidade, 0)
)
const valorTotal = computed(() =>
  pecas.value.reduce((acc, p) => acc + p.preco * p.quantidade, 0).toFixed(2)
)
const pecasFiltradas = computed(() => {
  let lista = pecas.value
  if (filtroCategoria.value) {
    lista = lista.filter((p) => p.categoria === filtroCategoria.value)
  }
  if (busca.value.trim()) {
    const termo = busca.value.toLowerCase()
    lista = lista.filter(
      (p) =>
        p.nome.toLowerCase().includes(termo) ||
        (p.aplicacao && p.aplicacao.toLowerCase().includes(termo))
    )
  }
  return lista
})

function validar() {
  if (!form.value.nome.trim()) return 'Informe o nome da peça.'
  if (!form.value.categoria) return 'Selecione uma categoria.'
  if (form.value.quantidade < 0) return 'A quantidade não pode ser negativa.'
  if (form.value.preco < 0) return 'O preço não pode ser negativo.'
  return ''
}

async function salvarPeca() {
  erroForm.value = validar()
  if (erroForm.value) return
  salvando.value = true
  try {
    if (modoEdicao.value) {
      await updateDoc(doc(db, 'pecas', idEdicao.value), {
        nome: form.value.nome.trim(),
        categoria: form.value.categoria,
        aplicacao: form.value.aplicacao.trim(),
        quantidade: form.value.quantidade,
        preco: form.value.preco
      })
      cancelarEdicao()
    } else {
      await addDoc(collection(db, 'pecas'), {
        nome: form.value.nome.trim(),
        categoria: form.value.categoria,
        aplicacao: form.value.aplicacao.trim(),
        quantidade: form.value.quantidade,
        preco: form.value.preco,
        userId: authStore.user.uid,
        criadoEm: new Date()
      })
      form.value = { nome: '', categoria: '', aplicacao: '', quantidade: 0, preco: 0 }
    }
  } catch (e) {
    console.error(e)
    erroForm.value = 'Erro ao salvar. Tente novamente.'
  } finally {
    salvando.value = false
  }
}

function iniciarEdicao(peca) {
  modoEdicao.value = true
  idEdicao.value = peca.id
  form.value = {
    nome: peca.nome,
    categoria: peca.categoria,
    aplicacao: peca.aplicacao || '',
    quantidade: peca.quantidade,
    preco: peca.preco
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelarEdicao() {
  modoEdicao.value = false
  idEdicao.value = null
  form.value = { nome: '', categoria: '', aplicacao: '', quantidade: 0, preco: 0 }
  erroForm.value = ''
}

async function removerPeca(id) {
  await deleteDoc(doc(db, 'pecas', id))
}

const qPecas = query(collection(db, 'pecas'), where('userId', '==', authStore.user.uid))
const unsubPecas = onSnapshot(qPecas, (s) => {
  pecas.value = s.docs.map((d) => ({ id: d.id, ...d.data() }))
})

const qCats = query(collection(db, 'categorias'), where('userId', '==', authStore.user.uid))
const unsubCats = onSnapshot(qCats, (s) => {
  categorias.value = s.docs.map((d) => ({ id: d.id, ...d.data() }))
})

onUnmounted(() => { unsubPecas(); unsubCats() })
</script>

<style scoped>
.dashboard {
  max-width: 1000px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.page-header h2 { font-size: 1.6rem; color: #fff; font-weight: 800; }
.page-header p { color: #8a9bb0; font-size: 0.85rem; margin-top: 0.3rem; }
.form-card {
  background: #141e2b; border: 1px solid #1e2f42;
  border-radius: 12px; padding: 1.5rem;
  display: flex; flex-direction: column; gap: 1rem;
}
.form-card h3 { font-size: 0.95rem; color: #e8a200; font-weight: 700; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; }
.form-group { display: flex; flex-direction: column; gap: 0.4rem; }
label { font-size: 0.82rem; color: #8a9bb0; font-weight: 600; }
input, select {
  padding: 0.65rem 0.9rem; background: #0f1923;
  border: 1.5px solid #1e2f42; border-radius: 8px;
  font-size: 0.9rem; color: #e0e0e0; transition: border-color 0.2s;
}
input:focus, select:focus { outline: none; border-color: #e8a200; }
input::placeholder { color: #3a4a5a; }
select option { background: #141e2b; color: #e0e0e0; }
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
.btn-cancelar:hover { border-color: #8a9bb0; }
.resumo { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
.resumo-card {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 1rem 1.2rem; display: flex; align-items: center; gap: 0.75rem;
}
.resumo-icon { font-size: 1.5rem; }
.resumo-card strong { font-size: 1.3rem; color: #fff; display: block; }
.resumo-card p { font-size: 0.78rem; color: #8a9bb0; margin: 0; }
.busca-bar { display: flex; gap: 0.75rem; }
.input-busca {
  flex: 1; padding: 0.7rem 1rem; background: #141e2b;
  border: 1.5px solid #1e2f42; border-radius: 8px;
  font-size: 0.9rem; color: #e0e0e0; transition: border-color 0.2s;
}
.input-busca:focus { outline: none; border-color: #e8a200; }
.input-busca::placeholder { color: #3a4a5a; }
.filtro-bar { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.filtro-btn {
  padding: 0.4rem 1rem; background: #141e2b; border: 1.5px solid #1e2f42;
  border-radius: 999px; color: #8a9bb0; font-size: 0.85rem; font-weight: 600; cursor: pointer; transition: all 0.2s;
}
.filtro-btn:hover { border-color: #e8a200; color: #e8a200; }
.filtro-btn.ativo { background: #e8a200; border-color: #e8a200; color: #0f1923; }
.tabela-wrap { background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px; overflow-x: auto; }
.tabela { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.tabela th {
  background: #0f1923; color: #8a9bb0; padding: 0.75rem 1rem; text-align: left;
  font-size: 0.78rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.05em; border-bottom: 1px solid #1e2f42;
}
.tabela td { padding: 0.75rem 1rem; border-bottom: 1px solid #1a2535; color: #c8d6e5; }
.tabela tr:last-child td { border-bottom: none; }
.tabela tr:hover td { background: rgba(255,255,255,0.02); }
.estoque-baixo td { background: rgba(224, 85, 85, 0.05) !important; }
.td-nome { font-weight: 600; color: #e0e0e0 !important; }
.td-aplicacao { font-size: 0.85rem; color: #8a9bb0 !important; }
.badge-cat {
  background: rgba(232, 162, 0, 0.12); color: #e8a200;
  padding: 0.2rem 0.7rem; border-radius: 999px; font-size: 0.78rem; font-weight: 700;
}
.qtd-ok { color: #4caf50; font-weight: 700; }
.qtd-baixa { color: #e05555; font-weight: 700; }
.acoes { display: flex; gap: 0.4rem; }
.btn-editar, .btn-remover {
  background: transparent; border: none; cursor: pointer;
  font-size: 1rem; padding: 0.3rem 0.5rem; border-radius: 6px; transition: background 0.2s;
}
.btn-editar:hover { background: rgba(232, 162, 0, 0.15); }
.btn-remover:hover { background: rgba(224, 85, 85, 0.15); }
.vazio {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 2.5rem; text-align: center; color: #8a9bb0;
}
.erro { color: #e05555; font-size: 0.88rem; }
</style>