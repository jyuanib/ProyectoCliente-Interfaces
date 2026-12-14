(() => {
  window.Vistas = window.Vistas || {};

  function montar(contenedor) {
    const plantilla = document.querySelector("#vista-inicio");
    if (!plantilla) {
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));
    window.cargarAyuda?.();
  }

  window.Vistas.inicio = Object.freeze({ montar });
})();
