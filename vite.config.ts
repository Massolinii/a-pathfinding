import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Served at https://massolinii.it/snippets/a-pathfinding
  base: '/snippets/a-pathfinding/',
  plugins: [react()],
})
