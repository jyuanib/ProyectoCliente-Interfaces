const estadosPorCategoria = {
  "#en-prestamo": "En prestamo",
  "#deseados": "Deseado",
  "#en-posesion": "En posesión",
  "#prestados": "Prestado"
};

function mostrarLibros(librosFiltrados, mensaje) {
  console.log(mensaje);
  console.table(
    librosFiltrados.map(({ id, titulo, autor, estado }) => ({
      id,
      titulo,
      autor,
      estado
    }))
  );

  librosFiltrados.forEach((libro) => {
    console.groupCollapsed(`Libro ${libro.id}: ${libro.titulo}`);
    console.log(libro);
    console.groupEnd();
  });
}

const {
  banner: estanteria,
  botonesCategoria,
  busquedaLibros,
  filtroEstadoLibros,
  ordenLibros,
  direccionOrdenLibros
} = window.UI.elementos;

let solicitudLibros = 0;

async function mostrarLibrosDesdeApi() {
  const solicitudActual = ++solicitudLibros;
  const estadoLibros = window.UI.elementos.estadoLibros;
  const listaLibros = window.UI.elementos.listaLibros;
  estadoLibros.textContent = "Cargando libros...";
  window.UI.renderizarLibros([], listaLibros);

  const parametros = new URLSearchParams();
  const texto = busquedaLibros.value.trim();
  if (texto) {
    parametros.set("q", texto);
  }
  if (filtroEstadoLibros.value) {
    parametros.set("estado", filtroEstadoLibros.value);
  }
  parametros.set("_sort", ordenLibros.value);
  parametros.set("_order", direccionOrdenLibros.value);

  try {
    const libros = await window.Almacen.obtenerTodos("libros", parametros);
    if (solicitudActual !== solicitudLibros) {
      return;
    }

    mostrarLibros(libros, "Libros filtrados y ordenados:");
    window.UI.renderizarLibros(libros, listaLibros);
    estadoLibros.textContent = "";
  } catch (error) {
    if (solicitudActual !== solicitudLibros) {
      return;
    }

    window.UI.renderizarLibros([], listaLibros);
    estadoLibros.textContent = `No se pudieron cargar los libros. ${error.message}`;
  }
}

async function cargarAyuda() {
  const textoAyuda = document.querySelector("#texto-ayuda");
  textoAyuda.textContent = "Cargando ayuda...";

  try {
    const respuesta = await fetch("ayuda.txt", { method: "GET" });
    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al cargar la ayuda.`);
    }

    textoAyuda.textContent = await respuesta.text();
  } catch (error) {
    textoAyuda.textContent = `No se pudo cargar la ayuda. ${error.message}`;
  }
}

estanteria.addEventListener("click", () => {
  mostrarLibrosDesdeApi();
});

estanteria.addEventListener("keydown", (evento) => {
  if (evento.key === "Enter" || evento.key === " ") {
    evento.preventDefault();
    mostrarLibrosDesdeApi();
  }
});

botonesCategoria.forEach((boton) => {
  boton.addEventListener("click", async (evento) => {
    evento.preventDefault();

    filtroEstadoLibros.value = estadosPorCategoria[boton.getAttribute("href")];
    await mostrarLibrosDesdeApi();
  });
});

busquedaLibros.addEventListener("input", mostrarLibrosDesdeApi);
filtroEstadoLibros.addEventListener("change", mostrarLibrosDesdeApi);
ordenLibros.addEventListener("change", mostrarLibrosDesdeApi);
direccionOrdenLibros.addEventListener("change", mostrarLibrosDesdeApi);

mostrarLibrosDesdeApi();
cargarAyuda();