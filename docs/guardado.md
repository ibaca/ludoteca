# Guardado y recuperación local

## Contrato de guardado

- La versión 3 guarda la copia principal y la última copia legible anterior en `localStorage`, dentro del mismo origen y contexto del navegador. La copia anterior sirve para recuperación local: no es una copia externa ni se sincroniza.
- Antes de migrar, comprobar que el formato es compatible y que el contenido se puede leer. Dejar intactos los valores originales de las claves v1/v2. Conservar los identificadores de perfil y los campos desconocidos de formatos compatibles. Si el almacenamiento está bloqueado o el formato es desconocido, no guardar un perfil vacío ni sustituir datos que no se han podido leer.
- Al guardar desde otra pestaña, incorporar los cambios reales a la copia más reciente: dos pestañas pueden modificar perfiles o campos distintos sin pisarse. Si ambas cambian el mismo punto de reanudación, prevalece el último cambio real, no el último guardado de una copia antigua.

## Si faltan perfiles

Vuelve a abrir Ludoteca tal como la usabas: desde el mismo icono de la pantalla de inicio si era la aplicación instalada, o desde el mismo perfil de Chrome y la misma dirección de origen. Un navegador, perfil de Chrome o instalación distintos pueden tener datos separados. No borres los datos del sitio ni desinstales la aplicación mientras intentas recuperar el progreso. Si los datos se borraron o se sobrescribieron y no queda una copia legible, no se puede garantizar la recuperación.

## Comprobaciones antes de publicar

- Migrar copias sintéticas v1/v2 y comprobar que las claves antiguas no cambian, se mantienen los IDs y se conservan los campos adicionales. Probar una copia v3 dañada con una anterior legible, un formato futuro y el almacenamiento bloqueado.
- Abrir dos pestañas: actualizar perfiles distintos y comprobar que sobreviven ambas ediciones; después cambiar el mismo punto de reanudación y comprobar que un guardado antiguo no lo revierte.

## Prueba de transferencia entre dispositivos

El [laboratorio de red](../laboratorio-red/) es una página independiente. Solo intercambia un perfil de ejemplo en memoria (tema y contador). No abre, importa ni modifica perfiles reales. El QR contiene una oferta WebRTC temporal, no el perfil. El otro navegador devuelve una respuesta, que se pega en la primera pestaña. A partir de ahí el canal es directo y cifrado, sin STUN/TURN ni servidor de señalización. La cámara del sistema puede abrir el QR; el sitio no solicita cámara ni micrófono. Si la oferta no cabe, se puede copiar como texto.

El mDNS de los candidatos ICE puede enmascarar una dirección local, pero no ofrece a una PWA descubrimiento Zeroconf de otras instalaciones. Un ID persistente permitiría reconocer al otro dispositivo, no encontrarlo ni intercambiar nuevos candidatos tras cerrar. En redes de invitados o aisladas puede no haber conexión aunque se use el mismo SSID. Para conservar el emparejamiento y reconectar al abrir ambas apps sin repetir códigos, estudiar un intermediario efímero y autenticado solo para ofertas/respuestas, sin perfiles ni progreso, o un servicio LAN instalado aparte.

Antes de habilitar datos reales: comprobar Chrome Android y Safari iOS en dispositivos distintos, incluido el modo instalado, con las páginas en primer plano; comprobar cierre, Wi‑Fi de invitados y cambio de red. Definir un formato de intercambio versionado, validar el contenido antes de importarlo, exigir confirmación familiar, no exportar nombres personalizados y detectar conflictos entre dos ediciones antes de guardar. No resolverlos sobrescribiendo el perfil entero.

## Piloto de copia en Google Drive (sin servidor)

En **Familia → Copias en Google Drive (prueba)** se puede descargar una copia del dispositivo sin cuenta o, una vez configurado Google, guardar una copia privada y consultar las últimas 20. Cada copia remota es un archivo nuevo en el Drive de la cuenta autorizada; ni la revisión ni la descarga escriben en el guardado del dispositivo. Todavía no hay importación a la partida ni sincronización automática. El JSON tiene versión propia, mantiene los perfiles y el estado de juego, y omite el reparto de nombres personalizados de los cuentos. Los nombres de perfil sí se incluyen; se pueden usar apodos.

### Habilitar la prueba

1. Crea un proyecto en [Google Cloud Console](https://console.cloud.google.com/) y [habilita Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com).
2. En **Google Auth Platform**, configura nombre, contacto y audiencia. Para cuentas personales se puede usar **External / Testing** y añadir la cuenta del adulto en **Test users**. En **Data Access** solicita solo `https://www.googleapis.com/auth/drive.appdata`.
3. En **Clients**, crea un cliente OAuth **Web application**. En **Authorized JavaScript origins** añade `https://ignacio.bacamt.com` (sin `/ludoteca`). El flujo por ventana emergente no usa un URI de redirección de la aplicación.
4. En la pantalla del piloto pega **solo el ID de cliente** que termina en `.apps.googleusercontent.com`, no el secreto. Pulsa **Preparar Google**, luego **Conectar Google**. Usa el mismo ID público y la misma cuenta en todos los dispositivos que quieras probar.

Referencias: [modelo de token web de Google](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [carpeta de datos de Drive](https://developers.google.com/workspace/drive/api/guides/appdata) y [audiencia y usuarios de prueba](https://support.google.com/cloud/answer/15549945). El token de acceso solo vive en memoria; cerrar la pantalla o dejarlo caducar exige conectar otra vez. Sin backend, sin clave privada en el repositorio y sin envío de datos hasta pulsar **Guardar en mi Drive**.

### Cuentos a turnos

El cuento guarda solo el capítulo, el turno y quién lee (niño, narrador o final). Se puede retomar desde otra pantalla o después de recargar; si se vuelve en un turno del narrador, aparece su texto sin reproducir audio automáticamente. La grabación de la voz del niño no es necesaria ni se solicita. Solo se cuenta el texto que le toca leer al niño; el turno de narración no afecta al nivel adaptativo.
