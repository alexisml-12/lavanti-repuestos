<script setup lang="ts">
import { nextTick, ref } from 'vue'

interface Mensaje {
  rol: 'user' | 'model'
  texto: string
}

const abierto = ref(false)
const mensajes = ref<Mensaje[]>([])
const entrada = ref('')
const enviando = ref(false)
const error = ref('')
const lista = ref<HTMLElement | null>(null)

async function bajar() {
  await nextTick()
  lista.value?.scrollTo({ top: lista.value.scrollHeight })
}

async function enviar() {
  const texto = entrada.value.trim()
  if (!texto || enviando.value) return
  mensajes.value.push({ rol: 'user', texto }) // 1. muestra la pregunta
  entrada.value = ''                          // 2. limpia el campo
  error.value = ''
  enviando.value = true                       // 3. muestra "Escribiendo…"
  bajar()
  try {
    const res = await fetch('/api/chat', {    // 4. llama al servidor (api/chat.ts)
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensajes: mensajes.value.slice(-9) }),
    })
    const data: { texto?: string; error?: string } = await res.json()
    if (!res.ok || !data.texto) throw new Error(data.error ?? 'Error del asistente')
    mensajes.value.push({ rol: 'model', texto: data.texto }) // 5. muestra la respuesta
  } catch (e) {
    // Se devuelve la pregunta al campo para poder reintentar
    mensajes.value.pop()
    entrada.value = texto
    error.value = e instanceof Error ? e.message : 'Error del asistente'
  } finally {
    enviando.value = false
    bajar()
  }
}
</script>

<template>
  <div class="fixed bottom-4 right-4 z-10 flex flex-col items-end gap-2">
    <section v-if="abierto"
      class="flex h-[28rem] max-h-[70vh] w-[calc(100vw-2rem)] max-w-sm flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
      <h2 class="rounded-t-xl bg-slate-900 px-4 py-3 font-semibold text-white">Asistente de repuestos</h2>
      <div ref="lista" class="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
        <p v-if="!mensajes.length" class="text-slate-500">
          Pregunta por referencias, precios o disponibilidad. Ej.: “¿Tienen correas para secadora?”
        </p>
        <p v-for="(m, i) in mensajes" :key="i" class="whitespace-pre-line rounded-lg px-3 py-2"
          :class="m.rol === 'user' ? 'ml-8 bg-teal-600 text-white' : 'mr-8 bg-slate-100'">{{ m.texto }}</p>
        <p v-if="enviando" class="text-slate-500">Escribiendo…</p>
        <p v-if="error" role="alert" class="text-red-700">{{ error }}</p>
      </div>
      <form class="flex gap-2 border-t border-slate-200 p-2" @submit.prevent="enviar">
        <input v-model="entrada" maxlength="500" aria-label="Pregunta" placeholder="Escribe tu pregunta"
          class="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button class="rounded-lg bg-teal-600 px-3 text-sm text-white disabled:opacity-40"
          :disabled="enviando || !entrada.trim()">Enviar</button>
      </form>
    </section>
    <button class="rounded-full bg-teal-600 px-5 py-3 font-medium text-white shadow-lg" @click="abierto = !abierto">
      {{ abierto ? 'Cerrar' : 'Asistente IA' }}
    </button>
  </div>
</template>
