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
