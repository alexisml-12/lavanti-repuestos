import { defineConfig, loadEnv, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// `vite` no ejecuta la carpeta /api (eso lo hace Vercel); esto la sirve en local
const apiLocal = (): Plugin => ({
  name: 'api-local',
  configureServer(server) {
    server.middlewares.use('/api/chat', async (req, res) => {
      try {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        const partes: Buffer[] = []
        for await (const parte of req) partes.push(parte as Buffer)
        const { POST } = await server.ssrLoadModule('/api/chat.ts')
        const respuesta: Response = await POST(
          new Request('http://localhost/api/chat', { method: 'POST', body: Buffer.concat(partes).toString() }),
        )
        res.statusCode = respuesta.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await respuesta.text())
      } catch (e) {
        console.error(e)
        res.statusCode = 500
        res.end(JSON.stringify({ error: 'Error en la función local' }))
      }
    })
  },
})

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [vue(), tailwindcss(), apiLocal()] }
})
