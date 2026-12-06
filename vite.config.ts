import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

const demo = (file: string) => path.resolve(import.meta.dirname, 'src/demo', file);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
      // A demonstração não usa Firebase: tudo roda em memória.
      'firebase/firestore': demo('firestore.ts'),
      'firebase/auth': demo('auth.ts'),
      'firebase/storage': demo('storage.ts'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/') || id.includes('/node_modules/scheduler/')) return 'vendor-react';
          if (id.includes('/node_modules/lucide-react/')) return 'vendor-icons';
          if (id.includes('/node_modules/motion/') || id.includes('/node_modules/framer-motion/')) return 'vendor-motion';
          if (id.includes('/node_modules/read-excel-file/') || id.includes('/node_modules/write-excel-file/')) return 'vendor-excel';
          return undefined;
        },
      },
    },
  },
});
