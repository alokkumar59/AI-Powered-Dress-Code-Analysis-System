

import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'


export default defineConfig({
   plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    host: true, // IMPORTANT for network access
    port: 3000,
    https: {
      key: fs.readFileSync(path.resolve(__dirname, 'certs/mirrova.key')),
      cert: fs.readFileSync(path.resolve(__dirname, 'certs/enginext.crt')),
    },
  },
})