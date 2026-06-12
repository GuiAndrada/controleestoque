<template>
  <div class="vendas">
    <div class="page-header">
      <h2>🛒 Vendas</h2>
      <p>Registre vendas e acompanhe o histórico.</p>
    </div>

    <!-- Nova venda -->
    <div class="form-card">
      <h3>➕ Nova venda</h3>

      <!-- Selecionar cliente -->
      <div class="form-group">
        <label>Cliente *</label>
        <select v-model="clienteSelecionado">
          <option value="">Selecione um cliente...</option>
          <option v-for="cli in clientes" :key="cli.id" :value="cli">
            {{ cli.nome }}
          </option>
        </select>
      </div>

      <!-- Buscar e adicionar peças -->
      <div class="form-group">
        <label>Buscar peça</label>
        <input
          v-model="buscaPeca"
          type="text"
          placeholder="🔍 Digite o nome da peça..."
        />
      </div>

      <!-- Resultados da busca -->
      <div v-if="buscaPeca && pecasFiltradas.length > 0" class="resultados-busca">
        <div
          v-for="peca in pecasFiltradas"
          :key="peca.id"
          class="resultado-item"
          @click="adicionarPeca(peca)"
        >
          <div>
            <span class="res-nome">{{ peca.nome }}</span>
            <span class="res-detalhe">{{ peca.categoria }} · {{ peca.aplicacao || '' }}</span>
          </div>
          <div class="res-direita">
            <span class="res-preco">R$ {{ peca.preco.toFixed(2) }}</span>
            <span :class="peca.quantidade <= 0 ? 'res-sem-estoque' : 'res-estoque'">
              {{ peca.quantidade <= 0 ? 'Sem estoque' : `Estoque: ${peca.quantidade}` }}
            </span>
            <button class="btn-add" :disabled="peca.quantidade <= 0">+ Adicionar</button>
          </div>
        </div>
      </div>
      <div v-else-if="buscaPeca && pecasFiltradas.length === 0" class="sem-resultado">
        Nenhuma peça encontrada.
      </div>

      <!-- Itens da venda atual -->
      <div v-if="itensVenda.length > 0" class="itens-venda">
        <h4>Itens da venda</h4>
        <div v-for="(item, idx) in itensVenda" :key="idx" class="item-venda">
          <div class="item-info">
            <span class="item-nome">{{ item.nome }}</span>
            <span class="item-preco">R$ {{ item.preco.toFixed(2) }} / un.</span>
          </div>
          <div class="item-acoes">
            <button class="qty-btn" @click="diminuirQtd(idx)">−</button>
            <span class="item-qtd">{{ item.quantidade }}</span>
            <button class="qty-btn" @click="aumentarQtd(idx)">+</button>
            <span class="item-subtotal">R$ {{ (item.preco * item.quantidade).toFixed(2) }}</span>
            <button class="btn-remover-item" @click="removerItem(idx)">✕</button>
          </div>
        </div>
        <div class="venda-total">
          <span>Total da venda</span>
          <strong>R$ {{ totalVenda.toFixed(2) }}</strong>
        </div>
      </div>

      <p v-if="erroVenda" class="erro">{{ erroVenda }}</p>

      <div class="form-botoes">
        <button class="btn-cancelar" @click="cancelarVenda" v-if="itensVenda.length > 0">
          Cancelar
        </button>
        <button
          class="btn-salvar"
          @click="confirmarVenda"
          :disabled="salvando || itensVenda.length === 0 || !clienteSelecionado"
        >
          {{ salvando ? 'Registrando...' : 'Confirmar venda' }}
        </button>
      </div>
    </div>

    <!-- Filtros do histórico -->
    <div class="historico-header">
      <h3>📋 Histórico de vendas</h3>
      <input
        v-model="buscaHistorico"
        type="text"
        placeholder="🔍 Pesquisar por cliente ou peça..."
        class="input-busca"
      />
    </div>

    <!-- Vazio -->
    <div v-if="vendas.length === 0" class="vazio">
      Nenhuma venda registrada ainda.
    </div>
    <div v-else-if="vendasFiltradas.length === 0" class="vazio">
      Nenhuma venda encontrada.
    </div>

    <!-- Lista de vendas -->
    <div v-else class="lista-vendas">
      <div v-for="venda in vendasFiltradas" :key="venda.id" class="venda-card">
        <div class="venda-top">
          <div>
            <span class="venda-cliente">👤 {{ venda.clienteNome }}</span>
            <span class="venda-data">{{ formatarData(venda.criadoEm) }}</span>
          </div>
          <span class="venda-valor">R$ {{ venda.total.toFixed(2) }}</span>
        </div>
        <div class="venda-itens">
          <span
            v-for="(item, idx) in venda.itens"
            :key="idx"
            class="venda-item-pill"
          >
            {{ item.nome }} × {{ item.quantidade }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import {
  collection, addDoc, updateDoc, doc,
  query, where, onSnapshot, orderBy
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()

// Dados
const clientes = ref([])
const pecas = ref([])
const vendas = ref([])

// Nova venda
const clienteSelecionado = ref('')
const buscaPeca = ref('')
const itensVenda = ref([])
const erroVenda = ref('')
const salvando = ref(false)

// Histórico
const buscaHistorico = ref('')

// Peças filtradas pela busca (só com estoque)
const pecasFiltradas = computed(() => {
  if (!buscaPeca.value.trim()) return []
  const t = buscaPeca.value.toLowerCase()
  return pecas.value.filter((p) =>
    p.nome.toLowerCase().includes(t) ||
    (p.aplicacao && p.aplicacao.toLowerCase().includes(t))
  )
})

// Total da venda atual
const totalVenda = computed(() =>
  itensVenda.value.reduce((acc, i) => acc + i.preco * i.quantidade, 0)
)

// Vendas filtradas pelo histórico
const vendasFiltradas = computed(() => {
  if (!buscaHistorico.value.trim()) return vendas.value
  const t = buscaHistorico.value.toLowerCase()
  return vendas.value.filter(
    (v) =>
      v.clienteNome.toLowerCase().includes(t) ||
      v.itens.some((i) => i.nome.toLowerCase().includes(t))
  )
})

// Adicionar peça aos itens da venda
function adicionarPeca(peca) {
  if (peca.quantidade <= 0) return
  const existente = itensVenda.value.find((i) => i.id === peca.id)
  if (existente) {
    if (existente.quantidade < peca.quantidade) existente.quantidade++
  } else {
    itensVenda.value.push({
      id: peca.id,
      nome: peca.nome,
      preco: peca.preco,
      quantidade: 1,
      estoqueAtual: peca.quantidade
    })
  }
  buscaPeca.value = ''
}

function aumentarQtd(idx) {
  const item = itensVenda.value[idx]
  if (item.quantidade < item.estoqueAtual) item.quantidade++
}

function diminuirQtd(idx) {
  if (itensVenda.value[idx].quantidade > 1) {
    itensVenda.value[idx].quantidade--
  } else {
    removerItem(idx)
  }
}

function removerItem(idx) {
  itensVenda.value.splice(idx, 1)
}

function cancelarVenda() {
  itensVenda.value = []
  clienteSelecionado.value = ''
  buscaPeca.value = ''
  erroVenda.value = ''
}

// Confirmar venda: grava no Firestore e baixa estoque
async function confirmarVenda() {
  erroVenda.value = ''
  if (!clienteSelecionado.value) { erroVenda.value = 'Selecione um cliente.'; return }
  if (itensVenda.value.length === 0) { erroVenda.value = 'Adicione pelo menos uma peça.'; return }

  salvando.value = true
  try {
    // 1. Grava a venda
    await addDoc(collection(db, 'vendas'), {
      userId: authStore.user.uid,
      clienteId: clienteSelecionado.value.id,
      clienteNome: clienteSelecionado.value.nome,
      itens: itensVenda.value.map((i) => ({
        id: i.id,
        nome: i.nome,
        preco: i.preco,
        quantidade: i.quantidade
      })),
      total: totalVenda.value,
      criadoEm: new Date()
    })

    // 2. Baixa o estoque de cada peça vendida
    for (const item of itensVenda.value) {
      const pecaRef = doc(db, 'pecas', item.id)
      const pecaAtual = pecas.value.find((p) => p.id === item.id)
      if (pecaAtual) {
        await updateDoc(pecaRef, {
          quantidade: pecaAtual.quantidade - item.quantidade
        })
      }
    }

    cancelarVenda()
  } catch (e) {
    console.error(e)
    erroVenda.value = 'Erro ao registrar venda. Tente novamente.'
  } finally {
    salvando.value = false
  }
}

function formatarData(data) {
  if (!data) return ''
  const d = data.toDate ? data.toDate() : new Date(data)
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// Listeners em tempo real
const qCli = query(collection(db, 'clientes'), where('userId', '==', authStore.user.uid))
const unsubCli = onSnapshot(qCli, (s) => {
  clientes.value = s.docs.map((d) => ({ id: d.id, ...d.data() }))
})

const qPecas = query(collection(db, 'pecas'), where('userId', '==', authStore.user.uid))
const unsubPecas = onSnapshot(qPecas, (s) => {
  pecas.value = s.docs.map((d) => ({ id: d.id, ...d.data() }))
})

const qVendas = query(
  collection(db, 'vendas'),
  where('userId', '==', authStore.user.uid)
)
const unsubVendas = onSnapshot(qVendas, (s) => {
  vendas.value = s.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const da = a.criadoEm?.toDate ? a.criadoEm.toDate() : new Date(a.criadoEm)
      const db2 = b.criadoEm?.toDate ? b.criadoEm.toDate() : new Date(b.criadoEm)
      return db2 - da
    })
})

onUnmounted(() => { unsubCli(); unsubPecas(); unsubVendas() })
</script>

<style scoped>
.vendas {
  max-width: 900px; margin: 0 auto; padding: 2rem 1.5rem;
  display: flex; flex-direction: column; gap: 1.5rem;
}
.page-header h2 { font-size: 1.6rem; color: #fff; font-weight: 800; }
.page-header p { color: #8a9bb0; font-size: 0.85rem; margin-top: 0.3rem; }
.form-card {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;
}
.form-card h3 { font-size: 0.95rem; color: #e8a200; font-weight: 700; }
.form-group { display: flex; flex-direction: column; gap: 0.4rem; }
label { font-size: 0.82rem; color: #8a9bb0; font-weight: 600; }
input, select {
  padding: 0.65rem 0.9rem; background: #0f1923; border: 1.5px solid #1e2f42;
  border-radius: 8px; font-size: 0.9rem; color: #e0e0e0; transition: border-color 0.2s;
}
input:focus, select:focus { outline: none; border-color: #e8a200; }
input::placeholder { color: #3a4a5a; }
select option { background: #141e2b; color: #e0e0e0; }
/* Resultados busca */
.resultados-busca {
  background: #0f1923; border: 1px solid #1e2f42; border-radius: 8px; overflow: hidden;
}
.resultado-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0.75rem 1rem; border-bottom: 1px solid #1a2535;
  cursor: pointer; transition: background 0.2s; gap: 1rem; flex-wrap: wrap;
}
.resultado-item:last-child { border-bottom: none; }
.resultado-item:hover { background: #141e2b; }
.res-nome { font-weight: 600; color: #e0e0e0; display: block; font-size: 0.9rem; }
.res-detalhe { font-size: 0.78rem; color: #8a9bb0; }
.res-direita { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
.res-preco { color: #e8a200; font-weight: 700; font-size: 0.9rem; }
.res-estoque { font-size: 0.78rem; color: #4caf50; }
.res-sem-estoque { font-size: 0.78rem; color: #e05555; }
.btn-add {
  padding: 0.3rem 0.8rem; background: #e8a200; color: #0f1923;
  border: none; border-radius: 6px; font-weight: 700; font-size: 0.82rem;
  cursor: pointer; transition: all 0.2s;
}
.btn-add:hover:not(:disabled) { background: #ffb800; }
.btn-add:disabled { opacity: 0.4; cursor: not-allowed; }
.sem-resultado { color: #8a9bb0; font-size: 0.88rem; padding: 0.5rem 0; }
/* Itens da venda */
.itens-venda {
  background: #0f1923; border: 1px solid #1e2f42; border-radius: 10px;
  padding: 1rem; display: flex; flex-direction: column; gap: 0.75rem;
}
.itens-venda h4 { font-size: 0.88rem; color: #8a9bb0; font-weight: 700; }
.item-venda {
  display: flex; align-items: center; justify-content: space-between;
  gap: 1rem; flex-wrap: wrap; padding-bottom: 0.75rem;
  border-bottom: 1px solid #1a2535;
}
.item-venda:last-of-type { border-bottom: none; padding-bottom: 0; }
.item-info { display: flex; flex-direction: column; gap: 0.2rem; }
.item-nome { font-weight: 600; color: #e0e0e0; font-size: 0.9rem; }
.item-preco { font-size: 0.78rem; color: #8a9bb0; }
.item-acoes { display: flex; align-items: center; gap: 0.5rem; }
.qty-btn {
  width: 28px; height: 28px; background: #141e2b; border: 1px solid #1e2f42;
  border-radius: 6px; color: #e0e0e0; cursor: pointer; font-size: 1rem;
  display: flex; align-items: center; justify-content: center; transition: all 0.2s;
}
.qty-btn:hover { border-color: #e8a200; color: #e8a200; }
.item-qtd { min-width: 24px; text-align: center; font-weight: 700; color: #e0e0e0; }
.item-subtotal { color: #e8a200; font-weight: 700; font-size: 0.9rem; min-width: 80px; text-align: right; }
.btn-remover-item {
  background: transparent; border: none; color: #e05555;
  cursor: pointer; font-size: 0.9rem; padding: 0.2rem 0.4rem;
  border-radius: 4px; transition: background 0.2s;
}
.btn-remover-item:hover { background: rgba(224, 85, 85, 0.15); }
.venda-total {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 0.75rem; border-top: 1px solid #1e2f42;
  font-size: 1rem; color: #8a9bb0;
}
.venda-total strong { font-size: 1.2rem; color: #e8a200; }
/* Botões */
.form-botoes { display: flex; gap: 0.75rem; justify-content: flex-end; }
.btn-salvar {
  padding: 0.6rem 1.5rem; background: #e8a200; color: #0f1923;
  border: none; border-radius: 8px; font-weight: 700; cursor: pointer; transition: all 0.2s;
}
.btn-salvar:hover:not(:disabled) { background: #ffb800; }
.btn-salvar:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-cancelar {
  padding: 0.6rem 1.2rem; background: transparent; color: #8a9bb0;
  border: 1.5px solid #1e2f42; border-radius: 8px; font-weight: 600; cursor: pointer;
}
/* Histórico */
.historico-header {
  display: flex; align-items: center; justify-content: space-between;
  gap: 1rem; flex-wrap: wrap;
}
.historico-header h3 { font-size: 1rem; color: #fff; font-weight: 700; }
.input-busca {
  flex: 1; min-width: 200px; padding: 0.65rem 1rem; background: #141e2b;
  border: 1.5px solid #1e2f42; border-radius: 8px; font-size: 0.9rem;
  color: #e0e0e0; transition: border-color 0.2s;
}
.input-busca:focus { outline: none; border-color: #e8a200; }
.input-busca::placeholder { color: #3a4a5a; }
.lista-vendas { display: flex; flex-direction: column; gap: 0.75rem; }
.venda-card {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 10px;
  padding: 1rem 1.2rem; display: flex; flex-direction: column;
  gap: 0.6rem; transition: border-color 0.2s;
}
.venda-card:hover { border-color: #e8a200; }
.venda-top {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem;
}
.venda-cliente { font-weight: 700; color: #e0e0e0; display: block; font-size: 0.95rem; }
.venda-data { font-size: 0.78rem; color: #8a9bb0; display: block; margin-top: 0.2rem; }
.venda-valor { font-size: 1.1rem; font-weight: 800; color: #e8a200; white-space: nowrap; }
.venda-itens { display: flex; flex-wrap: wrap; gap: 0.4rem; }
.venda-item-pill {
  background: rgba(232, 162, 0, 0.1); color: #e8a200; border: 1px solid rgba(232, 162, 0, 0.2);
  padding: 0.2rem 0.6rem; border-radius: 999px; font-size: 0.78rem; font-weight: 600;
}
.vazio {
  background: #141e2b; border: 1px solid #1e2f42; border-radius: 12px;
  padding: 2rem; text-align: center; color: #8a9bb0;
}
.erro { color: #e05555; font-size: 0.88rem; }
</style>