# Lavanti · Catálogo de repuestos con asistente IA

Catálogo de repuestos para lavandería industrial con gestión básica de stock y un chatbot.

**Demo:** https://lavanti-repuestos.vercel.app/

## Funcionalidades

- Catálogo de 15 repuestos, con búsqueda por nombre o referencia y filtro por categoría.
- Indicadores de stock (disponible, bajo, agotado) y registro de entradas y salidas.
- Asistente con Gemini que responde sobre referencias, precios y disponibilidad.

## Stack

Vue 3, TypeScript, Tailwind CSS, Supabase, API de Gemini y Vercel.

## Decisiones técnicas

- La clave de Gemini solo existe en el servidor (`api/chat.ts`).
- El stock se modifica únicamente con la función SQL `ajustar_stock`, que impide dejarlo en negativo. La tabla es de solo lectura para el cliente (RLS).
- El asistente consulta el catálogo en cada pregunta para usar el stock actual. Con un catálogo grande habría que filtrar antes de enviarlo.
- Alcance de la prueba: sin autenticación, por lo que cualquier visitante puede ajustar el stock.

## Ejecutar en local

1. Ejecutar `supabase/schema.sql` en el SQL Editor de un proyecto de Supabase.
2. Copiar `.env.example` a `.env` y completar los valores.
3. `npm install` y `npm run dev`.
