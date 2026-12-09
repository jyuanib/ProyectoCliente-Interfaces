# Puesta en marcha

1. Instala las dependencias con `npm install`.
2. Inicia la API falsa en una terminal con `npm run api` (json-server estará disponible en `http://localhost:3000`).
3. En otra terminal, inicia la web con Live Server y abre `index.html`.

# Acceso simulado

1. Abre el perfil y crea un usuario si todavía no existe.
2. Inicia sesión con el nombre de usuario y el correo registrados; no se usa ni se guarda una contraseña.
3. La sesión dura mientras siga abierta la pestaña. Con sesión iniciada se pueden editar y borrar usuarios, y borrar mensajes.

Esta sesión solo controla la interfaz. json-server no autentica ni autoriza peticiones directas, así que no debe usarse como seguridad real.

# Listado de libros

El buscador consulta mientras escribes; puedes combinarlo con el filtro por estado y ordenar por título o año, en orden ascendente o descendente. Los criterios se envían juntos a json-server y, si no hay coincidencias, se muestra la lista vacía.

# Hito 3 — Datos asíncronos y acceso simulado

## Cargar datos de forma asíncrona

Tener los datos en una API o fichero separado permite actualizarlos sin modificar el JavaScript y consultar solo lo que hace falta; además, la misma fuente puede alimentar distintas vistas. A cambio, la carga depende de la red y del servidor: puede tardar o fallar, y la interfaz debe informar de esos estados. En esta app tuve que esperar las respuestas antes de mostrar o actualizar listas y formularios, y añadir mensajes de carga y error. Los datos de libros, usuarios y mensajes llegan desde json-server; la ayuda se carga aparte desde `ayuda.txt`.

## Por qué `fetch` con `async/await`

`fetch` ya está disponible en el navegador y devuelve una promesa. Con `async/await` puedo leer la operación en el orden en que ocurre y manejar los fallos en un `try/catch`; `XMLHttpRequest` requeriría más gestión de eventos y estados, mientras que `.then()` también es válido pero encadena callbacks. En mi app, por ejemplo, la búsqueda espera la respuesta antes de renderizar la lista:

```js
try {
  const libros = await window.Almacen.obtenerTodos("libros", parametros);
  window.UI.renderizarLibros(libros, listaLibros);
} catch (error) {
  estadoLibros.textContent = `No se pudieron cargar los libros. ${error.message}`;
}
```

`obtenerTodos` centraliza el `fetch`, comprueba el estado HTTP y convierte el JSON en datos de JavaScript.

## Qué protege el inicio de sesión

El acceso de esta práctica es simulado: busca un usuario por nombre y correo, guarda su identificador y datos básicos en `sessionStorage` y usa ese estado para habilitar o bloquear controles de la interfaz. No verifica una contraseña, no cifra ni protege los datos y no impide que alguien llame directamente a json-server para leer o modificar registros. En una aplicación real la autenticación y autorización tendrían que comprobarse en el servidor; harían falta contraseñas almacenadas con hash seguro, sesiones o tokens gestionados de forma segura, HTTPS y permisos verificados en cada operación.

## Una petición real y la ayuda en texto

Al buscar «Dune» sin filtro de estado, la app hace un `GET` a `http://localhost:3000/libros?q=Dune&_sort=titulo&_order=asc`. Los criterios van en la URL como parámetros; al ser un `GET`, no hay cuerpo. json-server devuelve un array JSON de libros, que `fetch` convierte con `respuesta.json()`, por ejemplo:

```json
[{ "id": 5, "titulo": "Dune", "autor": "Frank Herbert", "estado": "En prestamo" }]
```

En cambio, `fetch("ayuda.txt")` solicita un recurso de texto y la app lee el resultado con `respuesta.text()`: recibe texto plano, no un array JSON que haya que interpretar.

# Backlog

| Prioridad | Historia / Funcionalidad | Descripción breve y criterio de prueba | Estado |
| ----- | ----- | ----- | ----- |
| **1 (Alta)** | **Modelo de datos y alta básica de libro** | Formulario para añadir un libro con título, autor, formato (físico/electrónico) y categoría, con validación de campos obligatorios. | Pendiente |
| **2 (Alta)** | **Listado y consulta de colección** | Vista inicial consulta la API y muestra el listado de libros devuelto para consultarlos rápidamente. | ✅ Terminada |
| **3 (Alta)** | **Edición y eliminación de libros** | Posibilidad de modificar los datos de un libro existente o eliminarlo de la colección con confirmación. | Pendiente |
| **4 (Alta)** | **Filtrado y ordenación de la biblioteca** | Hay búsqueda por texto, filtro por estado y ordenación por título o año; faltan los filtros específicos por categoría, autor y formato. | 🟡 Parcial |
| **5 (Media)** | **Lista de deseados (Wishlist)** | Apartado independiente para guardar libros, mangas o cómics que el usuario quiere comprar o leer en el futuro. | Pendiente |
| **6 (Media)** | **Registro de tiendas online por libro** | Asociar enlaces o tiendas de venta online a los artículos de la lista de deseados. | Pendiente |
| **7 (Media)** | **Sistema de alertas de ofertas** | Notificación al usuario cuando alguno de los libros guardados en deseados tenga una oferta en las tiendas vinculadas. | Pendiente |
| **8 (Media)** | **Gestión de estados de lectura y préstamos** | Asignar y filtrar libros por estado: *en posesión*, *en proceso de lectura*, *en préstamo* o *prestado* (con opción de anotar a quién). | Pendiente |
| **9 (Baja)** | **Vista visual de estantería** | Representación gráfica de los libros dispuestos en estanterías virtuales en lugar de una lista plana. | Pendiente |
| **10 (Baja)** | **Interacción arrastrar y soltar (Drag & Drop)** | Permitir mover y reorganizar los libros visualmente en la estantería usando ratón o pantalla táctil. | Pendiente |
| **11 (baja)** | **Personalización visual de la biblioteca** | Opciones para cambiar el aspecto de las estanterías, colores o disposición personalizada. | Pendiente |

# Mapa de pantallas

| vista | Datos visibles | 
| ----- | ----- |
| **pantalla-principal** | muestra el total de libros y el último visto de cada categoría: En prestamo, Desedos, En posesión y prestados | 
| **libros-en-prestamo** | lista los libros que le prestaron al usuario con la fecha de devolución desde el prestamo, el nombre de la persona a devolver y una breve descripción del libro | 
| **libros-en-posesión** | lista los libros que posee el usuario con una breve descripción de cada uno |
| **libros-prestados** | lista los libros que el usuario a prestado con la fecha del prestamo y el contacto de la persona a la que se le prestó|
| **libros-deseados** | lista los libros que el usuario quiere comprar en algún momento, su precio, ediciones, tiendas donde se encuentra, y una breve descripción general | 
| **zona-lector** | muestra el contenido del libro seleccionado |
| **tienda-promociones** | lista libros recomendados según los libros anteriormente leídos que estén en oferta, dandole prioridad a los libros que se encuentren en "tienda-promociones"|
