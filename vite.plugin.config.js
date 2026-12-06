// Sandbox du plugin : src/plugin.js seul, en IIFE, sans import/export dans le résultat.
// Penpot l'exécute via un eval restreint : pas de module, pas de chunk, pas de fichier annexe.
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,           // déjà copié par la première passe
  build: {
    outDir: 'docs',
    emptyOutDir: false,       // deuxième passe : ne pas effacer l'interface
    target: 'es2020',
    minify: false,            // code lisible pour la relecture du Hub ; ~40 Ko
    lib: {
      entry: 'src/plugin.js',
      name: 'orphanRescuePlugin',
      formats: ['iife'],
      fileName: () => 'plugin.js',
    },
  },
});
