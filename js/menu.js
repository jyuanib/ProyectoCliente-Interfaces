(() => {
  const botonMenu = document.querySelector("#boton-menu");
  const menuPrincipal = document.querySelector("#menu-principal");
  const botonBuscar = document.querySelector("#boton-buscar");
  const panelBusqueda = document.querySelector("#panel-busqueda");
  const botonCerrarBusqueda = document.querySelector("#boton-cerrar-busqueda");
  const campoBusqueda = document.querySelector("#busqueda-libros");

  function cerrarMenu() {
    if (!menuPrincipal) {
      return;
    }

    menuPrincipal.hidden = true;

    if (botonMenu) {
      botonMenu.setAttribute("aria-expanded", "false");
      botonMenu.setAttribute("aria-label", "Abrir menú");
    }
  }

  function cerrarBusqueda() {
    if (!panelBusqueda) {
      return;
    }

    panelBusqueda.hidden = true;

    if (botonBuscar) {
      botonBuscar.setAttribute("aria-expanded", "false");
      botonBuscar.setAttribute("aria-label", "Buscar libros");
    }
  }

  function abrirMenu() {
    if (!menuPrincipal) {
      return;
    }

    cerrarBusqueda();
    menuPrincipal.hidden = false;

    if (botonMenu) {
      botonMenu.setAttribute("aria-expanded", "true");
      botonMenu.setAttribute("aria-label", "Cerrar menú");
    }

    const primerEnlace = menuPrincipal.querySelector("a, button");
    primerEnlace?.focus();
  }

  function abrirBusqueda() {
    if (!panelBusqueda) {
      return;
    }

    cerrarMenu();
    panelBusqueda.hidden = false;

    if (botonBuscar) {
      botonBuscar.setAttribute("aria-expanded", "true");
      botonBuscar.setAttribute("aria-label", "Cerrar búsqueda");
    }

    campoBusqueda?.focus();
  }

  botonMenu?.addEventListener("click", () => {
    if (menuPrincipal?.hidden) {
      abrirMenu();
    } else {
      cerrarMenu();
    }
  });

  botonBuscar?.addEventListener("click", () => {
    if (panelBusqueda?.hidden) {
      abrirBusqueda();
    } else {
      cerrarBusqueda();
    }
  });

  botonCerrarBusqueda?.addEventListener("click", () => {
    cerrarBusqueda();
    botonBuscar?.focus();
  });

  document.addEventListener("click", (evento) => {
    const rutaEvento = evento.composedPath();

    if (
      menuPrincipal &&
      !menuPrincipal.hidden &&
      !rutaEvento.includes(menuPrincipal) &&
      !rutaEvento.includes(botonMenu)
    ) {
      cerrarMenu();
    }

    if (
      panelBusqueda &&
      !panelBusqueda.hidden &&
      !rutaEvento.includes(panelBusqueda) &&
      !rutaEvento.includes(botonBuscar)
    ) {
      cerrarBusqueda();
    }
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") {
      return;
    }

    if (menuPrincipal && !menuPrincipal.hidden) {
      cerrarMenu();
      botonMenu?.focus();
    }

    if (panelBusqueda && !panelBusqueda.hidden) {
      cerrarBusqueda();
      botonBuscar?.focus();
    }
  });

  window.Menu = Object.freeze({
    cerrar: cerrarMenu,
    cerrarBusqueda
  });
})();
