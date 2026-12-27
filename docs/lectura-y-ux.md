# Lectura y experiencia infantil

## Presentación

- Usa la letra, tamaño y separación del perfil solo en el contenido que el niño practica: pasajes, palabras, preguntas, opciones de respuesta, pistas y modelos de letras. El cuento es lo más grande. La pista es parte del ejercicio: ponla junto al pasaje, algo más pequeña pero legible. Los títulos de pantalla, menús, estadísticas, textos explicativos para familias, estados y botones de navegación o confirmación conservan la tipografía propia de la interfaz; también la narración para el adulto.
- Deja ajustar fuente, mayúsculas, tamaño, separación de letras y límites de frase por separado, con vista previa. El modo TODO EN MAYÚSCULAS es visual (CSS, no modifica texto, tildes, audio, conteos ni respuestas); por defecto se respeta la ortografía original. Los modelos de escritura del dictado y los ejercicios de trazado mantienen las letras originales. Resalta la mayúscula y el punto sin cambiar el texto. Mantén la puntuación de cierre unida al último carácter incluso si el texto lleva botones de audio; separar frases en renglones es opcional.
- Andika ya está diseñada para iniciación: formas simples de a y g y diferenciación de caracteres ([SIL: diseño](https://software.sil.org/andika/design/)). Las mayúsculas pueden facilitar el reconocimiento inicial de letras, pero aprender ambas formas es importante. [Park y Piasta (2026)](https://doi.org/10.1007/s11881-025-00360-z) observaron asociación entre el conocimiento de ambas formas, sin demostrar ventaja causal al enseñar primero las mayúsculas; no es una receta de fluidez. [Babayigit (2019)](https://www.hrpub.org/journals/article_info.php?aid=7714) encontró lectura de textos más rápida en minúsculas, en una muestra escolar no española. Otras opciones: [Sassoon Primary](https://sassoonfont.co.uk/sassoon-primary/) se diseñó para lectores iniciales y escritura, pero es comercial; [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) distingue caracteres para baja visión, no demuestra una ventaja específica en iniciación. En cuatro estudios con escolares de 7–9 años, [Wilkins et al. (2009)](https://eric.ed.gov/?id=EJ860204) encontraron que Verdana era más rápida de leer y buscar que Sassoon Primary. No imponemos mayúsculas ni añadimos una fuente por su nombre comercial.
- OpenDyslexic es una preferencia, no un tratamiento ni una mejora demostrada para todos ([estudio de lectura con OpenDyslexic](https://pubmed.ncbi.nlm.nih.gov/26993270/)). Evita reducir el tamaño solo para meter más contenido en la pantalla ([estudio de tamaño y comprensión en Primaria](https://pubmed.ncbi.nlm.nih.gov/24069266/)).

- En partida, la cabecera es una sola franja integrada con Inicio, Familia y sonido; la portada comparte la misma franja, con Perfil en vez de Inicio. La lectura tiene aspecto de página, con regla lateral y sin sombra. Las respuestas y decisiones tienen relleno del tema y relieve; las ayudas son acciones secundarias.

- En portada, cada juego ocupa una tarjeta con un botón principal de ancho completo. «Nueva partida» queda debajo, con espacio y menos peso visual; no compite con «Continuar». En pantallas estrechas se muestra una tarjeta por fila.

## Interacción

- Primero se muestra la lectura. «Ver pregunta» revela la pregunta y las respuestas y mueve el foco al enunciado. Centra el bloque completo si cabe; si no cabe, alinea el enunciado bajo la cabecera. El botón no cuenta como intento. Las decisiones narrativas (camino, forma o ingrediente) siguen visibles cuando les toca.
- En cuentos ilustrados, el acierto abre un aviso centrado con un solo botón. Avanza tras cinco segundos en pantalla o al tocar «Siguiente escena». Si se cambia de vista se cancela la espera; al volver, se retoma el acierto sin repetir la lectura.
- En la práctica, el aviso centrado bloquea el fondo. Si no acierta: reintentar, ver pista o seguir sin sumar lectura. Incluso si acierta, «Reintentar» vuelve al mismo texto y oculta la pregunta sin puntuar ese toque. Solo «Siguiente» o «Terminar» confirma el acierto y su posible valoración. La pregunta abierta y un acierto pendiente se retoman al recargar; un acierto ya registrado por una versión anterior no se cuenta otra vez.
- El progreso es una barra segmentada, no una fila de botones. El tramo actual y los estados (acierto, reintento y salto) llevan símbolos y etiquetas accesibles, no solo color. «Inicio» vuelve a la portada del perfil. Las aventuras con guardado recuerdan el capítulo y las decisiones.
- Evita seleccionar texto y abrir el menú de copiar por pulsación larga durante el juego. El toque para oír una palabra, el desplazamiento y la edición en los formularios siguen disponibles.
- Tocar una palabra pide la síntesis del navegador, sin micrófono. Si no se oye, el texto sigue siendo usable; en la práctica se registra como ayuda para el nivel solo si empieza la voz. Si una voz falla antes de empezar, se prueban alternativas en español. Los nombres personalizados solo se intentan con voces marcadas como locales; nunca se envían a la voz automática del navegador. La ayuda solo cuenta cuando se inicia la voz, también si hizo falta un reintento.

- Los efectos son breves: un toque en los botones, un sonido alegre al acertar y otro suave para invitar a reintentar. No hay sonido al abrir la página ni al tocar una palabra para escucharla. El altavoz de la cabecera silencia los efectos en ese navegador sin quitar la voz de lectura. El sonido nunca sustituye al aviso visual.

- El acierto tiene una celebración visual breve con los colores y emojis del mundo. En el aviso «¡Bien hecho!» la onda cubre casi todo el cuadro y las partículas se dispersan hacia sus bordes, detrás del contenido. Solo se dispara al acertar en ese momento (o al comparar un trazo de tres estrellas), no al recuperar un aviso guardado. No bloquea los botones, no cambia el progreso ni el sonido y respeta «Reducir movimiento». Reutiliza `playCelebration` sobre el elemento que ancla el efecto.

## Niveles de lectura

- La etiqueta «Nivel N» describe el texto que se está leyendo, no el capítulo ni el nivel estimado del perfil. Se usa el mismo formato en la práctica, el mapa y las aventuras. La elección del nivel de los elfos está en su tarjeta de Inicio y el mapa muestra las dos versiones por separado.
- Las versiones del cuento de los elfos guardan capítulos, rutas y puntos de reanudación por separado. La versión original es de nivel 2 y conserva las partidas anteriores. La corta es de nivel 1; cambiar de versión no borra el avance de la otra ni recalcula el nivel del perfil.

## Progreso

- En Familia distingue lecturas superadas, partidas, palabras de los textos completados y tiempo. Tiempo visible no equivale a atención. El tiempo total puede incluir segundo plano; los menús no cuentan.
- Los mundos cambian el aspecto y dan prioridad a sus lecturas en la práctica corta. El nivel orienta la dificultad del juego, no diagnostica ni equivale al curso escolar.

### Mapa de historias

- La barra corresponde solo a la partida: cinco retos adaptativos o los capítulos de la aventura. La dificultad de un texto no es el número de capítulo ni un desbloqueo.
- Inicio y Familia dan acceso al mapa por perfil. Muestra lecturas por dificultad y mundo, capítulos alternativos y rutas reproducibles. La portada conserva los accesos rápidos para jugar sin tener que elegir detalles.
- «Cambiar lectura» ofrece un texto distinto para el mismo reto, sin gastar un paso ni marcar un error. No se ofrece si no hay otra lectura apta. Desde una lectura elegida se vuelve al mapa. Elegir un texto no recalcula el nivel ni cuenta como partida adaptativa; si se supera, suma a las lecturas.
- Un final alcanzado no significa que se hayan acertado todos sus capítulos. Los capítulos se marcan por acierto individual; las rutas se cuentan desde que el juego registra su recorrido completo. Si ya hay guardado de un cuento, probar una ruta concreta desde el mapa no lo sobrescribe.
- En el mapa, el estado va en una píldora con símbolo y texto, no solo color. En móvil se ajusta el título, no se parte la etiqueta del botón.

### El camino de las letras

- Práctica de **formar** una letra o un número, no un juego de encontrar el reflejo. Una forma por ronda: modelo con punto de partida y flecha, intento de memoria con ayuda opcional y comparación con una propuesta corta en papel.
- Usar las mismas formas y secuencias que el colegio cuando sea posible. Se puede seguir la fuente de Lectura o elegir Del dispositivo, Andika u OpenDyslexic solo para este modo. Las muestras usan la fuente elegida; las guías de trazo son modelos de imprenta manuales, con variantes de la «s» minúscula. El contorno de un archivo de fuente no codifica cómo dibujar la letra. El niño puede hacer todos los pasos en papel si el trazo táctil no le resulta cómodo.
- Hasta tres estrellas al comparar: intento, forma reconocible y orientación claramente parecida al modelo. Si hay duda, sugerir comparar, no declarar un error; no se evalúa el orden de los trazos. Se guarda el mejor número de estrellas por símbolo, por perfil, sin acumular por repetir. Al comparar, tres estrellas reciben el sonido de acierto y uno o dos, el de seguir practicando. El papel no se puntúa ni recibe un sonido de error. No hay cronómetro ni interpretación diagnóstica. No guardar ni transmitir el dibujo ni mezclar las estrellas con el nivel lector. Referencias: [formación de letras e inversiones](https://www.berkshirehealthcare.nhs.uk/advice/fine-motor-skills/reversing-letters-and-numbers-in-writing), [estudio sobre inversiones y lectura](https://pubmed.ncbi.nlm.nih.gov/25642131/).
- Al levantar el dedo se puede avisar que ya hay un intento para comparar. Es un recordatorio basado en la extensión y las zonas del trazo, no un acierto. Acepta trazos en varias partes: incluso un reflejo puede activar este aviso, que no es el resultado de la ronda. No se avanza solo: siempre se puede comparar manualmente o hacerlo en papel.

## Volver a una partida

- Una recarga o un cambio de versión en el mismo navegador conserva perfil y pantalla. Las rutas cortas en la URL (por ejemplo `#lectura` y `#familia`) habilitan Atrás y Adelante sin incluir apodos ni respuestas. El estado vive en el navegador, no en la URL.
- La práctica de cinco retos y la lectura elegida del mapa tienen puntos de guardado separados. Guardan texto (por ID), paso, orden de opciones, intentos, pista y aviso de respuesta. Volver a un aviso no registra un segundo intento o acierto. «Continuar lectura» retoma; «Nueva partida» reinicia solo la práctica. Si el catálogo o los filtros impiden retomar el texto, no se sustituye en silencio.
- Familia ofrece «Volver a la lectura» o «Volver a la partida», incluso después de ajustar la letra. Pizza y cuentos guardan capítulo y decisiones; una ruta elegida en el mapa tiene su propio punto, sin reemplazar el cuento libre.
- En trazos se recuerda letra o número y fase, no el dibujo. No hay sincronización entre navegadores. Las versiones anteriores no guardaban el punto exacto de una práctica corta: sus niveles y métricas se conservan, pero ese punto no se puede recuperar.

## Cuentos en Inicio

Inicio ofrece una entrada a **Cuentos**, con un único atajo a una historia en curso cuando lo hay. Los cuentos y aventuras viven en una galería de portadas; «Historias de mi mundo» sigue con los juegos porque es una práctica de textos cortos. La portada lleva a la partida infantil, «En voz alta» al lector familiar sin medir el tiempo, y el Mapa conserva el catálogo detallado y sus rutas. Las variantes de una misma obra comparten portada y ficha narrativa.

### Lector familiar panorámico

En horizontal, cuando hay espacio suficiente, el lector se abre en dos páginas: ilustración completa a la izquierda y texto con fondo liso a la derecha. Solo el texto se desplaza si no cabe; el pie de navegación no lo tapa. En vertical o en ventanas demasiado pequeñas se usa la pila de ilustración y texto. El cambio de orientación no altera la página, el dibujo elegido ni el modo a turnos.
