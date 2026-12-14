# Decisiones

Registro de las decisiones con consecuencias del proyecto. Cada entrada conserva lo decidido,
quién lo eligió y la ayuda de la IA.

2026-12-14 · sin issue · Protocolo de skills del proyecto
El estudio eligió activar las skills por contexto (opción A): `metodo-dawfs` en toda consulta;
`secrets-scan` antes de cada commit y al tocar configuración; `web-security-review`,
`api-security-review` y `security-best-practices` automáticamente cuando el trozo toque auth,
formularios, datos, red, dependencias o configuración, y siempre que se pidan. Descartó revisar
las cuatro skills de seguridad en cada consulta por el ruido y el coste frente al método de
trozos pequeños.
Ayuda de la IA: comprobó que las 5 skills ya están instaladas en `.opencode/skills/` y contrastó
sus disparadores declarados.

2026-12-14 · sin issue · Ramas y commits
El estudio fijó `develop` como rama de integración: los cambios se commitean ahí antes de
fusionarlos en `main`, que solo recibe fusiones revisadas. La IA no commitea automáticamente;
solo cuando se le pide explícitamente, y nunca hace push, PR ni merge sin autorización. Antes de
commitear, las comprobaciones del proyecto (`npx eslint js` y `npm run build`) deben pasar sin
ningún error.
Ayuda de la IA: comprobó que solo existía `main` y dejó la convención en `AGENTS.md`.

2026-12-14 · sin issue · Secretos fuera del repositorio
El estudio decidió cubrir en `.gitignore` los ficheros habituales de secretos (`.env`, claves
privadas, credenciales de npm/PyPI, estado de Terraform, kubeconfig) y dejar escrito en
`AGENTS.md` que la IA no commitea claves, tokens ni credenciales: si aparecen, se detiene y
avisa. Los secretos reales, si algún día hacen falta, vivirán en un `.env` local no versionado.
Ayuda de la IA: comprobó que hoy no hay secretos en el repositorio ni ficheros de ese tipo.

2026-12-14 · sin issue · Enrutado de la SPA
El estudio eligió enrutado por hash (`#/libros/deseados`) porque la recarga y la URL directa
funcionan con cualquier servidor estático, sin configurar fallback; descartó History API por
depender de esa configuración. Las rutas protegidas serán `#/perfil` y `#/lector/:id`; `#/acceso`
y `#/registro` quedan públicas.
Ayuda de la IA: comparó ambos métodos en Live Server, `http.server` y GitHub Pages y revisó los
scripts actuales por pantalla.

2026-12-14 · sin issue · Listados antes que el menú único
El estudio prefirió migrar primero los listados a rutas de la SPA y dejar el menú generado para
cuando el mapa de rutas tenga todas las vistas, para no mantener una tabla transitoria de enlaces
mixtos (`#/ruta` y `*.html`) que luego habría que reescribir.
Ayuda de la IA: comprobó que el menú solo puede enlazar a rutas existentes y propuso ese orden.

2026-12-14 · sin issue · Precios y filtro de rebajas sin URL
El estudio aprobó que «¡En rebaja justo ahora!» funcione como filtro dentro de `#/tienda`, sin
ruta propia ni cambio de URL, igual que la búsqueda: el estado del filtro es efímero y se
reinicia al recargar o al volver a la vista. Los precios viven solo en los libros `Deseado`; el
descuento es un porcentaje entero y el precio final se calcula al pintar
(`precio * (1 - descuento / 100)`), nunca se guarda. En el catálogo completo no se muestran
precios: solo en deseados y con el filtro de rebajas activo.
Ayuda de la IA: comprobó que json-server 0.17 admite `_gte` y que el filtro se resuelve en la
consulta (`descuento_gte=1`) sin tocar el cliente; propuso la ruta propia y el estudio la
descartó por coherencia con el buscador. El filtro no fuerza `estado`: cualquier libro con
`descuento` aparecería, y si algún día se quiere vender lo poseído, el cambio es de modelo
(un campo aparte o una colección propia), no duplicar registros.

2026-12-14 · sin issue · Menú generado desde la tabla de rutas
El estudio unificó el menú de la SPA en una sola fuente de verdad: cada entrada de RUTAS lleva
una etiqueta opcional (menu: "Deseados") y el router construye la lista al arrancar. Así el menú
no puede desincronizarse de las vistas ni enlazar a ficheros .html. La ruta /404 no lleva
etiqueta y no aparece. Se mantiene el orden histórico de las pantallas (Inicio, Deseados, En
posesión, En préstamo, Prestados, Tienda) y Zona Lector sale del menú hasta que exista su ruta
#/lector/:id; mientras tanto se sigue entrando por las portadas de los libros.
Ayuda de la IA: comprobó que marcarEnlaceActivo ya marca cualquier enlace #/… del menú y que
Contacto y Perfil no se ven afectados porque no empiezan por #/.

2026-12-14 · sin issue · Zona Lector con páginas de ejemplo (#/lector/:id)
El estudio creó la zona de lectura de la SPA como ruta pública #/lector/:id (sin menu, sin buscador,
equiereSesion: false) hasta que exista #/acceso. La vista carga el libro y sus páginas en paralelo,
muestra portada, título, autor, contador «Página X de Y, botones anterior/siguiente (desactivados en
los extremos), flechas del teclado, tamaño de letra en tres pasos, tema claro/sepia y descarga real
de .txt vía Blob + URL.createObjectURL. El progreso, el tamaño y el tema se guardan en sessionStorage
por libro. Los datos viven en dos libros nuevos (id 12 y 13, En posesión) y en la colección paginas
con seis registros marcados ejemplo: true. Cuando lleguen páginas reales, basta no poner ese campo.
Ayuda de la IA: comprobó que compilarPatron ya soporta parámetros :id y que el router resuelve
#/lector/12 sin tocar el listado; el enlace de portada apunta a #/lector/:id en la SPA y a
index.html#/lector/:id en las páginas antiguas.

2026-12-14 · sin issue · Zona Lector pública hasta existir #/acceso
El estudio dejó #/lector/:id con equiereSesion: false por ahora. Activar equiereSesion: true antes de registrar la ruta #/acceso enviaría al usuario sin sesión a un destino inexistente (ruta fantasma o 404) en lugar del formulario de acceso. La decisión se activa en la misma fase en que se registre #/acceso y se conecte la comprobación real de sesión, manteniendo la regla de que cada fase intermedia deja la aplicación navegable sin saltos a rutas fantasma.
Ayuda de la IA: comprobó que outer.js mantiene equiereSesion: false en #/lector/:id y que no es necesario tocar código para esta decisión.

2026-12-14 · sin issue · Sesión, acceso y perfil (#/acceso, #/perfil, rutas protegidas)
El estudio añadió la fase de sesión simulada: #/acceso pública con formulario de usuario/correo (sin contraseña, texto de aviso de acceso simulado), #/perfil protegida con datos del usuario y botón "Cerrar sesión", y #/lector/:id pasó a equiereSesion: true. Al intentar una ruta protegida sin sesión, el router guarda el destino intentado en sessionStorage (destino-pendiente) y redirige a #/acceso?destino=…; al iniciar sesión se vuelve al destino guardado, o a #/perfil si no hay ninguno. Al cerrar sesión desde una ruta protegida, se redirige a acceso con el destino actual. El menú generado se re-renderiza al cambiar la sesión (sesion:cambio): sin sesión muestra "Acceso"; con sesión muestra "Perfil" y el botón "Cerrar sesión" se muestra. Perfil dejó de ser un panel (#panel-usuarios) para ser una ruta (#/perfil); Contacto se queda como panel. js/sesion.js ganó el método iniciar(usuario) sin cambiar su contrato existente. Se añadieron los parciales SCSS components/_access.scss y components/_profile.scss e importados en main.scss.
Ayuda de la IA: comprobó que sesion.js se carga antes de outer.js en index.html, que window.Sesion está disponible al arrancar el router, y que el listener de sesion:cambio re-renderiza el menú y la ruta actual de inmediato.

2026-12-14 · sin issue · Retirada de las seis páginas .html antiguas
El estudio retiró los seis documentos independientes (libros-deseados.html,
libros-en-posesión.html, libros-en-prestamo.html, libros-prestados.html,
	ienda-promociones.html, zona-lector.html) ahora que el mapa de rutas de la SPA
está completo (#/, #/libros/…, #/tienda, #/acceso, #/perfil, #/lector/:id)
y el menú se genera dinámicamente desde RUTAS. Así se elimina la duplicidad de
pantallas, los menús estáticos desincronizados y las rutas paralelas que nadie debe
editar ya. AGENTS.md y README.md se actualizaron para describir el único
index.html y sus rutas de hash en vez de los ficheros .html. No se dejaron
redirecciones <script> ni <meta> porque no hay evidencias de enlaces externos ni
marcadores que dependan de ellos; si aparecen, se añadirán como redirecciones
ligeras con location.hash.
Ayuda de la IA: comprobó que index.html es el único .html que queda y que ningún
JS ni CSS del proyecto referencia a los ficheros retirados.

2026-12-14 · sin issue · Contacto y Registro como paneles, no como rutas SPA
El estudio decidió mantener Contacto y Registro como paneles dentro de #panel-usuarios, no como rutas de la SPA:
- Contacto (#panel-contacto): accesible desde el menú mediante el enlace "Contacto". Abre el panel de contacto con su formulario y lista de mensajes. Se documenta que es un panel, no una ruta hash.
- Registro (#panel-usuarios): accesible desde el menú mediante el enlace "Perfil" cuando no hay sesión, que ahora navega a #/perfil por el router; el formulario de registro vive dentro del panel #panel-usuarios y sigue funcionando con su validación y guardado.
Razón: evitar duplicar lógica entre el menú generado y los paneles existentes, y dejar #/perfil como la única ruta de usuario autenticado. Se documenta en README.md que Contacto y Registro son paneles, no rutas independientes.
Ayuda de la IA: comprobó que enlacePerfil ya no tiene listener de clic en ui.js, así que su href="#/perfil" navega naturalmente por el router; enlaceContacto conserva href="#panel-contacto" y su panel sigue funcionando.

## Borrador: decisión del hito 4 (pendiente de revisión del usuario)

### Qué me pidió el usuario
Actualizar `README.md` y `DECISIONES.md` tras completar el hito 4:
- En `README.md`: marcar en el backlog las piezas terminadas y añadir una sección «Hito 4» que explique qué hace ahora la app como SPA y el mapa de rutas (ruta → vista, indicando cuáles requieren sesión).
- En `DECISIONES.md`: dejar una plantilla o borrador estructurado con qué me pidió, qué cambios manuales o ajustes haré yo y por qué, y qué características de la orientación a objetos de JavaScript aparecen en la clase o módulo principal (p. ej., encapsulación, estado interno, métodos, herencia/composición si aplica).

### Cambios manuales o ajustes que haré yo y por qué
- **README.md**: marcar como Terminada en el backlog las historias ya implementadas (listado y consulta de colección, filtrado y ordenación, lista de deseados) y añadir la sección Hito 4 con el mapa de rutas actualizado, incluyendo la columna de sesión. Motivo: el backlog y el mapa de rutas deben reflejar el estado real del repositorio tras retirar las seis páginas .html y completar la SPA.
- **DECISIONES.md**: añadir este borrador estructurado al final del fichero. Motivo: documentar la decisión del hito 4 de forma estructurada para revisión posterior del usuario antes de commitear.

### Características de la orientación a objetos de JavaScript en el módulo principal (`js/router.js` y `js/sesion.js`)
- **Encapsulación mediante closure (IIFE)**: ambos módulos usan una función autoinvocada (`(() => { ... })()`) que mantiene variables privadas (`app`, `vistaActual`, `usuarioActual`, `CLAVE_SESION`, etc.) inaccesibles desde fuera del módulo.
- **Estado interno privado**: `usuarioActual` en `sesion.js` y `vistaActual` / `primeraCarga` en `router.js` son estados internos que solo se modifican a través de los métodos expuestos.
- **Métodos expuestos mediante objeto congelado**: `window.Sesion = Object.freeze({ estaIniciada, usuarioActual, iniciar, cerrar })` y `window.Router = Object.freeze({ ir, actual })` definen una interfaz pública limitada e inmutable; el resto de la lógica queda oculta.
- **Composición sobre herencia**: no se usa `class` ni `extends`; la funcionalidad se compone mediante objetos, funciones y event listeners (`hashchange`, `sesion:cambio`) en lugar de jerarquías de clases.
- **Objetos de configuración inmutables**: `RUTAS` y `CONFIGURACION` se declaran con `Object.freeze`, evitando mutaciones accidentales en la tabla de rutas y en la configuración de listados.
