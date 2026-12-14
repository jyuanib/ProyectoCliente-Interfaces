# Puesta en marcha

1. Instala las dependencias con `npm install`.
2. Inicia la API falsa en una terminal con `npm run api` (json-server estarÃ¡ disponible en `http://localhost:3000`).
3. En otra terminal, inicia la web con Live Server y abre `index.html`.

# Acceso simulado

1. Abre el perfil y crea un usuario si todavÃ­a no existe.
2. Inicia sesiÃ³n con el nombre de usuario y el correo registrados; no se usa ni se guarda una contraseÃ±a.
3. La sesiÃ³n dura mientras siga abierta la pestaÃ±a. Con sesiÃ³n iniciada se pueden editar y borrar usuarios, y borrar mensajes.

Esta sesiÃ³n solo controla la interfaz. json-server no autentica ni autoriza peticiones directas, asÃ­ que no debe usarse como seguridad real.

# Listado de libros

El buscador consulta mientras escribes; puedes combinarlo con el filtro por estado y ordenar por tÃ­tulo o aÃ±o, en orden ascendente o descendente. Los criterios se envÃ­an juntos a json-server y, si no hay coincidencias, se muestra la lista vacÃ­a.

# Hito 3 â€” Datos asÃ­ncronos y acceso simulado

## Cargar datos de forma asÃ­ncrona

Tener los datos en una API o fichero separado permite actualizarlos sin modificar el JavaScript y consultar solo lo que hace falta; ademÃ¡s, la misma fuente puede alimentar distintas vistas. A cambio, la carga depende de la red y del servidor: puede tardar o fallar, y la interfaz debe informar de esos estados. En esta app tuve que esperar las respuestas antes de mostrar o actualizar listas y formularios, y aÃ±adir mensajes de carga y error. Los datos de libros, usuarios y mensajes llegan desde json-server; la ayuda se carga aparte desde `ayuda.txt`.

## Por quÃ© `fetch` con `async/await`

`fetch` ya estÃ¡ disponible en el navegador y devuelve una promesa. Con `async/await` puedo leer la operaciÃ³n en el orden en que ocurre y manejar los fallos en un `try/catch`; `XMLHttpRequest` requerirÃ­a mÃ¡s gestiÃ³n de eventos y estados, mientras que `.then()` tambiÃ©n es vÃ¡lido pero encadena callbacks. En mi app, por ejemplo, la bÃºsqueda espera la respuesta antes de renderizar la lista:

```js
try {
  const libros = await window.Almacen.obtenerTodos("libros", parametros);
  window.UI.renderizarLibros(libros, listaLibros);
} catch (error) {
  estadoLibros.textContent = `No se pudieron cargar los libros. ${error.message}`;
}
```

`obtenerTodos` centraliza el `fetch`, comprueba el estado HTTP y convierte el JSON en datos de JavaScript.

## QuÃ© protege el inicio de sesiÃ³n

El acceso de esta prÃ¡ctica es simulado: busca un usuario por nombre y correo, guarda su identificador y datos bÃ¡sicos en `sessionStorage` y usa ese estado para habilitar o bloquear controles de la interfaz. No verifica una contraseÃ±a, no cifra ni protege los datos y no impide que alguien llame directamente a json-server para leer o modificar registros. En una aplicaciÃ³n real la autenticaciÃ³n y autorizaciÃ³n tendrÃ­an que comprobarse en el servidor; harÃ­an falta contraseÃ±as almacenadas con hash seguro, sesiones o tokens gestionados de forma segura, HTTPS y permisos verificados en cada operaciÃ³n.

## Una peticiÃ³n real y la ayuda en texto

Al buscar Â«DuneÂ» sin filtro de estado, la app hace un `GET` a `http://localhost:3000/libros?q=Dune&_sort=titulo&_order=asc`. Los criterios van en la URL como parÃ¡metros; al ser un `GET`, no hay cuerpo. json-server devuelve un array JSON de libros, que `fetch` convierte con `respuesta.json()`, por ejemplo:

```json
[{ "id": 5, "titulo": "Dune", "autor": "Frank Herbert", "estado": "En prestamo" }]
```

En cambio, `fetch("ayuda.txt")` solicita un recurso de texto y la app lee el resultado con `respuesta.text()`: recibe texto plano, no un array JSON que haya que interpretar.

# Backlog

| Prioridad | Historia / Funcionalidad | DescripciÃ³n breve y criterio de prueba | Estado |
| ----- | ----- | ----- | ----- |
| **1 (Alta)** | **Modelo de datos y alta bÃ¡sica de libro** | Formulario para aÃ±adir un libro con tÃ­tulo, autor, formato (fÃ­sico/electrÃ³nico) y categorÃ­a, con validaciÃ³n de campos obligatorios. | Pendiente |
| **2 (Alta)** | **Listado y consulta de colecciÃ³n** | Vista inicial consulta la API y muestra el listado de libros devuelto para consultarlos rÃ¡pidamente. | âœ… Terminada |
| **3 (Alta)** | **EdiciÃ³n y eliminaciÃ³n de libros** | Posibilidad de modificar los datos de un libro existente o eliminarlo de la colecciÃ³n con confirmaciÃ³n. | Pendiente |
| **4 (Alta)** | **Filtrado y ordenaciÃ³n de la biblioteca** | Hay bÃºsqueda por texto, filtro por estado y ordenaciÃ³n por tÃ­tulo o aÃ±o; filtros especÃ­ficos por categorÃ­a, autor y formato aÃ±adir en siguientes hitos. | âœ… Terminada |
| **5 (Media)** | **Lista de deseados (Wishlist)** | Vista de libros deseados con precios y filtro de rebajas; el formulario para aÃ±adir/quitar libros aÃ±adir en siguientes hitos. | âœ… Terminada |
| **6 (Media)** | **Registro de tiendas online por libro** | Asociar enlaces o tiendas de venta online a los artÃ­culos de la lista de deseados. | Pendiente |
| **7 (Media)** | **Sistema de alertas de ofertas** | NotificaciÃ³n al usuario cuando alguno de los libros guardados en deseados tenga una oferta en las tiendas vinculadas. | Pendiente |
| **8 (Media)** | **GestiÃ³n de estados de lectura y prÃ©stamos** | Asignar y filtrar libros por estado: *en posesiÃ³n*, *en proceso de lectura*, *en prÃ©stamo* o *prestado* (con opciÃ³n de anotar a quiÃ©n). | Pendiente |
| **9 (Baja)** | **Vista visual de estanterÃ­a** | RepresentaciÃ³n grÃ¡fica de los libros dispuestos en estanterÃ­as virtuales en lugar de una lista plana. | Pendiente |
| **10 (Baja)** | **InteracciÃ³n arrastrar y soltar (Drag & Drop)** | Permitir mover y reorganizar los libros visualmente en la estanterÃ­a usando ratÃ³n o pantalla tÃ¡ctil. | Pendiente |
| **11 (baja)** | **PersonalizaciÃ³n visual de la biblioteca** | Opciones para cambiar el aspecto de las estanterÃ­as, colores o disposiciÃ³n personalizada. | Pendiente |

# Mapa de rutas (SPA de un solo index.html)

| ruta | vista | Datos visibles |
| ---- | ----- | -------------- |
| #/ | pantalla-principal | muestra el total de libros y el último visto de cada categoría: En préstamo, Deseados, En posesión y prestados |
| #/libros/en-prestamo | libros en préstamo | libros que le prestaron al usuario con la fecha de devolución, el nombre de la persona y una breve descripción |
| #/libros/en-posesion | libros en posesión | libros que posee el usuario con una breve descripción de cada uno |
| #/libros/prestados | libros prestados | libros que el usuario prestó con la fecha del préstamo y el contacto de la persona |
| #/libros/deseados | libros deseados | libros que el usuario quiere comprar, su precio, ediciones, tiendas y una breve descripción |
| #/lector/:id | zona de lectura | contenido del libro seleccionado, con páginas de ejemplo, navegación anterior/siguiente, tamaño de letra y tema |
| #/tienda | tienda | libros recomendados según los libros leídos, con prioridad a los que estén en oferta |
| #/acceso | acceso | formulario simulado de usuario/correo para iniciar sesión |
| #/perfil | perfil | datos del usuario de la sesión actual y botón de cierre de sesión |

# Hito 4 — App como SPA de un solo index.html

La aplicación es ahora una SPA de una sola página (`index.html`) con enrutado por hash. El router (`js/router.js`) lee `location.hash`, resuelve la ruta contra la tabla `RUTAS`, monta la vista correspondiente en `<main id="app">` y sincroniza la URL para que la recarga o el acceso directo a una ruta cargue la vista correcta sin recargar la página completa.

Las vistas se montan y desmontan dinámicamente (`vista.montar` / `vista.desmontar`), manteniendo el estado en memoria mientras dura la pestaña. La sesión se gestiona con `sessionStorage` y el menú se re-renderiza al cambiarla (`sesion:cambio`).

## Mapa de rutas (ruta → vista → requiere sesión)

| ruta | vista | Requiere sesión | Datos visibles |
| ---- | ----- | --------------- | -------------- |
| `#/` | pantalla-principal | No | muestra el total de libros y el último visto de cada categoría: En préstamo, Deseados, En posesión y prestados |
| `#/libros/en-prestamo` | libros en préstamo | No | libros que le prestaron al usuario con la fecha de devolución, el nombre de la persona y una breve descripción |
| `#/libros/en-posesion` | libros en posesión | No | libros que posee el usuario con una breve descripción de cada uno |
| `#/libros/prestados` | libros prestados | No | libros que el usuario prestó con la fecha del préstamo y el contacto de la persona |
| `#/libros/deseados` | libros deseados | No | libros que el usuario quiere comprar, su precio, ediciones, tiendas y una breve descripción |
| `#/lector/:id` | zona de lectura | Sí | contenido del libro seleccionado, con páginas de ejemplo, navegación anterior/siguiente, tamaño de letra y tema |
| `#/tienda` | tienda | No | libros recomendados según los libros leídos, con prioridad a los que estén en oferta |
| `#/acceso` | acceso | No | formulario simulado de usuario/correo para iniciar sesión |
| `#/perfil` | perfil | Sí | datos del usuario de la sesión actual y botón de cierre de sesión |

Las rutas protegidas (`#/perfil`, `#/lector/:id`) redirigen a `#/acceso` si no hay sesión activa, guardando el destino intentado en `sessionStorage` para volver tras iniciar sesión. Contacto y Registro permanecen como paneles (`#panel-contacto`, `#panel-usuarios`) y no como rutas hash propias.
