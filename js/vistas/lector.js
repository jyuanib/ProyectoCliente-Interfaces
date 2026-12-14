(() => {
  window.Vistas = window.Vistas || {};

  const TAMANO_PEQUENO = 0;
  const TAMANO_MEDIO = 1;
  const TAMANO_GRANDE = 2;
  const TEMA_CLARO = "claro";
  const TEMA_SEPIA = "sepia";

  const CLASES_TAMANO = [
    "c-lector__tamano--pequeno",
    "c-lector__tamano--medio",
    "c-lector__tamano--grande"
  ];

  function claveProgreso(id) {
    return `lector-progreso-${id}`;
  }

  function leerPreferencias(id) {
    try {
      const raw = sessionStorage.getItem(claveProgreso(id));
      if (!raw) {
        return { pagina: 0, tamano: TAMANO_MEDIO, tema: TEMA_CLARO };
      }
      const datos = JSON.parse(raw);
      return {
        pagina: Number.isInteger(datos.pagina) && datos.pagina >= 0 ? datos.pagina : 0,
        tamano: [TAMANO_PEQUENO, TAMANO_MEDIO, TAMANO_GRANDE].includes(datos.tamano)
          ? datos.tamano
          : TAMANO_MEDIO,
        tema: datos.tema === TEMA_SEPIA ? TEMA_SEPIA : TEMA_CLARO
      };
    } catch {
      return { pagina: 0, tamano: TAMANO_MEDIO, tema: TEMA_CLARO };
    }
  }

  function guardarPreferencias(id, pagina, tamano, tema) {
    try {
      sessionStorage.setItem(claveProgreso(id), JSON.stringify({ pagina, tamano, tema }));
    } catch {
      /* sessionStorage puede no estar disponible; se ignora silenciosamente */
    }
  }

  function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
  }

  let manejadorTecladoActual = null;

  function montar(contenedor, contexto = {}) {
    const plantilla = document.querySelector("#vista-lector");
    if (!plantilla) {
      return;
    }

    const id = Number(contexto.parametros && contexto.parametros.id);
    if (!Number.isInteger(id) || id <= 0) {
      contenedor.replaceChildren(plantilla.content.cloneNode(true));
      mostrarError(contenedor, "No se especificó un libro válido.");
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));

    const elementos = {
      portada: contenedor.querySelector("#lector-portada"),
      titulo: contenedor.querySelector("#lector-titulo"),
      autor: contenedor.querySelector("#lector-autor"),
      aviso: contenedor.querySelector("#lector-aviso"),
      paginaBox: contenedor.querySelector("#lector-pagina-box"),
      pagina: contenedor.querySelector("#lector-pagina"),
      sinPaginas: contenedor.querySelector("#lector-sin-paginas"),
      error: contenedor.querySelector("#lector-error-pagina"),
      cargando: contenedor.querySelector("#lector-cargando"),
      anterior: contenedor.querySelector("#lector-anterior"),
      siguiente: contenedor.querySelector("#lector-siguiente"),
      progreso: contenedor.querySelector("#lector-progreso-texto"),
      tamano: contenedor.querySelector("#lector-tamano"),
      tema: contenedor.querySelector("#lector-tema"),
      descargar: contenedor.querySelector("#lector-descargar"),
      estado: contenedor.querySelector("#lector-estado"),
      volver: contenedor.querySelector("#lector-volver-inicio")
    };

    let libro = null;
    let paginas = [];
    let indiceActual = 0;
    let preferencias = {};

    function anunciar(texto) {
      if (elementos.estado) {
        elementos.estado.textContent = "";
        window.requestAnimationFrame(() => {
          elementos.estado.textContent = texto;
        });
      }
    }

    function actualizarProgreso() {
      if (!elementos.progreso) {
        return;
      }
      if (paginas.length === 0) {
        elementos.progreso.textContent = "Página 0 de 0";
      } else {
        elementos.progreso.textContent = `Página ${indiceActual + 1} de ${paginas.length}`;
      }
      if (elementos.anterior) {
        elementos.anterior.disabled = paginas.length === 0 || indiceActual === 0;
      }
      if (elementos.siguiente) {
        elementos.siguiente.disabled = paginas.length === 0 || indiceActual === paginas.length - 1;
      }
      if (elementos.descargar) {
        elementos.descargar.disabled = paginas.length === 0;
      }
      anunciar(`Página ${indiceActual + 1} de ${paginas.length}`);
    }

    function renderizarPagina() {
      if (paginas.length === 0) {
        if (elementos.paginaBox) elementos.paginaBox.hidden = true;
        if (elementos.sinPaginas) elementos.sinPaginas.hidden = false;
        if (elementos.error) elementos.error.hidden = true;
        actualizarProgreso();
        return;
      }

      if (elementos.paginaBox) elementos.paginaBox.hidden = false;
      if (elementos.sinPaginas) elementos.sinPaginas.hidden = true;
      if (elementos.error) elementos.error.hidden = true;

      const pagina = paginas[indiceActual];
      const html = pagina.parrafos
        .map((parrafo) => `<p>${escaparHtml(parrafo)}</p>`)
        .join("");

      if (elementos.pagina) {
        elementos.pagina.innerHTML = `<h3>${escaparHtml(pagina.titulo || "")}</h3>${html}`;
      }

      actualizarProgreso();
      guardarPreferencias(id, indiceActual, preferencias.tamano, preferencias.tema);
    }

    function mostrarError(mensaje) {
      if (elementos.error) {
        elementos.error.textContent = mensaje;
        elementos.error.hidden = false;
      }
      if (elementos.paginaBox) elementos.paginaBox.hidden = true;
      if (elementos.sinPaginas) elementos.sinPaginas.hidden = true;
      if (elementos.cargando) elementos.cargando.hidden = true;
      if (elementos.volver) elementos.volver.hidden = true;
      actualizarProgreso();
      anunciar(mensaje);
    }

    function mostrarNoEncontrado() {
      if (elementos.error) {
        elementos.error.textContent = "No encontramos ese libro.";
        elementos.error.hidden = false;
      }
      if (elementos.volver) {
        elementos.volver.hidden = false;
        elementos.volver.addEventListener("click", () => {
          location.hash = "#/";
        }, { once: true });
      }
      if (elementos.paginaBox) elementos.paginaBox.hidden = true;
      if (elementos.sinPaginas) elementos.sinPaginas.hidden = true;
      if (elementos.cargando) elementos.cargando.hidden = true;
      actualizarProgreso();
      anunciar("No encontramos ese libro.");
    }

    function aplicarPreferencias() {
      if (elementos.pagina) {
        CLASES_TAMANO.forEach((clase) => elementos.pagina.classList.remove(clase));
        elementos.pagina.classList.add(CLASES_TAMANO[preferencias.tamano]);
      }
      if (elementos.paginaBox) {
        elementos.paginaBox.classList.toggle("c-lector__pagina-box--sepia", preferencias.tema === TEMA_SEPIA);
      }
      if (elementos.tamano) {
        elementos.tamano.setAttribute("aria-label", `Tamaño de letra (${preferencias.tamano + 1} de 3)`);
      }
      if (elementos.tema) {
        elementos.tema.setAttribute("aria-label", preferencias.tema === TEMA_SEPIA ? "Tema claro" : "Tema sepia");
      }
    }

    async function cargarLibro() {
      if (!window.Almacen) {
        throw new Error("almacen-no-disponible");
      }
      libro = await window.Almacen.obtenerPorId("libros", id);
      if (!libro) {
        throw new Error("no-encontrado");
      }

      if (elementos.portada) {
        elementos.portada.src = libro.portada || "";
        elementos.portada.alt = `Portada de ${libro.titulo}`;
      }
      if (elementos.titulo) {
        elementos.titulo.textContent = libro.titulo;
      }
      if (elementos.autor) {
        elementos.autor.textContent = `Por ${libro.autor}`;
      }
      if (elementos.aviso) {
        elementos.aviso.hidden = true;
      }
      document.title = `${libro.titulo} | Zona de lectura | LibreryPorts`;
    }

    async function cargarPaginas() {
      paginas = await window.Almacen.obtenerTodos("paginas", {
        libroId: String(id),
        _sort: "numero",
        _order: "asc"
      });
      if (!Array.isArray(paginas)) {
        paginas = [];
      }
    }

    async function inicializar() {
      if (elementos.cargando) elementos.cargando.hidden = false;
      if (elementos.sinPaginas) elementos.sinPaginas.hidden = true;
      if (elementos.error) elementos.error.hidden = true;

      preferencias = leerPreferencias(id);
      aplicarPreferencias();

      let error = null;
      try {
        await Promise.all([cargarLibro(), cargarPaginas()]);
      } catch (err) {
        error = err;
      }

      if (elementos.cargando) elementos.cargando.hidden = true;

      if (error) {
        const mensaje = error.message || "";
        if (mensaje === "no-encontrado" || mensaje.includes("404")) {
          mostrarNoEncontrado();
        } else if (mensaje === "almacen-no-disponible") {
          mostrarError("El almacén de datos no está disponible.");
        } else {
          mostrarError(mensaje || "No se pudieron cargar las páginas.");
        }
        return;
      }

      if (libro && paginas.some((p) => p.ejemplo === true)) {
        if (elementos.aviso) {
          elementos.aviso.hidden = false;
        }
      }

      if (paginas.length === 0) {
        renderizarPagina();
        anunciar("Este libro todavía no tiene páginas de ejemplo.");
        return;
      }

      indiceActual = Math.min(preferencias.pagina, paginas.length - 1);
      renderizarPagina();
    }

    function irPagina(direccion) {
      if (paginas.length === 0) {
        return;
      }
      const siguiente = indiceActual + direccion;
      if (siguiente < 0 || siguiente >= paginas.length) {
        return;
      }
      indiceActual = siguiente;
      renderizarPagina();
      if (elementos.pagina) {
        elementos.pagina.focus({ preventScroll: true });
      }
    }

    function cambiarTamano() {
      preferencias.tamano = (preferencias.tamano + 1) % 3;
      aplicarPreferencias();
      guardarPreferencias(id, indiceActual, preferencias.tamano, preferencias.tema);
      anunciar(`Tamaño de letra ${preferencias.tamano + 1} de 3`);
    }

    function cambiarTema() {
      preferencias.tema = preferencias.tema === TEMA_CLARO ? TEMA_SEPIA : TEMA_CLARO;
      aplicarPreferencias();
      guardarPreferencias(id, indiceActual, preferencias.tamano, preferencias.tema);
      anunciar(preferencias.tema === TEMA_SEPIA ? "Tema sepia activado" : "Tema claro activado");
    }

    function descargar() {
      if (!libro || paginas.length === 0) {
        return;
      }

      const lineas = [];
      lineas.push(libro.titulo);
      lineas.push(`Por ${libro.autor}`);
      lineas.push("");
      lineas.push("Páginas de ejemplo — LibreryPorts");
      lineas.push("======================================");
      lineas.push("");

      paginas.forEach((pagina) => {
        lineas.push(`Página ${pagina.numero}: ${pagina.titulo}`);
        lineas.push("");
        pagina.parrafos.forEach((parrafo) => {
          lineas.push(parrafo);
          lineas.push("");
        });
        lineas.push("--------------------------------------");
        lineas.push("");
      });

      const contenido = lineas.join("\n");
      const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = `${libro.titulo.replace(/[^a-z0-9]/gi, "_")}_ejemplo.txt`;
      enlace.style.display = "none";
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
      URL.revokeObjectURL(url);

      anunciar(`Descarga preparada: ${libro.titulo}`);
    }

    function manejarTeclado(evento) {
      if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        irPagina(-1);
      } else if (evento.key === "ArrowRight") {
        evento.preventDefault();
        irPagina(1);
      }
    }

    manejadorTecladoActual = manejarTeclado;

    if (elementos.anterior) {
      elementos.anterior.addEventListener("click", () => irPagina(-1));
    }
    if (elementos.siguiente) {
      elementos.siguiente.addEventListener("click", () => irPagina(1));
    }
    if (elementos.tamano) {
      elementos.tamano.addEventListener("click", cambiarTamano);
    }
    if (elementos.tema) {
      elementos.tema.addEventListener("click", cambiarTema);
    }
    if (elementos.descargar) {
      elementos.descargar.addEventListener("click", descargar);
    }

    document.addEventListener("keydown", manejarTeclado);

    inicializar();
  }

  function desmontar() {
    if (manejadorTecladoActual) {
      document.removeEventListener("keydown", manejadorTecladoActual);
      manejadorTecladoActual = null;
    }
  }

  window.Vistas.lector = Object.freeze({ montar, desmontar });
})();
