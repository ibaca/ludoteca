# Ludoteca

Plataforma web de aprendizaje adaptativo infantil en castellano. Proyecto experimental, sin cuentas ni envío de datos de aprendizaje a servidores. Los perfiles y métricas se conservan localmente en el navegador.

## Desarrollo

Prioridad: lectura de primero de Primaria, adaptación multidimensional, feedback voluntario y validación pedagógica independiente.

No incluir datos personales, credenciales ni registros reales de menores en el repositorio.

## Modos de juego

- **La pizza de la fiesta:** receta ficticia con seis capítulos, dos decisiones y una ilustración que va cambiando. Cada capítulo abre el siguiente tras una pregunta de comprensión. La pizza suma a los contadores de uso sin alterar el nivel adaptativo de la práctica.
- **El bosque de las historias:** cinco lecturas breves seleccionadas por el motor adaptativo. El panel familiar configura los filtros de texto de ambos modos y muestra las métricas de la práctica corta.

Para validar cambios: `npm test`.

## Perfiles de lectura

Cada perfil tiene apodo, dibujo, ajustes, historial y un nivel recomendado para la práctica corta. El nivel orienta la dificultad del juego, no evalúa el curso escolar. El perfil anterior, si existe, aparece como «Mi perfil» y se puede renombrar en Familia. Todo se guarda en el navegador; no se sincroniza entre dispositivos.

## Instalar la aplicación web

- **Android (Chrome):** Menú ⋮ → Añadir a la pantalla de inicio → Instalar.
- **iPhone (Safari):** Compartir → Añadir a pantalla de inicio → Abrir como app web, si aparece → Añadir.

Con conexión, abre el juego una vez antes de usarlo sin conexión. La app instalada puede tener su propio almacenamiento, especialmente en iPhone: el progreso no se sincroniza. `npm run build` genera el sitio publicable en `dist/`.

## Métricas en Familia

Cada perfil muestra partidas terminadas, textos superados (incluidos capítulos), sus palabras, pistas y tiempo de juego, desde el inicio, hoy o en los últimos siete días. El tiempo visible mide pestaña visible, no atención. El total incluye segundo plano mientras la partida sigue abierta; los menús y el panel no cuentan. Del historial anterior se recuperan las lecturas cortas y sus tiempos registrados, pero no las pizzas antiguas. Los datos se guardan y exportan desde el dispositivo.

## Mundos

Cada perfil puede elegir el Bosque encantado, Unicornios y brilli brilli, el Valle de los dinosaurios o la Isla pirata. El mundo cambia la portada, los colores y las historias que aparecen primero en la práctica, sin modificar el nivel ni las métricas. La pizza sigue disponible desde cualquier mundo.

## Controles de los juegos

Al responder aparece un aviso modal. Una respuesta incorrecta permite reintentar, pedir una pista o saltar; saltar no suma una lectura completada. Una respuesta correcta muestra «Siguiente» y permite valorar la historia sin obligar a hacerlo. Las casillas muestran el resultado de cada reto y «← Inicio» o el nombre Ludoteca vuelven a la portada del perfil.

## Escuchar una palabra

En el texto de cada lectura, tanto en las historias como en la pizza, se puede tocar una palabra para oírla. Se usa la síntesis de voz del navegador, con una voz local en español si se encuentra. Si no está disponible, depende de las voces y servicios del dispositivo; no se usa el micrófono ni un servidor de Ludoteca. En la práctica, escuchar una palabra se considera ayuda para la estimación del nivel.

## Ajustes de lectura

En Familia → Editar perfil, el lector puede elegir la fuente del dispositivo, Andika o OpenDyslexic, con tres tamaños, espaciado opcional y tres formas de presentar las frases. Marcar los límites no cambia el texto ni las preguntas; también se mantiene la pronunciación al tocar palabras. Andika y OpenDyslexic se alojan con el juego bajo SIL OFL (licencias en `fonts/`) y se pueden cargar sin conexión tras la primera visita.

## El farol perdido

Cuento de cinco capítulos con dos rutas de búsqueda y dos finales. Las decisiones y los capítulos superados se guardan en el perfil; desde la portada se puede retomar el cuento. Usa los ajustes de lectura, la ayuda por palabra y las métricas de los demás modos.

## El escondite de los elfos

Aventura de Navidad en cinco capítulos. Se puede buscar primero en el salón o la cocina, con pistas distintas en cada recorrido. Usa los ajustes por perfil, recuerda el último capítulo y suma a las métricas de Familia.

### Jerarquía de lectura

La letra del perfil se aplica al pasaje, la pregunta, las opciones, las pistas y el aviso de respuesta. El pasaje tiene el mayor tamaño; la pregunta y las respuestas son legibles pero secundarias, y la pista se muestra junto al pasaje. La vista previa en Familia enseña los cuatro tamaños de texto en contexto.
