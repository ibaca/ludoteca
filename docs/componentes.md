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
| `compact`, `large`, `icon`, `block`, `reading`, `start`, `raised`, `nowrap`, `square` | Modifican tamaño, distribución o tipografía sin crear otro botón. |
| `.ui-actions--pair` | Dos acciones de igual ancho y altura; respeta el orden del HTML. |
| `phaseTrack`, `stepsMarkup`, `answerDialog` | Etapas, progreso con resultado y aviso modal accesible. |

Ejemplo: en una plantilla de JS, usa `'<button class="' + buttonClass('primary','large') + '" type="button">Comprobar</button>'`. Mantén los atributos nativos como `disabled`, `aria-pressed` y `type`. El constructor valida la variante. Una vista no escribe reglas de color, borde o altura para su botón.

Si falta una pieza, revisa primero las variantes. Si no alcanza, crea o extiende la pieza en la biblioteca, cubre foco, toque, desactivación y pantalla estrecha; luego úsala en la vista. Guarda las ilustraciones únicas, el dibujo de trazos o una composición especial en su vista, no una copia del sistema de botones. Las pruebas detectan botones de plantillas que no pasan por la biblioteca y sobrescrituras directas de su apariencia en `style.css`.

Los títulos con `tabindex="-1"` y `.ui-focus-target` se pueden enfocar por código al navegar para anunciar el cambio sin mostrar un marco de botón. Esto no quita el foco visible de botones ni campos al pasar con Tab.
