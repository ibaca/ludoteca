# Ludoteca

Plataforma web de aprendizaje adaptativo infantil en castellano. Proyecto experimental, sin cuentas ni envío de datos de aprendizaje a servidores. Los perfiles y métricas se conservan localmente en el navegador.

## Desarrollo

Prioridad: lectura de primero de Primaria, adaptación multidimensional, feedback voluntario y validación pedagógica independiente.

No incluir datos personales, credenciales ni registros reales de menores en el repositorio.

## Modos de juego

- **La pizza de la fiesta:** receta ficticia con seis capítulos, dos decisiones y una ilustración que va cambiando. Cada capítulo abre el siguiente tras una pregunta de comprensión. La partida de la pizza no se registra ni cambia las métricas de práctica.
- **El bosque de las historias:** cinco lecturas breves seleccionadas por el motor adaptativo. El panel familiar configura los filtros de texto de ambos modos y muestra las métricas de la práctica corta.

Para validar cambios: `npm test`.

## Perfiles de lectura

Cada perfil tiene apodo, dibujo, ajustes, historial y un nivel recomendado para la práctica corta. El nivel orienta la dificultad del juego, no evalúa el curso escolar. El perfil anterior, si existe, aparece como «Mi perfil» y se puede renombrar en Familia. Todo se guarda en el navegador; no se sincroniza entre dispositivos.
