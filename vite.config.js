// Interface (iframe) : modules ES, sortie dans docs/ (GitHub Pages : main, dossier /docs).
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',                 // chemins relatifs : le plugin est servi depuis un sous-dossier (/sansfamille/)
  publicDir: 'public',        // manifest.json, icon.png, fonts/ copiés tels quels dans docs/
  build: {
    outDir: 'docs',
    emptyOutDir: true,        // première passe : repart d'un dossier vide
    target: 'es2020',
  },
});
