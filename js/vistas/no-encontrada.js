(() => {
  window.Vistas = window.Vistas || {};

  function montar(contenedor, contexto = {}) {
    const plantilla = document.querySelector("#vista-404");
    if (!plantilla) {
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));

    const ruta = contenedor.querySelector("#ruta-no-encontrada");
    if (ruta && contexto.ruta) {
      ruta.textContent = `#${contexto.ruta}`;
    }
  }

  window.Vistas["no-encontrada"] = Object.freeze({ montar });
})();
