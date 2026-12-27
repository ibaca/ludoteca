# Componentes de Ludoteca

HTML nativo, `src/ui.js` y `ui.css`. Sin dependencias ni un framework de componentes. El CSS de cada vista coloca sus piezas; la biblioteca decide bordes, colores de interacción, tamaños, tipografía de controles y foco. Los mundos cambian la paleta mediante variables compartidas.

## Elegir una pieza

| Pieza | Uso |
| --- | --- |
| `buttonClass('primary')` | La acción principal: jugar, comprobar, terminar. |
| `buttonClass('secondary')` | Acciones de apoyo, como deshacer. |
| `buttonClass('tonal')` | Alternativas que necesitan verse, como escuchar o elegir una respuesta. |
| `buttonClass('quiet')` | Ayudas secundarias y navegación. |
| `word`, `tile`, `card`, `brand` | Palabra en línea (audio), ficha, tarjeta interactiva y marca. |
| `compact`, `large`, `icon`, `block`, `reading`, `start`, `raised`, `nowrap`, `square`, `photo` | Modifican tamaño, distribución o tipografía sin crear otro botón. |
| `.ui-actions--pair` | Dos acciones de igual ancho y altura; respeta el orden del HTML. |
| `questionGateMarkup`, `bindQuestionGate` | Grupo de preguntas de lectura, opciones ordenadas, pista opcional, foco y desplazamiento. |
| `phaseTrack`, `stepsMarkup`, `answerDialog` | Etapas, progreso con resultado y aviso modal accesible. |

La clase de página `reader-page` controla el layout, no la tipografía infantil. Usa `.story`, `.reader-question`, `.reader-hint` y el modificador `reading` solo para el material de práctica (incluidas las opciones de respuesta). No uses `reading` en acciones como «Ver pregunta», «Siguiente» o «Reintentar», ni apliques la letra del perfil a contenedores enteros o a textos auxiliares como `.muted`. Los controles de audio en línea heredan la letra y las mayúsculas del pasaje. La preferencia de caja se resuelve en applyReadingStyle y las variables CSS; no modifica el texto fuente. Los modelos de dictado y trazos mantienen su caja propia.

Ejemplo: en una plantilla de JS, usa `'<button class="' + buttonClass('primary','large') + '" type="button">Comprobar</button>'`. Mantén los atributos nativos como `disabled`, `aria-pressed` y `type`. El constructor valida la variante. Una vista no escribe reglas de color, borde o altura para su botón.

Si falta una pieza, revisa primero las variantes. Si no alcanza, crea o extiende la pieza en la biblioteca, cubre foco, toque, desactivación y pantalla estrecha; luego úsala en la vista. Guarda las ilustraciones únicas, el dibujo de trazos o una composición especial en su vista, no una copia del sistema de botones. Las pruebas detectan botones de plantillas que no pasan por la biblioteca y sobrescrituras directas de su apariencia en `style.css`.

Los títulos con `tabindex="-1"` y `.ui-focus-target` se pueden enfocar por código al navegar para anunciar el cambio sin mostrar un marco de botón. Esto no quita el foco visible de botones ni campos al pasar con Tab.

El bloque de preguntas recibe texto sin HTML; `after` queda reservado a controles estáticos de la vista. Los juegos usan `gate.answers` en el mismo orden para resolver opciones y devolver el foco al reintentar. El componente no puntúa, no guarda el intento ni decide si el juego avanza solo: cada modo conserva esas reglas.

## Navegación dentro de un juego

**Inicio** en la cabecera siempre vuelve a la Ludoteca. Para una pantalla interna con selector propio, declara sus subvistas en el descriptor de catálogo (`views`), los identificadores válidos (`keys`, si hacen falta) y el destino `back: {view, label}` en la subvista. La cabecera compartida dibuja esa vuelta por debajo de la principal; no inventes un botón por cada motor. Usa `openView` para cambiar de vista: la URL, el historial y «Volver a la partida» se resuelven desde la misma tabla. No escribas acciones de juego en el hash ni empieces una partida como efecto de pulsar Atrás o recargar. Guarda los checkpoints por separado antes de navegar.

Si una pantalla mantiene un reloj o registra listeners fuera de su DOM, pasa `{onLeave}` al cuarto argumento de `shell`. La cabecera compartida limpia la vista anterior antes de cada nuevo render. Haz la limpieza idempotente y separa una pausa de usuario de una navegación: no pierdas tiempo medido ni sigas contando fuera del juego.

## Portada

`home-view.js` dibuja la portada a partir de descriptores de tarjetas: título, acción, nivel o variantes y reinicio opcional. Reutiliza `homeGameCard` antes de copiar una ficha. La vista no lee el perfil ni calcula la reanudación; el controlador solo le pasa los datos y conserva navegación y guardado.

En **Cuentos**, la estantería añade el sello «Revisado en familia» solo a los títulos registrados en `story-collections.js`. Es una nota editorial sobre el cuento, no una valoración ni un resultado de lectura. Solo aparece sobre la portada; el enlace conserva su acción y anuncia el sello como descripción accesible.

## Continuar o empezar de nuevo

En **Inicio**, el juego ofrece **Continuar** si hay una partida que se pueda retomar. En lectura, abrir la primera página sin responder, ver la pregunta ni avanzar no cuenta como partida en curso. Recargar conserva la página; volver a Inicio muestra la acción de empezar. El historial de lecturas y los finales ya alcanzados no cambian. En los selectores de nivel o tanda, continuar y empezar son botones distintos; no uses «Ver resultado» en lugar de la acción principal. Mantén una columna de tarjetas en selectores estrechos y usa las acciones de `sessionActions` para el mismo tamaño y orden de botones.

La navegación compartida muestra **Empezar de nuevo** dentro de la partida. El diálogo confirma antes de descartar el punto actual y pausa los relojes de la vista hasta que se cierre. Registra el alcance en `session-restart.js`: reinicia solo la partida, el nivel, la tanda o la ruta seleccionada. No modifiques estadísticas, récords, estrellas, perfil, filtros, ni partidas paralelas. El botón Atrás del navegador no reinicia nada. Conserva la mejor marca y el último resultado del reto de lectura por separado de la ronda actual.

## Mapa de historias

`story-map-view.js` dibuja el mapa a partir del catálogo y el progreso que recibe. Reutiliza una fila para rutas, capítulos y lecturas cortas. El controlador conserva los destinos, el foco al volver y los datos guardados; la vista no inicia partidas ni escribe en el perfil. El trasfondo del mapa y el del selector del cuento comparten `storyBackgroundMarkup`. Si el mundo de la serie aporta una lámina, se muestra sin desplegar otra sección y se puede abrir a tamaño completo; su archivo se guarda en `art/` para que entre en el paquete sin conexión. En las plantillas, usa `escapeHtml` de `ui.js` para interpolar texto o atributos entre comillas, no una copia local.

## Lector compacto de cuentos ilustrados

Alba, Rulo y Mara usan el mismo lector: una fila con título y nivel, una barra pulsable de páginas y la lectura sin subtítulo de escena ni recordatorio visual de voz. Las palabras siguen siendo controles de audio. El selector usa un diálogo nativo y la vista familiar muestra texto, arte y respuestas sin modificar la partida. Ni la revisión ni el selector cuentan en el tiempo de juego o de lectura. Saltar páginas no las marca como leídas: el final completo requiere responder en todas.

Al extender la limpieza, conserva los títulos que sean instrucciones, decisiones o cambios de turno. No conviertas una aventura ramificada en un índice lineal ni quites los controles de pausa durante un reto con reloj. Comprueba en móvil los estados de inicio, progreso, error y final antes de cambiar otro tipo de juego.

## Reducir ruido sin perder instrucciones

Las lecturas usan `readingRunHeader` para el título y el nivel en una sola fila. La barra numerada de cuentos ilustrados abre el índice sin un icono añadido: sigue siendo un botón nativo, con nombre accesible y foco visible. Los juegos ramificados conservan la barra de resultados y sus decisiones, sin saltar entre ramas. El contador detallado solo aparece si orienta una acción, como alternar dos voces o pausar una ronda cronometrada.

En un ejercicio, no repitas una consigna en el título, la barra y un párrafo. Mantén lo que permite actuar: turno, papel, voz, modelo, respuesta, pausa y errores. Quitar el recordatorio visual de voz nunca quita el audio de las palabras ni sus etiquetas y avisos.

Los cuentos que declaran `artStyles` ofrecen «Estilo de dibujo» en el mismo selector de páginas. El estilo se recuerda por cuento y perfil, no forma parte del punto de lectura. Cambiarlo no reinicia texto, preguntas, progreso ni métricas. La vista familiar usa la misma elección. Los álbumes se empaquetan junto con el cuento para que ambas variantes se puedan leer sin conexión.

## Revisión familiar compartida

`reviewDialog` concentra el diálogo nativo de revisión/índice: cabecera y cierre, estado aria del control, foco inicial, retorno del foco, desplazamiento al cambiar de vista y limpieza al salir. Cuentos ilustrados y acertijos conservan la barra pulsable de progreso y sus propias reglas de salto; las curiosidades no inventan una barra de páginas: usan un botón discreto de biblioteca en la cabecera compartida (`readingRunHeader` con `review`) y también un acceso explícito en Familia. `illustratedReviewMarkup` reutiliza la ficha con arte, texto y respuesta correcta para cuentos y curiosidades; cada modo elige sus títulos y enlaces.

Abrir una revisión no cambia el progreso ni crea lecturas. El lector ilustrado pausa el reloj visible y el reloj de juego al abrir cualquiera de sus diálogos de revisión y los reanuda al cerrarlos, solo cuando el arte de la lectura está disponible. Si una pantalla no necesita un índice, no debe dibujar progreso falso para acceder al mismo componente.


### Revisión familiar extensa

Para catálogos con muchas fichas, reutilizar la página auxiliar de `review-dialog.js` y la variante compacta de `illustratedReviewMarkup`: un resumen desplegable por elemento, contenido ilustrado bajo demanda visual y navegación Atrás que conserva el origen. Los índices cortos de cuentos y acertijos mantienen su diálogo. No sumar tiempo de revisión al de práctica ni modificar el progreso.

Las curiosidades usan la variante compartida `photo` para tarjetas compactas de elección con miniatura completa y luminosa, título con contraste independiente y marca de completado accesible. El mismo selector de recomendaciones aparece antes y después de una lectura y respeta el nivel elegido; el catálogo infantil no expone las respuestas. El lector ilustrado admite una entrada explícita opcional: solo en curiosidades, muestra arte y título primero y crea el reloj cuando se revela el pasaje.
