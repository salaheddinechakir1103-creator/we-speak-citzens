import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    open: false,
    /* Le port ne bouge pas. Sans cela, un serveur déjà lancé sur 5180 fait
       glisser celui-ci sur 5181 sans rien dire — et les appels à l'API
       repartent d'une origine que personne n'a déclarée. Mieux vaut un refus
       net : « le port 5180 est occupé ». */
    strictPort: true
  },
  build: { outDir: "dist" }
});
