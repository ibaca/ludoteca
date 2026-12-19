# Diseño de ejercicios de lectura

La [base educativa y de medición](bases-educativas.md) reúne las referencias, distingue lo que practica cada actividad y propone cómo observar la mejora sin convertir el juego en una prueba.

## Dos pilotos, dos habilidades

**Construir antes de leer.** En el alfabeto móvil descrito por la [Association Montessori Internationale](https://montessori-ami.org/trainingvoices/desire-for-reading), se analizan los sonidos y luego se representan con letras antes de la lectura convencional. La [guía del What Works Clearinghouse sobre habilidades fundamentales](https://ies.ed.gov/ncee/wwc/PracticeGuide/21), recomendaciones 2 y 3, apoya relacionar los segmentos del habla con las letras y enseñar a decodificar y escribir palabras. En Ludoteca: partir de una palabra castellana familiar, ofrecer piezas para formarla, permitir probar y deshacer, y mostrar la palabra completa para leerla después. La palabra se intenta pronunciar al entrar pulsando el juego o pasar a otra, no al recargar; siempre hay un botón de repetir audio y una pista visual que no depende de la voz. Al llenar las casillas se corrige al momento: si hay un error se vacían; si encaja, se abre la frase. Antes de llenar todas las casillas se puede tocar una sílaba puesta para quitarla. Al encontrar la palabra en la frase, se celebra brevemente y se pasa automáticamente a la siguiente, sin repetir la frase. El dibujo se mantiene durante todo el ejercicio y cada sílaba queda en una línea. Las piezas deben corresponder al objetivo: ordenar sílabas no mide conciencia fonémica. No presentar el juego como equivalente al alfabeto móvil ni como sustituto de la enseñanza.

**Autocorregirse con una pista.** La [guía de la Junta de Andalucía, §4.3 «Supervisar la comprensión»](https://www.juntadeandalucia.es/educacion/descargas/recursos/lectura/html/concrecion-aula.html), propone detectar cuándo no se entiende y reparar, por ejemplo releyendo un fragmento. La [guía de comprensión del What Works Clearinghouse](https://ies.ed.gov/ncee/wwc/practiceguide/14), recomendación 1, apoya enseñar estrategias de comprensión. En Ludoteca: probar una respuesta, recibir una invitación a releer una frase concreta sin mostrar la solución y poder volver a responder. La pista es andamiaje; acertar después de pedirla no equivale a acertar sin ayuda.

Estas fuentes respaldan principios de enseñanza, no la eficacia de esta interfaz. Ninguna puntuación, ayuda usada o dificultad elegida es un diagnóstico ni una estimación clínica.

## Contrato de catálogo

- **Identidad estable.** Cada actividad tiene un ID independiente del título, la temática y los nombres personalizados. Los capítulos, las opciones y las piezas necesitan identidad estable aunque cambie su orden visual. Si cambia lo que se evalúa, crea una actividad nueva o migra el estado expresamente.
- **Registro de tipos.** `src/learning-catalog.js` registra `branch` (aventuras), `recipe`, `word-build` y `trace`; los textos breves de `content.js` y `worlds.js` siguen como corpus aparte. Separa `skill`, la habilidad practicada, de `level`, la dificultad, descrita en `src/reading-level.js`. Un mismo nivel puede incluir construcción de palabras y comprensión literal.
- **Evidencia explícita.** `evidence` marca el índice de una frase de apoyo elegida por el autor, contando desde cero en el orden del pasaje. Valida que el índice exista; no deduzcas la frase a partir de palabras compartidas con la respuesta. Si un ejercicio anterior no tiene `evidence`, conserva su pista textual hasta revisarlo.
- **Composición y reanudación.** El conjunto inicial de «Construye y lee» ordena IDs en `word-building-content.js`, sin duplicar las fichas. Para incorporar un ejemplo, añade el descriptor y su ID al conjunto; no cambies las piezas de un ID publicado sin migrar su punto de reanudación. Los conjuntos mixtos entre tipos quedan para la fase 3. Guarda el punto de reanudación en el perfil local, no en la URL ni en un servidor. Cambiar la presentación no cambia el progreso ni los IDs. Mantén las reglas de [privacidad](contenido-y-privacidad.md).

## Plan y criterios de aceptación

| Fase | Entrega | Cómo comprobarla |
| --- | --- | --- |
| 1. Pilotos | Catálogo declarativo, construcción de palabras de ejemplo y autocorrección en textos con evidencia explícita. Mantener el acceso a los modos existentes. | Construir, deshacer, recibir feedback automático y leer la palabra con ratón, tacto y teclado. Ante un error de comprensión, mostrar solo la pista prevista; el texto conserva su contenido y se puede reintentar o salir. Comprobar la reanudación local donde se ofrezca. |
| 2. Cobertura | Ampliar el corpus y migrar por bloques; revisar las pistas y la evidencia frase a frase. | Detectar IDs repetidos, tipos desconocidos, referencias rotas y evidencias fuera de rango. Verificar que cambiar de tema o nombre no rompa las soluciones ni el progreso. |
| 3. Combinación | Crear conjuntos que intercalen habilidades y se puedan retomar; incorporar variantes solo cuando aporten práctica distinta. | Añadir un conjunto sin tocar el motor; volver a abrirlo en el punto correcto. Diferenciar intento sin ayuda, ayuda y omisión sin sumar dos veces. Probar perfiles independientes y teclado/pantalla estrecha. |

Las fases 2 y 3 son trabajo posterior. Incorporar los pilotos no supone que el catálogo histórico ya esté migrado ni que sus pistas tengan índices de evidencia.

### Lectura a turnos

«El bosque que perdió su canción» es un cuento original de nivel 1: cuatro capítulos de cuatro frases infantiles (una por turno). **Siguiente · Escuchar** narra dos frases que hacen avanzar la escena; siempre hay transcripción, y se puede repetir, parar o continuar sin audio. No hay prueba que dependa de oír la narración. Las escenas cambian de color y los emojis se mueven brevemente fuera de la zona de lectura; respetan la preferencia del dispositivo de reducir el movimiento. Las frases de la parte infantil respetan los filtros del perfil y la práctica no modifica su nivel.


### Cuentos ilustrados

«Rulo y el tambor perdido» es una aventura original de nivel 2 con seis escenas lineales. Cada imagen apoya la narración y cada párrafo tiene dos o tres frases. Las preguntas aparecen después de leer y no dependen de ver la imagen (el texto las responde). Los dibujos son locales, tienen texto alternativo y están disponibles sin conexión tras la instalación de la versión. «Alba y el arcoíris perdido» mantiene el nivel 2 con ocho escenas de dos o tres frases aún más breves, preguntas literales y respuestas cortas. El catálogo ilustrado alimenta también los nombres de estos juegos en «Mi lectura». El punto de lectura, pregunta o acierto se conserva por perfil. Se registra una sola lectura por escena al abrir la pregunta, y el acierto y el final se registran aparte para el mapa.
