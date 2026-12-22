<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Repuesto } from '../supabase'

const props = defineProps<{ repuesto: Repuesto; ocupado: boolean }>()
const emit = defineEmits<{ ajustar: [id: number, cantidad: number] }>()

const cantidad = ref(1)
const valida = computed(() => Number.isInteger(cantidad.value) && cantidad.value > 0)

const estado = computed(() => {
  if (props.repuesto.stock === 0) return { texto: 'Agotado', clase: 'bg-red-100 text-red-700' }
  if (props.repuesto.stock <= 5) return { texto: 'Stock bajo', clase: 'bg-amber-100 text-amber-800' }
  return { texto: 'Disponible', clase: 'bg-emerald-100 text-emerald-700' }
})

const precio = computed(() =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
    .format(props.repuesto.precio),
)
</script>

<template>
  <article class="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex items-center justify-between text-xs">
      <span class="text-slate-500">{{ repuesto.referencia }} · {{ repuesto.categoria }}</span>
      <span class="rounded-full px-2 py-0.5 font-medium" :class="estado.clase">{{ estado.texto }}</span>
    </div>
    <h2 class="font-semibold">{{ repuesto.nombre }}</h2>
    <p class="text-sm text-slate-600">{{ repuesto.descripcion }}</p>
    <div class="mt-auto flex items-end justify-between pt-2">
      <span class="text-lg font-bold">{{ precio }}</span>
      <span class="text-sm">Stock: <strong>{{ repuesto.stock }}</strong></span>
    </div>
    <div class="flex gap-2">
      <input v-model.number="cantidad" type="number" min="1" aria-label="Cantidad"
        class="w-20 rounded-lg border border-slate-300 px-2 py-1" />
      <button class="flex-1 rounded-lg bg-teal-600 py-1 text-white disabled:opacity-40"
        :disabled="ocupado || !valida || cantidad > repuesto.stock"
        @click="emit('ajustar', repuesto.id, -cantidad)">Salida</button>
      <button class="flex-1 rounded-lg border border-teal-600 py-1 text-teal-700 disabled:opacity-40"
        :disabled="ocupado || !valida"
        @click="emit('ajustar', repuesto.id, cantidad)">Entrada</button>
    </div>
  </article>
</template>
