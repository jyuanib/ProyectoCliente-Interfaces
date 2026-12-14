(() => {
  window.Vistas = window.Vistas || {};
  let instancia = null;
  let controladorFiltros = null;

  function reiniciarBuscador(configuracion) {
    const nota = document.querySelector("#nota-buscador");
    if (nota && configuracion.notaBuscador) {
      nota.textContent = configuracion.notaBuscador;
    }

    const campo = document.querySelector("#busqueda-libros");
    if (campo) {
      campo.value = "";
    }

    const orden = document.querySelector("#orden-libros");
    if (orden) {
      orden.value = "titulo";
    }

    const direccion = document.querySelector("#direccion-orden-libros");
    if (direccion) {
      direccion.value = "asc";
    }
  }

  function crearListado(configuracion, contenedor) {
    return (
      window.ListadoLibros?.crear(configuracion.pantalla, {
        raiz: contenedor,
        parametros: configuracion.parametros,
        mostrarPrecio: configuracion.mostrarPrecio
      }) || null
    );
  }

  function marcarFiltroActivo(botones, filtroActivo) {
    botones.forEach(({ filtro, boton }) => {
      if (boton) {
        boton.setAttribute("aria-pressed", String(filtro === filtroActivo));
      }
    });
  }

  function enlazarFiltros(contenedor, configuracion) {
    if (!Array.isArray(configuracion.filtros) || configuracion.filtros.length === 0) {
      return;
    }

    const botones = configuracion.filtros.map((filtro) => ({
      filtro,
      boton: contenedor.querySelector(filtro.selector)
    }));

    controladorFiltros = new AbortController();

    botones.forEach(({ filtro, boton }) => {
      if (!boton) {
        return;
      }

      boton.addEventListener(
        "click",
        () => {
          instancia?.fijarFiltro(filtro.parametros || {}, {
            mostrarPrecio: Boolean(filtro.mostrarPrecio)
          });
          marcarFiltroActivo(botones, filtro);

          const nota = document.querySelector("#nota-buscador");
          if (nota && filtro.nota) {
            nota.textContent = filtro.nota;
          }
        },
        { signal: controladorFiltros.signal }
      );
    });

    marcarFiltroActivo(botones, configuracion.filtros[0]);
  }

  function montar(contenedor, contexto = {}) {
    const configuracion = contexto.configuracion;
    if (!configuracion) {
      return;
    }

    const plantilla = document.querySelector(`#${configuracion.plantilla}`);
    if (!plantilla) {
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));
    reiniciarBuscador(configuracion);
    instancia = crearListado(configuracion, contenedor);
    enlazarFiltros(contenedor, configuracion);
  }

  function desmontar() {
    controladorFiltros?.abort();
    controladorFiltros = null;
    instancia?.destruir();
    instancia = null;
  }

  window.Vistas.listado = Object.freeze({ montar, desmontar });
})();
