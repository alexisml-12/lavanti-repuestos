import { createClient } from '@supabase/supabase-js'

// Forma de una fila de la tabla `repuestos`
export interface Repuesto {
  id: number
  referencia: string
  nombre: string
  categoria: string
  descripcion: string
  precio: number
  stock: number
}

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
