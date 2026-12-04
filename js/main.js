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

const { banner: estanteria, botonesCategoria } = window.UI.elementos;

async function mostrarLibrosDesdeApi(estado) {
  const estadoLibros = window.UI.elementos.estadoLibros;
  estadoLibros.textContent = "";

  try {
    const libros = await window.Almacen.obtenerTodos("libros");
    const librosFiltrados = estado
      ? libros.filter((libro) => libro.estado === estado)
      : libros;
    mostrarLibros(
      librosFiltrados,
      estado ? `Libros con estado "${estado}":` : "Todos los libros:"
    );
    window.UI.renderizarLibros(librosFiltrados, window.UI.elementos.listaLibros);
  } catch (error) {
    estadoLibros.textContent = `No se pudieron cargar los libros. ${error.message}`;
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

    const estado = estadosPorCategoria[boton.getAttribute("href")];
    await mostrarLibrosDesdeApi(estado);
  });
});