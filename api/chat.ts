// Función de servidor (Vercel): la clave de Gemini nunca llega al navegador
interface Mensaje {
  rol: 'user' | 'model'
  texto: string
}

const responder = (body: object, status = 200) => Response.json(body, { status })

export async function POST(request: Request): Promise<Response> {
  const { GEMINI_API_KEY, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY } = process.env
  if (!GEMINI_API_KEY || !VITE_SUPABASE_URL || !VITE_SUPABASE_PUBLISHABLE_KEY) {
    return responder({ error: 'Faltan variables de entorno en el servidor' }, 500)
  }

  const body = (await request.json().catch(() => null)) as { mensajes?: Mensaje[] } | null
  const mensajes = Array.isArray(body?.mensajes) ? body.mensajes.slice(-9) : []
  const validos =
    mensajes.length > 0 &&
    mensajes.every(
      (m) => (m?.rol === 'user' || m?.rol === 'model') && typeof m.texto === 'string' && m.texto.length <= 2000,
    )
  if (!validos) return responder({ error: 'Mensaje no válido' }, 400)

  // Se consulta en cada pregunta para responder con el stock actual
  const catalogo = await fetch(
    `${VITE_SUPABASE_URL}/rest/v1/repuestos?select=referencia,nombre,categoria,descripcion,precio,stock`,
    { headers: { apikey: VITE_SUPABASE_PUBLISHABLE_KEY } },
  )
  if (!catalogo.ok) return responder({ error: 'No se pudo consultar el catálogo' }, 502)

  const instrucciones = `Eres el asistente del catálogo de repuestos de Lavanti (lavandería industrial).
Responde en español, breve y en texto plano sin Markdown.
Usa únicamente los datos del catálogo. Si algo no está, dilo; no inventes compatibilidades ni precios.
Los precios son en pesos colombianos (COP). No puedes modificar el stock ni tomar pedidos.
Catálogo en JSON: ${await catalogo.text()}`

  const modelo = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instrucciones }] },
        contents: mensajes.map((m) => ({ role: m.rol, parts: [{ text: m.texto }] })),
      }),
    },
  )

  if (!res.ok) {
    console.error('Gemini', res.status, await res.text())
    const error =
      res.status === 429
        ? 'Se alcanzó el límite gratuito de Gemini. Intenta en un momento.'
        : 'El asistente no está disponible'
    return responder({ error }, 502)
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[]
  }
  const texto = data.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
  return texto ? responder({ texto }) : responder({ error: 'El asistente no devolvió respuesta' }, 502)
}
