(() => {
  const VISTA_NO_ENCONTRADA = "no-encontrada";
  const TITULO_NO_ENCONTRADA = "Página no encontrada | LibreryPorts";
  const RUTAS = Object.freeze([
    {
      patron: "/",
      vista: "inicio",
      titulo: "LibreryPorts",
      anuncio: "Inicio",
      requiereSesion: false,
      menu: "Inicio"
    },
    {
      patron: "/libros/deseados",
      vista: "listado",
      titulo: "Libros deseados | LibreryPorts",
      anuncio: "Libros deseados",
      requiereSesion: false,
      mostrarBuscador: true,
      menu: "Deseados",
      configuracion: {
        pantalla: "deseados",
        plantilla: "vista-deseados",
        notaBuscador: "Filtro: Deseados",
        mostrarPrecio: true
      }
    },
    {
      patron: "/libros/en-posesion",
      vista: "listado",
      titulo: "Libros en posesión | LibreryPorts",
      anuncio: "Libros en posesión",
      requiereSesion: false,
      mostrarBuscador: true,
      menu: "En posesión",
      configuracion: {
        pantalla: "posesion",
        plantilla: "vista-posesion",
        notaBuscador: "Filtro: En posesión"
      }
    },
    {
      patron: "/libros/en-prestamo",
      vista: "listado",
      titulo: "Libros en préstamo | LibreryPorts",
      anuncio: "Libros en préstamo",
      requiereSesion: false,
      mostrarBuscador: true,
      menu: "En préstamo",
      configuracion: {
        pantalla: "prestamo",
        plantilla: "vista-prestamo",
        notaBuscador: "Filtro: En préstamo"
      }
    },
    {
      patron: "/libros/prestados",
      vista: "listado",
      titulo: "Libros prestados | LibreryPorts",
      anuncio: "Libros prestados",
      requiereSesion: false,
      mostrarBuscador: true,
      menu: "Prestados",
      configuracion: {
        pantalla: "prestados",
        plantilla: "vista-prestados",
        notaBuscador: "Filtro: Prestados"
      }
    },
    {
      patron: "/tienda",
      vista: "listado",
      titulo: "Tienda | LibreryPorts",
      anuncio: "Tienda",
      requiereSesion: false,
      mostrarBuscador: true,
      menu: "Tienda",
      configuracion: {
        pantalla: "tienda",
        plantilla: "vista-tienda",
        notaBuscador: "Catálogo completo",
        filtros: [
          {
            selector: "#filtro-tienda-todos",
            parametros: {},
            nota: "Catálogo completo",
            mostrarPrecio: false
          },
          {
            selector: "#filtro-tienda-rebajas",
            parametros: { descuento_gte: "1" },
            nota: "Filtro: En rebajas",
            mostrarPrecio: true
          }
        ]
      }
    },
    {
      patron: "/404",
      vista: VISTA_NO_ENCONTRADA,
      titulo: TITULO_NO_ENCONTRADA,
      anuncio: "Página no encontrada",
      requiereSesion: false
    },
    {
      patron: "/lector/:id",
      vista: "lector",
      titulo: "Zona de lectura | LibreryPorts",
      anuncio: "Zona de lectura",
      requiereSesion: true
    },
    {
      patron: "/acceso",
      vista: "acceso",
      titulo: "Acceso | LibreryPorts",
      anuncio: "Acceso",
      requiereSesion: false
    },
    {
      patron: "/perfil",
      vista: "perfil",
      titulo: "Perfil | LibreryPorts",
      anuncio: "Perfil",
      requiereSesion: true
    }
  ]);

  const app = document.querySelector("#app");
  const botonBuscar = document.querySelector("#boton-buscar");
  const regionAnuncio = document.querySelector("#anuncio-ruta");
  let primeraCarga = true;
  let vistaActual = null;

  function escaparExpresion(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function compilarPatron(patron) {
    const nombres = [];
    const fuente = patron
      .split("/")
      .map((parte) => {
        if (!parte.startsWith(":")) {
          return escaparExpresion(parte);
        }

        nombres.push(parte.slice(1));
        return "([^/]+)";
      })
      .join("/");

    return { expresion: new RegExp(`^${fuente}$`), nombres };
  }

  const rutas = RUTAS.map((ruta) => ({ ...ruta, ...compilarPatron(ruta.patron) }));

  function normalizarRuta(hash) {
    const sinAlmohadilla = hash.startsWith("#") ? hash.slice(1) : hash;
    const soloRuta = sinAlmohadilla.split("?")[0].replace(/\/+$/, "");

    if (soloRuta === "") {
      return "/";
    }

    return soloRuta.startsWith("/") ? soloRuta : `/${soloRuta}`;
  }

  function resolver(ruta) {
    const encontrada = rutas.find((candidata) => candidata.expresion.test(ruta));
    if (!encontrada) {
      return null;
    }

    const coincidencia = encontrada.expresion.exec(ruta);
    const parametros = {};
    encontrada.nombres.forEach((nombre, indice) => {
      try {
        parametros[nombre] = decodeURIComponent(coincidencia[indice + 1]);
      } catch {
        parametros[nombre] = coincidencia[indice + 1];
      }
    });

    return { ...encontrada, parametros };
  }

  function sesionIniciada() {
    return Boolean(window.Sesion?.estaIniciada?.());
  }

  function marcarEnlaceActivo(ruta) {
    document.querySelectorAll('#menu-principal a[href^="#/"]').forEach((enlace) => {
      const destino = normalizarRuta(enlace.getAttribute("href"));
      if (destino === ruta) {
        enlace.setAttribute("aria-current", "page");
      } else {
        enlace.removeAttribute("aria-current");
      }
    });
  }

  function generarMenu(usuario) {
    const lista = document.querySelector("#menu-pantallas");
    if (!lista) {
      return;
    }

    const sesion = Boolean(usuario);

    const entradas = RUTAS.filter((ruta) => typeof ruta.menu === "string" && ruta.menu !== "");

    if (!sesion) {
      entradas.push({ menu: "Acceso", patron: "/acceso" });
    } else {
      entradas.push({ menu: "Perfil", patron: "/perfil" });
    }

    lista.replaceChildren(
      ...entradas.map((ruta) => {
        const elemento = document.createElement("li");
        const enlace = document.createElement("a");

        enlace.className = "c-menu__enlace";
        enlace.setAttribute("href", `#${ruta.patron}`);
        enlace.textContent = ruta.menu;

        elemento.append(enlace);
        return elemento;
      })
    );
  }

  function anunciar(texto) {
    if (!regionAnuncio) {
      return;
    }

    regionAnuncio.textContent = "";
    window.requestAnimationFrame(() => {
      regionAnuncio.textContent = texto;
    });
  }

  function renderizar() {
    const ruta = normalizarRuta(window.location.hash);
    const encontrada = resolver(ruta);
    const destino = encontrada || {
      vista: VISTA_NO_ENCONTRADA,
      titulo: TITULO_NO_ENCONTRADA,
      anuncio: "Página no encontrada",
      requiereSesion: false,
      parametros: {}
    };

    if (destino.requiereSesion && !sesionIniciada()) {
      sessionStorage.setItem("destino-pendiente", ruta);
      ir(`/acceso?destino=${encodeURIComponent(ruta)}`);
      return;
    }

    const vista = window.Vistas && window.Vistas[destino.vista];
    if (!vista || !app) {
      console.error(`No se pudo montar la vista "${destino.vista}".`);
      return;
    }

    vistaActual?.desmontar?.();
    vistaActual = vista;
    vista.montar(app, {
      ruta,
      parametros: destino.parametros,
      noEncontrada: !encontrada,
      configuracion: destino.configuracion
    });
    document.title = destino.titulo;
    if (botonBuscar) {
      botonBuscar.hidden = !destino.mostrarBuscador;
    }
    marcarEnlaceActivo(ruta);
    window.Menu?.cerrar();
    window.Menu?.cerrarBusqueda();

    if (primeraCarga) {
      primeraCarga = false;
      return;
    }

    anunciar(destino.anuncio);
    app.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  function ir(destino) {
    const ruta = destino.startsWith("/") ? destino : `/${destino}`;

    if (window.location.hash === `#${ruta}`) {
      renderizar();
      return;
    }

    window.location.hash = ruta;
  }

  window.Router = Object.freeze({
    ir,
    actual() {
      return normalizarRuta(window.location.hash);
    }
  });

  if (window.location.hash === "") {
    window.history.replaceState(null, "", "#/");
  }

  window.addEventListener("hashchange", renderizar);
  window.addEventListener("sesion:cambio", () => {
    generarMenu(window.Sesion?.usuarioActual?.());
    renderizar();
  });
  generarMenu(window.Sesion?.usuarioActual?.());
  renderizar();
})();
