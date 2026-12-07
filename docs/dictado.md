# Dictado en papel: escuchar, escribir, revisar

En Inicio → **Dictado con lápiz** se elige una tanda de 4, 6 u 8 ejemplos (8 por defecto). **Elegir dictado** vuelve al selector desde cualquier turno sin perder el punto exacto. Los filtros de Familia pueden reducir la duración de una tanda nueva o pausar una ya empezada, pero no cambian su contenido por debajo.

- **Nivel 0:** palabras agrupadas por correspondencia entre sonidos y letras (p. ej., c/qu, g/gu/gü, r/rr) y por grafías que conviene comparar (b/v, h, ll/y). No se dictan sílabas sueltas en las que el audio solo no distingue dos grafías que suenan igual en algunas variedades. La pista posterior da el modelo.
- **Nivel 1:** frases de 3 a 5 palabras con mayúscula, separación y punto.
- **Nivel 2:** frases de 6 a 10 palabras con pausas, preguntas y exclamaciones.

Los niveles no bloquean nada. El adulto puede marcar «Ya lo domina» en el nivel 0; la marca es reversible y no simula un dictado hecho. En cada turno:
1. Escucha el móvil las veces que haga falta. Si no hay voz en español, un adulto puede abrir su desplegable y leer sin mostrar el texto.
2. Escribe en papel, sin teclado, cronómetro ni nota. Al tocar **Ya lo he escrito** aparece el modelo con la letra y las marcas de frase del perfil.
3. Deja que el niño compare primero. Si hace falta, abre **Una pista para revisar** y buscad juntos un solo detalle. Por ejemplo: «¿Hay un punto al final?». Puede reescribir esa parte debajo, conservar su primer intento y seguir. No hace falta marcar errores ni justificar que ya está bien.

## Evidencia y límites

- [Gaintza y Goikoetxea (2016), *Spelling instruction in Spanish*](https://onlinelibrary.wiley.com/doi/10.1111/1467-9817.12055). En sus experimentos de primaria, comparar la propia escritura con el modelo y autocorregir dio mejores resultados para las palabras trabajadas que solo hacer dictado. Apoya mostrar el modelo después, no convertir el ejercicio en una prueba. No prueba esta interfaz ni su efecto en 1.º.
- [IES/WWC, guía K–3, recomendaciones 2 y 3](https://ies.ed.gov/ncee/wwc/PracticeGuide/21): practicar la relación entre sonidos y letras y escribir palabras de forma explícita. Está elaborada para el inglés; se usa como criterio general, no para trasladar sus reglas ortográficas al castellano.
- Las tandas son deliberadamente cortas y con un objetivo visible en el repaso. Comparar una **s** con el modelo no diagnostica dificultades ni sustituye practicar el trazo. Los niveles son internos, no una calificación escolar.

- [RAE, apéndice de ortografía](https://www.rae.es/diccionario-estudiante/docs/ortografia.pdf): referencia para elegir las correspondencias y los grupos; las tandas y niveles son un criterio del producto, no un listado exhaustivo de sílabas ni una escala oficial.

## Añadir contenido

Las tandas viven en `src/dictation-content.js`: `id`, título, icono, nivel e ítems con `id`, texto y pista. Cada pista apunta a un detalle; no debe aparecer antes de escribir. Pon palabras conocidas antes de frases. Conserva los IDs al corregir detalles, no reordenes los primeros cuatro ítems de las tandas originales (guardados v1) y crea otras tandas si cambia el objetivo. La síntesis del navegador solo recibe texto fijo del catálogo, nunca lo escrito por el niño. No se guarda la escritura ni se piden fotos. El perfil conserva por tanda el orden de los ítems, el ejercicio, la fase y el ID de partida. Las tandas antiguas de cuatro siguen en el mismo paso y terminan después del cuarto ejemplo. En Familia solo se cuenta una tanda al terminar su repaso, no cuántas palabras se acertaron ni su supuesto nivel.
