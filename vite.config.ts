import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    tanstackStart(),
    // Same region as the Neon database.
    nitro({ vercel: { functions: { regions: ['sin1'] } } }),
    react(),
  ],
})
