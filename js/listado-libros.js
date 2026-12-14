(() => {
  const CONFIGURACION = Object.freeze({
    prestamo: Object.freeze({
      estado: "En prestamo",
      estadoTexto: "En préstamo"
    }),
    deseados: Object.freeze({
      estado: "Deseado",
      estadoTexto: "Deseado"
    }),
    posesion: Object.freeze({
      estado: "En posesión",
      estadoTexto: "En posesión"
    }),
    prestados: Object.freeze({
      estado: "Prestado",
      estadoTexto: "Prestado"
    }),
    tienda: Object.freeze({
      estado: null,
      estadoTexto: "Disponible"
    })
  });

  const FORMATO_PRECIO = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR"
  });

  function crear(pantalla, opciones = {}) {
    const configuracion = CONFIGURACION[pantalla];

    if (!configuracion) {
      return null;
    }

    const raiz = opciones.raiz || document;
    const lista = raiz.querySelector("#lista-libros");
    const estadoLibros = raiz.querySelector("#estado-libros");
    const campoBusqueda = opciones.campoBusqueda || document.querySelector("#busqueda-libros");
    const filtroEstado = opciones.filtroEstado || document.querySelector("#filtro-estado-libros");
    const ordenLibros = opciones.ordenLibros || document.querySelector("#orden-libros");
    const direccionOrden = opciones.direccionOrden || document.querySelector("#direccion-orden-libros");
    const controlador = new AbortController();
    let solicitudActual = 0;
    let temporizadorBusqueda;
    let parametrosExtra = opciones.parametros ? { ...opciones.parametros } : {};
    let mostrarPrecio = Boolean(opciones.mostrarPrecio);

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

    function crearPrecio(libro) {
      if (!mostrarPrecio || typeof libro.precio !== "number") {
        return null;
      }

      const descuento = Number(libro.descuento) || 0;
      const precioFinal = descuento > 0 ? libro.precio * (1 - descuento / 100) : libro.precio;

      const parrafo = document.createElement("p");
      parrafo.className = "c-libro-precio";

      const actual = document.createElement("span");
      actual.className = "c-libro-precio__actual";
      actual.textContent = FORMATO_PRECIO.format(precioFinal);
      parrafo.append(actual);

      if (descuento <= 0) {
        return parrafo;
      }

      const anterior = document.createElement("s");
      anterior.className = "c-libro-precio__anterior";

      const etiquetaAnterior = document.createElement("span");
      etiquetaAnterior.className = "u-visually-hidden";
      etiquetaAnterior.textContent = "Precio anterior: ";

      anterior.append(etiquetaAnterior, FORMATO_PRECIO.format(libro.precio));

      const rebaja = document.createElement("span");
      rebaja.className = "c-libro-precio__rebaja";

      const etiquetaRebaja = document.createElement("span");
      etiquetaRebaja.className = "u-visually-hidden";
      etiquetaRebaja.textContent = " de descuento";

      rebaja.append(`−${descuento} %`, etiquetaRebaja);
      parrafo.append(anterior, rebaja);

      return parrafo;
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
      const plantilla = raiz.querySelector("#plantilla-libro");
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
          const destino = location.hash.startsWith("#")
            ? `#/lector/${libro.id}`
            : `index.html#/lector/${libro.id}`;
          enlace.href = destino;
        }

        if (estadoVisible) {
          estadoVisible.textContent = configuracion.estadoTexto;
        }

        if (estadoAccesible) {
          estadoAccesible.setAttribute("aria-label", configuracion.estadoTexto);
        }

        const informacion = titulo ? titulo.parentElement : null;

        if (informacion) {
          const precio = crearPrecio(libro);

          if (precio) {
            informacion.append(precio);
          }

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

      Object.entries(parametrosExtra).forEach(([clave, valor]) => {
        parametros.set(clave, valor);
      });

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

    function destruir() {
      controlador.abort();
      window.clearTimeout(temporizadorBusqueda);
      solicitudActual += 1;
    }

    function fijarFiltro(extra = {}, ajustes = {}) {
      parametrosExtra = { ...extra };

      if ("mostrarPrecio" in ajustes) {
        mostrarPrecio = Boolean(ajustes.mostrarPrecio);
      }

      cargarLibros();
    }

    campoBusqueda?.addEventListener("input", programarCarga, { signal: controlador.signal });
    filtroEstado?.addEventListener("change", cargarLibros, { signal: controlador.signal });
    ordenLibros?.addEventListener("change", cargarLibros, { signal: controlador.signal });
    direccionOrden?.addEventListener("change", cargarLibros, { signal: controlador.signal });

    cargarLibros();

    return Object.freeze({ cargar: cargarLibros, destruir, fijarFiltro });
  }

  window.ListadoLibros = Object.freeze({ crear });

  const pantallaActual = document.body.dataset.pantalla;
  if (pantallaActual && CONFIGURACION[pantallaActual]) {
    crear(pantallaActual);
  }
})();
