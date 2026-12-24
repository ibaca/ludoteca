# Un mundo de curiosidades

Lecturas informativas independientes, de nivel orientativo 2. Cada ficha tiene una imagen de estilo fotográfico generada (no una fotografía documental), un texto breve en dos párrafos, una pregunta de comprensión literal y tres opciones. El texto se revisa por naturalidad, coherencia, ortografía, veracidad y correspondencia con el arte. Las ilustraciones no deben desvelar por sí solas todas las respuestas. Evitar preguntas de acertijo y fomentar curiosidad, no rapidez.

El catálogo `src/curiosity-content.js` contiene una fuente institucional o primaria por ficha, el tema y el texto alternativo. Comprobar afirmaciones con esa fuente antes de ampliar; las diez primeras tratan pulpos, velcro, la Luna, Islandia, Pompeya, flamencos, cacao, arcoíris, el puente de la Torre y pingüinos emperador. La fuente también está disponible para familias al acabar.

El motor elige una ficha de las compatibles con los filtros de Familia en una bolsa por perfil: no repite fichas completadas hasta agotar las disponibles, y evita repetir la última al empezar otra vuelta (si hay más de una). El progreso de una pregunta se puede retomar y reiniciar sin borrar resultados; la ficha inicial no cuenta como iniciada. No hay temporizador visible ni una meta de velocidad. Las opciones, audio, corrección, foco y tiempo visible son los del lector ilustrado compartido. Se mide el tamaño del texto real, y la medición se registra en Mi evolución con el identificador de la ficha. Las imágenes se incluyen en el paquete sin conexión con rutas de contenido inmutables.

El [banco de candidatas contrastadas](curiosidades-candidatas.md) reúne posibles futuras fichas y los mitos que se deben descartar.

Familia → Ver todas las curiosidades abre la colección completa (independiente de los filtros de juego). Durante una lectura se puede abrir la misma revisión pulsando 📚 en la cabecera, sin consumir tiempo ni marcar ninguna ficha como leída. La misma vista muestra ilustración, texto, pregunta, respuesta y fuente.
