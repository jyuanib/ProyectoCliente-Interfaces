(() => {
  const CONFIGURACION = {
    prestamo: {
      estado: "En prestamo",
      estadoTexto: "En préstamo"
    },
    deseados: {
      estado: "Deseado",
      estadoTexto: "Deseado"
    },
    posesion: {
      estado: "En posesión",
      estadoTexto: "En posesión"
    },
    prestados: {
      estado: "Prestado",
      estadoTexto: "Prestado"
    },
    tienda: {
      estado: null,
      estadoTexto: "Disponible"
    }
  };

  const pantalla = document.body.dataset.pantalla;
  const configuracion = CONFIGURACION[pantalla];

  if (!configuracion) {
    return;
  }

  const lista = document.querySelector("#lista-libros");
  const estadoLibros = document.querySelector("#estado-libros");
  const campoBusqueda = document.querySelector("#busqueda-libros");
  const filtroEstado = document.querySelector("#filtro-estado-libros");
  const ordenLibros = document.querySelector("#orden-libros");
  const direccionOrden = document.querySelector("#direccion-orden-libros");
  let solicitudActual = 0;
  let temporizadorBusqueda;

  function crearMensajeEstado(mensaje) {
    if (estadoLibros) {
      estadoLibros.textContent = mensaje;
    }
  }

  function mostrarAviso(mensaje) {
    if (estadoLibros) {
      estadoLibros.textContent = mensaje;
      return;
    }

    const aviso = document.createElement("li");
    aviso.className = "c-libro-resumen";
    aviso.textContent = mensaje;
    lista.append(aviso);
  }

  function crearParrafoDato(etiqueta, valor) {
    const parrafo = document.createElement("p");
    parrafo.className = "c-libro-detalle__dato";

    const etiquetaNodo = document.createElement("span");
    etiquetaNodo.className = "c-libro-detalle__etiqueta";
    etiquetaNodo.textContent = `${etiqueta}: `;

    const valorNodo = document.createElement("span");
    valorNodo.textContent = valor;

    parrafo.append(etiquetaNodo, valorNodo);
    return parrafo;
  }

  function crearDetalle(libro, indice) {
    const detalle = document.createElement("div");
    detalle.className = "c-libro-detalle";

    const genero = Array.isArray(libro.genero) ? libro.genero.join(", ") : libro.genero;

    detalle.append(
      crearParrafoDato("Editorial", libro.editorial || "No indicada"),
      crearParrafoDato(
        "Año de publicación",
        libro.anioPublicacion !== null && libro.anioPublicacion !== undefined
          ? String(libro.anioPublicacion)
          : "No indicado"
      ),
      crearParrafoDato("Género", genero || "No indicado")
    );

    const sinopsis = document.createElement("p");
    sinopsis.className = "c-libro-detalle__sinopsis";
    sinopsis.id = `sinopsis-libro-${libro.id ?? indice}`;
    sinopsis.textContent = libro.sinopsis || "Sin sinopsis disponible.";

    const boton = document.createElement("button");
    boton.className = "c-libro-detalle__toggle";
    boton.type = "button";
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-controls", sinopsis.id);
    boton.setAttribute("aria-label", `Leer sinopsis completa de ${libro.titulo}`);
    boton.textContent = "Leer más";

    boton.addEventListener("click", () => {
      const expandido = boton.getAttribute("aria-expanded") === "true";

      boton.setAttribute("aria-expanded", String(!expandido));
      sinopsis.classList.toggle("is-expanded", !expandido);
      boton.textContent = expandido ? "Leer más" : "Leer menos";
      boton.setAttribute(
        "aria-label",
        `${expandido ? "Leer sinopsis completa" : "Ocultar sinopsis"} de ${libro.titulo}`
      );
    });

    detalle.append(sinopsis, boton);
    return detalle;
  }

  function ajustarBotonSinopsis(tarjeta) {
    const sinopsis = tarjeta.querySelector(".c-libro-detalle__sinopsis");
    const boton = tarjeta.querySelector(".c-libro-detalle__toggle");

    if (!sinopsis || !boton) {
      return;
    }

    boton.hidden = sinopsis.scrollHeight <= sinopsis.clientHeight + 1;
  }

  function renderizarLibros(libros) {
    const plantilla = document.querySelector("#plantilla-libro");
    const nodosPlantilla = plantilla ? Array.from(plantilla.content.children) : [];

    lista.textContent = "";

    if (nodosPlantilla.length === 0) {
      return;
    }

    libros.forEach((libro, indice) => {
      const tarjeta = nodosPlantilla[indice % nodosPlantilla.length].cloneNode(true);
      const titulo = tarjeta.querySelector("h2");
      const autor = tarjeta.querySelector("p");
      const portada = tarjeta.querySelector("img");
      const enlace = tarjeta.querySelector("a");
      const estadoVisible = tarjeta.querySelector(".u-visually-hidden");
      const estadoAccesible = tarjeta.querySelector("[aria-label]");

      if (titulo) {
        titulo.textContent = libro.titulo;
      }

      if (autor) {
        autor.textContent = libro.autor;
      }

      if (portada) {
        portada.alt = `Portada de ${libro.titulo}`;
      }

      if (enlace) {
        enlace.href = "zona-lector.html";
      }

      if (estadoVisible) {
        estadoVisible.textContent = configuracion.estadoTexto;
      }

      if (estadoAccesible) {
        estadoAccesible.setAttribute("aria-label", configuracion.estadoTexto);
      }

      const informacion = titulo ? titulo.parentElement : null;

      if (informacion) {
        informacion.append(crearDetalle(libro, indice));
      }

      lista.append(tarjeta);
      ajustarBotonSinopsis(tarjeta);
    });
  }

  function crearParametros() {
    const parametros = new URLSearchParams();
    const texto = campoBusqueda ? campoBusqueda.value.trim() : "";

    if (texto) {
      parametros.set("q", texto);
    }

    if (configuracion.estado) {
      parametros.set("estado", configuracion.estado);
    } else if (filtroEstado && filtroEstado.value) {
      parametros.set("estado", filtroEstado.value);
    }

    parametros.set("_sort", ordenLibros ? ordenLibros.value : "titulo");
    parametros.set("_order", direccionOrden ? direccionOrden.value : "asc");

    return parametros;
  }

  async function cargarLibros() {
    if (!lista) {
      return;
    }

    const solicitud = ++solicitudActual;
    crearMensajeEstado("Cargando libros...");
    lista.textContent = "";

    try {
      const libros = await window.Almacen.obtenerTodos("libros", crearParametros());

      if (solicitud !== solicitudActual) {
        return;
      }

      renderizarLibros(libros);

      if (estadoLibros) {
        estadoLibros.textContent =
          libros.length === 0
            ? "No hay libros para los filtros seleccionados."
            : `Mostrando ${libros.length} ${libros.length === 1 ? "libro" : "libros"}.`;
      }
    } catch (error) {
      if (solicitud !== solicitudActual) {
        return;
      }

      lista.textContent = "";
      mostrarAviso(`No se pudieron cargar los libros. ${error.message}`);
    }
  }

  function programarCarga() {
    window.clearTimeout(temporizadorBusqueda);
    temporizadorBusqueda = window.setTimeout(cargarLibros, 250);
  }

  campoBusqueda?.addEventListener("input", programarCarga);
  filtroEstado?.addEventListener("change", cargarLibros);
  ordenLibros?.addEventListener("change", cargarLibros);
  direccionOrden?.addEventListener("change", cargarLibros);

  cargarLibros();
})();
