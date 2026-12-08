# Reto de lectura

**Inicio → Reto de lectura**. Elige entre palabras sueltas y cinco niveles abiertos. Cada ronda toma diez retos distintos y baraja de nuevo los cuatro dibujos. No hay tiempo límite. Acertar muestra el siguiente texto a la vez que salta el brillo temático; no hay diálogo ni botón «Siguiente». La chispa de la mecha es decorativa, no avisa del tiempo que queda, y deja de moverse si se ha pedido reducir movimiento.

## Diseñar una frase y cuatro dibujos

- **Nivel 1:** atributo y objeto, como «El círculo es rojo». Las otras opciones conservan el color, la forma o ninguno de los dos. Círculo, cuadrado, triángulo y estrella comparten el mismo estilo vectorial y la misma paleta: no se puede descartar un dibujo por parecer un emoji distinto. Los ítems se agrupan por la forma correcta y cada ronda recorre las familias disponibles antes de repetirlas. Mezcla frases que nombran primero el color con otras que nombran primero la forma.
- **Nivel 2:** quien lleva qué, o posición espacial. Invierte uno o ambos elementos para que localizar una sola palabra no baste.
- **Nivel 3:** tres emojis y una frase afirmativa corta. Combina personaje y dos objetos («La rana lleva una pera y una llave») o una fila de tres personajes. Cada opción incorrecta cambia una sola pista distinta: leer solo dos nunca basta. No uses negaciones, frases señuelo ni vocabulario rebuscado para subir la dificultad.
- **Palabras sueltas:** un sustantivo concreto y cuatro dibujos distintos, sin pistas escritas en las opciones.
- **Nivel 4:** dos frases breves. La primera presenta el personaje y un objeto; la segunda añade el otro.
- **Nivel 5:** tres frases breves. Cada frase añade una de las pistas; cualquiera de las tres que falte deja dos opciones posibles.
- En `src/speed-content.js`, conserva IDs estables para que se puedan reanudar las rondas. Comprueba en una pasada distinta que los cuatro dibujos se distinguen sin texto y que solo uno encaja con la frase entera, también cuando el orden visual cambia. Cada dibujo tiene un nombre accesible. Evita meter cálculo en el reto cronometrado: comparar resultados mezclaría leer y operar con números.

## Qué mide y qué no

Se mide tiempo visible hasta acertar (incluye reconocer dibujos, decidir y tocar). Al pausar, salir o volver de una recarga, se guarda lo transcurrido y no se muestra la frase hasta continuar. Los fallos añaden 2, 4 y 6 segundos, respectivamente, a una **segunda media**. La gráfica muestra los diez tiempos sin penalización y una línea vertical con su media. El total suma los diez tiempos reales, sin penalizaciones. Tres estrellas son 10 primeras respuestas correctas, dos son 8 o 9, una por terminar. Como mejor marca por nivel solo se acepta una ronda sin fallos; no hay tabla pública ni récord combinado entre niveles.

No son palabras por minuto ni una evaluación de fluidez, lectura oral o dislexia. La [guía de lectura inicial del IES/WWC](https://ies.ed.gov/ncee/wwc/PracticeGuide/21) trata fluidez, precisión y comprensión juntas; el [estudio de fluidez oral de NAEP](https://nces.ed.gov/nationsreportcard/subject/studies/orf/2021026_2018_orf_highlights.pdf) mide texto pronunciado, algo distinto de este juego. Estas referencias orientan la prioridad de acierto y significado; no validan los umbrales, el cronómetro ni sus resultados. El perfil guarda solo los identificadores, las respuestas necesarias para la ronda y sus tiempos.

Las partidas antiguas del nivel 3 conservan las frases ya puntuadas y sus tiempos. Al retomarlas se cambian solo los enunciados antiguos pendientes; se reinician los segundos y fallos del enunciado sustituido. Si no hay ejemplos suficientes con los filtros de Familia, la partida queda en pausa. La marca del nuevo formato se registra aparte y las rondas mixtas no la modifican.

## Historial y avance

**Ver mi evolución** y **Familia → Ritmo de lectura** ordenan las rondas por fecha y nivel. La gráfica superior usa una escala común: segundos visibles sin penalizaciones divididos entre todas las palabras presentadas en la ronda. Muestra un punto por ronda y une solo rondas comparables del mismo nivel; no une palabras sueltas con frases. Incluye la elección del dibujo y la dificultad cambia. Si un texto tiene muchas palabras cortas y frecuentes, los segundos por palabra pueden bajar sin un cambio en el ritmo lector. El historial muestra la longitud media (letras por palabra) cuando se conoce el texto, como contexto, no como una puntuación alternativa.

En lectura oral se suele usar **palabras correctas por minuto**, incluidas las palabras cortas; véase el [manual DIBELS](https://dibels.uoregon.edu/materials/dibels), que puntúa por separado la lectura de palabras sueltas y la de texto continuo. Se necesitan textos de dificultad parecida para seguir la evolución. La longitud y la frecuencia influyen en los tiempos de niños que leen en español ([estudio de lectura de palabras](https://pubmed.ncbi.nlm.nih.gov/25012871/)); cambiar a sílabas o letras no corrige por sí solo ni la dificultad ni el tiempo de respuesta.

Las nuevas rondas guardan el total exacto de palabras y letras junto con los diez tiempos, reintentos, formato y total. Las antiguas se grafican si son de palabras sueltas o aún conservan enunciados identificables para contar las palabras; en otro caso quedan solo en el historial. Borrar desde **Mi evolución** requiere confirmación y excluye esa ronda de la gráfica, historial, mejor marca y sugerencia de nivel. No afecta a otras partidas ni perfiles. Reiniciar no borra el historial.

El siguiente nivel se sugiere si las dos últimas rondas comparables tienen al menos 9 de 10 primeras respuestas correctas y una media inferior a 5 s en los niveles 1–3 o a 10 s en el nivel 4. Son metas orientativas, no una exigencia ni un umbral diagnóstico. Todos los niveles siguen abiertos y no hay cambio automático.

El panel familiar separa los tiempos de las historias y de **Construye y lee** del reto de velocidad. Cronometra el tramo visible hasta pulsar «Ver pregunta», pasar el turno del niño o identificar la palabra en la frase. No suma el narrador ni la construcción de sílabas, no reconstruye tiempos antiguos y no compara textos de distinta longitud como si fueran iguales. Se registra duración y número de palabras, no el texto ni audio del niño. Los tiempos pueden incluir distracciones y no prueban que se haya leído en voz alta. El historial sigue en el almacenamiento local del perfil, sin un servicio nuevo.
