# Reto de lectura

**Inicio → Reto de lectura**. Elige entre tres niveles abiertos. Cada ronda toma diez frases distintas y baraja de nuevo los cuatro dibujos. No hay tiempo límite. Acertar muestra la siguiente frase a la vez que salta el brillo temático; no hay diálogo ni botón «Siguiente». La chispa de la mecha es decorativa, no avisa del tiempo que queda, y deja de moverse si se ha pedido reducir movimiento.

## Diseñar una frase y cuatro dibujos

- **Nivel 1:** atributo y objeto, como «El círculo es rojo». Las otras opciones conservan el color, la forma o ninguno de los dos. Círculo, cuadrado, triángulo y estrella comparten el mismo estilo vectorial y la misma paleta: no se puede descartar un dibujo por parecer un emoji distinto. Los ítems se agrupan por la forma correcta y cada ronda recorre las familias disponibles antes de repetirlas. Mezcla frases que nombran primero el color con otras que nombran primero la forma.
- **Nivel 2:** quien lleva qué, o posición espacial. Invierte uno o ambos elementos para que localizar una sola palabra no baste.
- **Nivel 3:** tres emojis y una frase afirmativa corta. Combina personaje y dos objetos («La rana lleva una pera y una llave») o una fila de tres personajes. Cada opción incorrecta cambia una sola pista distinta: leer solo dos nunca basta. No uses negaciones, frases señuelo ni vocabulario rebuscado para subir la dificultad.
- En `src/speed-content.js`, conserva IDs estables para que se puedan reanudar las rondas. Comprueba en una pasada distinta que los cuatro dibujos se distinguen sin texto y que solo uno encaja con la frase entera, también cuando el orden visual cambia. Cada dibujo tiene un nombre accesible. Evita meter cálculo en el reto cronometrado: comparar resultados mezclaría leer y operar con números.

## Qué mide y qué no

Se mide tiempo visible hasta acertar (incluye reconocer dibujos, decidir y tocar). Al pausar, salir o volver de una recarga, se guarda lo transcurrido y no se muestra la frase hasta continuar. Los fallos añaden 2, 4 y 6 segundos, respectivamente, a una **segunda media**. La gráfica muestra los diez tiempos sin penalización y una línea vertical con su media. Tres estrellas son 10 primeras respuestas correctas, dos son 8 o 9, una por terminar. Solo se conserva como mejor marca por nivel una ronda sin fallos; no hay tabla pública ni comparación entre niveles.

No son palabras por minuto ni una evaluación de fluidez, lectura oral o dislexia. La [guía de lectura inicial del IES/WWC](https://ies.ed.gov/ncee/wwc/PracticeGuide/21) trata fluidez, precisión y comprensión juntas; el [estudio de fluidez oral de NAEP](https://nces.ed.gov/nationsreportcard/subject/studies/orf/2021026_2018_orf_highlights.pdf) mide texto pronunciado, algo distinto de este juego. Estas referencias orientan la prioridad de acierto y significado; no validan los umbrales, el cronómetro ni sus resultados. El perfil guarda solo los identificadores, las respuestas necesarias para la ronda y sus tiempos.

Las partidas antiguas del nivel 3 conservan las frases ya puntuadas y sus tiempos. Al retomarlas se cambian solo los enunciados antiguos pendientes; se reinician los segundos y fallos del enunciado sustituido. Si no hay ejemplos suficientes con los filtros de Familia, la partida queda en pausa. La marca del nuevo formato se registra aparte y las rondas mixtas no la modifican.
