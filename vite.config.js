import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './', // compatível com GitHub Pages em subpastas
  build: {
    rollupOptions: {
      output: {
        // Separa as bibliotecas pesadas em chunks individuais para melhor cache
        manualChunks: {
          react:    ['react', 'react-dom'],
          charts:   ['chart.js', 'react-chartjs-2'],
          excel:    ['xlsx'],
          export:   ['jspdf', 'html2canvas', 'jszip', 'file-saver'],
        },
      },
    },
  },
})
