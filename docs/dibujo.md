# Aprendo a dibujar

Primer piloto: unicornio y sirena. Cada paso añade una forma al modelo acumulativo. Tres modos: **Sin guía**, **Paso a paso** (trazo actual y punto verde) y **Dibujo suave + guía** (modelo completo en gris muy claro por debajo). La preferencia se conserva en cada dibujo. Las pequeñas líneas de boceto muestran una forma inicial y ejes de referencia para colocar los ojos; desaparecen al avanzar, no forman parte del dibujo del niño. No se califica la precisión ni se mide el tiempo; se avanza voluntariamente después de dibujar. La voz española compartida lee la consigna, y tocar una palabra la pronuncia. El audio depende de las voces disponibles del dispositivo.

**Colorear** es una segunda fase sobre la propia tinta, con una paleta elegida para cada ilustración. El pincel Color añade trazos opacos; Sombra suave tiene más anchura y transparencia, de modo que el color se intensifica al superponer trazos. Los colores van por debajo de las líneas originales, no se borran al regresar al dibujo, y se deshacen independientemente. Las pistas breves sugieren colocar un color algo más oscuro a un lado para dar sensación de volumen. No hay relleno automático de zonas ni evaluación.

El papel SVG transforma coordenadas de pantalla a su espacio de dibujo y usa Pointer Events, captura del puntero, y muestras coalescidas cuando están disponibles. El primer contacto que empieza el trazo lo mantiene hasta su fin. Los otros contactos no pueden interrumpirlo, borrarlo ni pulsar controles mientras dibuja; se inhiben los gestos táctiles durante el trazo y se escuchan los movimientos y la finalización a nivel de documento aunque se pierda la captura SVG. El modo «Solo lápiz» acepta lápiz/ratón y evita tocar con la mano; al detectar lápiz, también ignora toques posteriores en el papel hasta desmarcarlo. El navegador o SO todavía puede cancelar un contacto físicamente; en ese caso se guarda el trazo parcial.

En el taller, el papel ocupa el ancho y la altura disponibles, con la consigna arriba y una barra inferior siempre a mano. No hay un modelo duplicado al lado: se puede activar el contorno final suave sobre el propio papel. El espacio de coordenadas se adapta conservando las proporciones, e incluye los trazos guardados al girar la pantalla. Se guardan trazos, pintura, modo y posición por perfil y por dibujo en el almacenamiento local con límites de tamaño; los registros de la primera versión se conservan. No se envían a ningún servidor ni se mezclan con estadísticas de lectura. La pantalla y controles de navegación son los compartidos del catálogo.

## Pinceles naturales (p5.brush)

Usamos la distribución independiente de **p5.brush 3.3.2**, MIT, fijada y vendorizada para que el taller también funcione sin conexión. No requiere instalar p5.js ni cargar nada desde una CDN. La entrada de Pencil guarda la presión normalizada por punto; un dedo o ratón usa presión neutra. Lápiz 2B para el dibujo, cera (crayon) para el color y pastel para las sombras. El renderizador reaprovecha un solo lienzo WebGL2, pinta los trazos terminados en dos capas y redibuja solo el trazo activo hasta unas 30 fps. El respaldo SVG se mantiene en todo momento: si no se dispone de WebGL2 o el motor no produce tinta, se usa el trazo clásico en vez de perder la actividad. Los puntos anteriores sin presión siguen siendo válidos.

Fuente: https://github.com/acamposuribe/p5.brush ; paquete npm p5.brush@3.3.2, SHA-256 del módulo publicado 1074ef42f6a9108b9a797521be7b59c6596041ee5e34433e0ff2fcc1e9a4d35b. Licencia junto al módulo en vendor/.

## Marco de tableta y nuevas versiones

El lienzo llega a los bordes de la ventana web en tabletas, con fondo uniforme y los controles respetando las zonas reservadas por iPadOS. El navegador no puede eliminar la barra de estado o las esquinas físicas del dispositivo. La app comprueba el identificador de contenido en `release.json` (archivo estático, sin backend y excluido de la caché del service worker) al abrir, volver al primer plano, reconectar y mientras está visible. También prepara una nueva caché mediante el service worker. Si detecta una versión diferente, ofrece «Actualizar ahora» y «Luego»; nunca recarga automáticamente una partida. El aviso en un juego no cambia el tamaño del papel y la recarga guarda el perfil y las sesiones recuperables.

## Dibujo libre: «Mi mundo de dibujos»

La ruta `#dibujar/libre` abre un papel virtual por perfil. La cámara (posición y zoom)
muestra una ventana de coordenadas del mundo; se permiten ±1.000.000 unidades por eje,
sin crear una imagen de esas dimensiones. Un índice espacial de celdas de 512 unidades
recupera únicamente los trazos visibles (los trazos excepcionalmente largos se comprueban
aparte). El SVG se usa como superficie de entrada y respaldo; P5 usa los mismos lienzos
acotados al viewport y se actualiza al soltar la cámara. No se asigna un bitmap por celda.
Los puntos retenidos por trazo están acotados y conservan sus extremos.

El niño puede dibujar, colorear, mover papel, ampliar/reducir y volver al centro.
Arrastrar una guía (o tocar su botón) permite posicionarla y ajustar su escala antes
de empezar. Las guías son grupos SVG independientes: nunca se estampan ni se incorporan
a la tinta. Al completar los pasos desaparecen y quedan solo los trazos del niño.
Guías iniciales: montaña, pájaro, árbol, sol y los dos tutoriales existentes.
El primer puntero tiene prioridad; se puede optar por solo lápiz. El trabajo se
guarda en IndexedDB local por perfil, separado de los datos de las lecturas. Cada trazo
se escribe como registro independiente y la cámara como metadatos, sin reescribir todo el mundo. No requiere
backend y en esta primera versión no forma parte del export de perfil de localStorage
ni se sincroniza entre dispositivos.

### Corrección de Chrome móvil
Tras la prueba física en Android, el modo por defecto es **Fluido** (SVG, sin GPU);
el selector Trazo activa **Natural (P5)** opcionalmente y comparte la preferencia
entre los talleres. El lienzo WebGL queda desconectado del DOM, nunca puede cubrir
la guía ni los controles. Únicamente se muestran las dos texturas 2D recortadas
dentro del papel; el SVG transparente de guía/trazo activo queda encima. Durante el
movimiento se pinta inmediatamente en SVG; la textura WebGL se copia a una capa
2D de previsualización, limitada a unos 30 fps. Si se detectan dos frames lentos,
se conserva SVG en directo y se aplica la textura al terminar el gesto. Se comprueba transparencia real del resultado y del
lienzo vacío; ante fallo continúa SVG sin perder datos.

La cámara conserva además un pequeño checkpoint síncrono (posición y zoom, no
píxeles ni trazos), para que un refresco inmediato no pierda la posición elegida
mientras termina IndexedDB. Las escrituras de trazos se encolan directamente
en IndexedDB en orden, sin una segunda cola JavaScript.

Para evitar perder una guía o un trazo si se recarga inmediatamente, el checkpoint
síncrono incluye los metadatos de la escena (cámara, guía y modo lápiz) y solo
las operaciones aún no confirmadas por IndexedDB. Se reejecutan en orden si se
interrumpe una transacción; cada operación usa una clave estable y es idempotente.
Se descarta cada operación al confirmarse, no se duplica el papel completo.
