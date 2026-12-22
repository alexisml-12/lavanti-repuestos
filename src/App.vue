<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ProductCard from './components/ProductCard.vue'
import ChatBot from './components/ChatBot.vue'
import { supabase, type Repuesto } from './supabase'

const repuestos = ref<Repuesto[]>([])
const busqueda = ref('')
const categoria = ref('')
const cargando = ref(true)
const error = ref('')
const ocupadoId = ref<number | null>(null)

const categorias = computed(() => [...new Set(repuestos.value.map((r) => r.categoria))].sort())

const filtrados = computed(() => {
  const texto = busqueda.value.trim().toLowerCase()
  return repuestos.value.filter(
    (r) =>
      (!categoria.value || r.categoria === categoria.value) &&
      `${r.nombre} ${r.referencia}`.toLowerCase().includes(texto),
  )
})

onMounted(async () => {
  const res = await supabase.from('repuestos').select('*').order('nombre')
  if (res.error) error.value = `No se pudo cargar el catálogo: ${res.error.message}`
  else repuestos.value = res.data as Repuesto[]
  cargando.value = false
})

async function ajustar(id: number, cantidad: number) {
  ocupadoId.value = id
  error.value = ''
  const res = await supabase.rpc('ajustar_stock', { p_id: id, p_cantidad: cantidad })
  if (res.error) error.value = res.error.message
  else repuestos.value = repuestos.value.map((r) => (r.id === id ? (res.data as Repuesto) : r))
  ocupadoId.value = null
}
</script>

<template>
  <header class="bg-slate-900 px-4 py-5 text-white">
    <div class="mx-auto max-w-6xl">
      <h1 class="text-2xl font-bold">Lavanti · Repuestos</h1>
      <p class="text-sm text-slate-300">Catálogo para lavandería industrial</p>
    </div>
  </header>

  <main class="mx-auto max-w-6xl p-4 pb-24">
    <div class="mb-4 flex flex-col gap-2 sm:flex-row">
      <input v-model="busqueda" type="search" placeholder="Buscar por nombre o referencia"
        class="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2" />
      <select v-model="categoria" aria-label="Categoría"
        class="rounded-lg border border-slate-300 bg-white px-3 py-2">
        <option value="">Todas las categorías</option>
        <option v-for="c in categorias" :key="c">{{ c }}</option>
      </select>
    </div>

    <p v-if="error" role="alert" class="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{{ error }}</p>
    <p v-if="cargando">Cargando…</p>
    <p v-else-if="!filtrados.length">No hay repuestos que coincidan.</p>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <ProductCard v-for="r in filtrados" :key="r.id" :repuesto="r"
        :ocupado="ocupadoId === r.id" @ajustar="ajustar" />
    </div>
  </main>

  <ChatBot />
</template>
