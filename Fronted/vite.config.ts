import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 1000, // aumenta el límite a 1MB
  },
  base: '/miapp/', // <- Esto asegura que los assets se busquen en la subcarpeta correcta
})
