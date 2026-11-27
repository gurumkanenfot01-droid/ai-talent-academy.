import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // Older iPhones/iPads need code compiled down, or they show a blank page.
    target: ['es2019', 'safari14', 'ios14', 'chrome87', 'firefox78', 'edge88'],
  },
})
