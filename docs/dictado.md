# Dictado en papel: escuchar, escribir, revisar

En Inicio → **Dictado con lápiz** se elige una tanda. En cada turno:
1. Escucha el móvil las veces que haga falta. Si no hay voz en español, un adulto puede abrir su desplegable y leer sin mostrar el texto.
2. Escribe en papel, sin teclado, cronómetro ni nota. Al tocar **Ya lo he escrito** aparece el modelo con la letra y las marcas de frase del perfil.
3. Deja que el niño compare primero. Si hace falta, abre **Una pista para revisar** y buscad juntos un solo detalle. Por ejemplo: «¿Hay un punto al final?». Puede reescribir esa parte debajo, conservar su primer intento y seguir. No hace falta marcar errores ni justificar que ya está bien.

## Evidencia y límites

- [Gaintza y Goikoetxea (2016), *Spelling instruction in Spanish*](https://onlinelibrary.wiley.com/doi/10.1111/1467-9817.12055). En sus experimentos de primaria, comparar la propia escritura con el modelo y autocorregir dio mejores resultados para las palabras trabajadas que solo hacer dictado. Apoya mostrar el modelo después, no convertir el ejercicio en una prueba. No prueba esta interfaz ni su efecto en 1.º.
- [IES/WWC, guía K–3, recomendaciones 2 y 3](https://ies.ed.gov/ncee/wwc/PracticeGuide/21): practicar la relación entre sonidos y letras y escribir palabras de forma explícita. Está elaborada para el inglés; se usa como criterio general, no para trasladar sus reglas ortográficas al castellano.
- Las tandas son deliberadamente cortas y con un objetivo visible en el repaso. Comparar una **s** con el modelo no diagnostica dificultades ni sustituye practicar el trazo. Los niveles son internos, no una calificación escolar.

## Añadir contenido

Las tandas viven en `src/dictation-content.js`: `id`, título, icono, nivel e ítems con `id`, texto y pista. Cada pista apunta a un detalle; no debe aparecer antes de escribir. Pon palabras conocidas antes de frases. Conserva los IDs al corregir detalles y crea otras tandas si cambia el objetivo. La síntesis del navegador solo recibe texto fijo del catálogo, nunca lo escrito por el niño. No se guarda la escritura ni se piden fotos. El perfil guarda el identificador de tanda y ejercicio, la fase y un ID de partida. En Familia solo se cuenta una tanda al terminar su repaso, no cuántas palabras se acertaron ni su supuesto nivel.
