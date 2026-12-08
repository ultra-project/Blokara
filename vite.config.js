import { defineConfig } from 'vite';

export default defineConfig({
  // Chemins relatifs : le jeu fonctionne aussi bien à la racine d'un site qu'en sous-dossier
  // (GitHub Pages le sert sur https://<compte>.github.io/Blokara/).
  base: './',
  server: { port: 5173, open: false },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 600, // Three.js seul pèse ~500 ko minifié (125 ko compressé)
    rollupOptions: {
      output: {
        // Three.js (la moitié du poids) dans son propre fichier : il change rarement, donc le
        // navigateur le garde en cache d'une mise à jour du jeu à l'autre, et les deux fichiers
        // se téléchargent en parallèle.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('/src/data/') || id.includes('/src/lang/')) return 'donnees';
          if (id.includes('/src/entity/models')) return 'modeles';
        },
      },
    },
  },
});
