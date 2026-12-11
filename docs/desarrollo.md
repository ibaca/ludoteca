# Desarrollo y publicación

1. Lee [el índice](README.md) y solo las páginas que afecte el cambio. Registra aquí decisiones reutilizables, no pasos de conversación ni planes como si ya estuvieran publicados.
2. Haz commits pequeños con pruebas. Ejecuta `npm test` y `npm run build`. Revisa el contenido educativo en una pasada independiente del código. Comprueba en navegador el flujo modificado con perfiles ficticios, incluidos los ajustes previos y los estados de error, salto o reanudación que correspondan.
3. Verifica GitHub Actions y, por separado, la versión publicada en GitHub Pages; un pipeline verde no prueba lo que ve el usuario. Indica qué dispositivos o funciones no has podido probar.

El proyecto es una SPA instalable sin backend. El build copia los recursos locales, versiona los archivos de aplicación y prepara la caché sin conexión. No publiques exportaciones ni archivos de pruebas que contengan datos reales.

Tras un cambio de contenido, comprueba los IDs existentes y los perfiles guardados antes de añadir o migrar estado. Para una decisión duradera, actualiza este índice o la página correspondiente en el mismo cambio.

## Pruebas móviles antes del despliegue

Ejecuta `npm ci`, `npx playwright install --only-shell chromium`, `npm run build` y `npm run test:e2e`. La prueba abre el mismo artefacto que se publica, bajo `/ludoteca/`, en Chromium con la pantalla y el toque de un Pixel 7 emulado. Comprueba el foco y la visibilidad de las preguntas, que un acierto avance sin releer y que Inicio distinga entre una primera página intacta y progreso real. Usa perfiles ficticios. Playwright es solo una dependencia de desarrollo y no se incluye en el sitio.

GitHub Actions ejecuta estas pruebas antes de subir el artefacto a Pages. Si fallan, se conserva la publicación vigente y se adjuntan las trazas disponibles para investigar. No sustituye una prueba de voz o accesibilidad en un dispositivo real.
