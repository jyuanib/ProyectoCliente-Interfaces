(() => {
  window.Vistas = window.Vistas || {};

  function montar(contenedor) {
    const plantilla = document.querySelector("#vista-perfil");
    if (!plantilla) {
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));

    const datos = contenedor.querySelector("#perfil-datos");
    const botonCerrar = contenedor.querySelector("#boton-cerrar-sesion-perfil");

    const usuario = window.Sesion ? window.Sesion.usuarioActual() : null;

    if (datos) {
      if (usuario) {
        datos.textContent = `Usuario: ${usuario.nombreUsuario}\nCorreo: ${usuario.email}`;
      } else {
        datos.textContent = "No hay sesión iniciada.";
      }
    }

    if (botonCerrar) {
      botonCerrar.addEventListener("click", () => {
        if (window.Sesion) {
          window.Sesion.cerrar();
        } else {
          sessionStorage.removeItem("usuarioSesion");
          window.dispatchEvent(new CustomEvent("sesion:cambio", { detail: null }));
        }
        window.location.hash = "#/";
      });
    }
  }

  function desmontar() {
    /* no hay listeners globales que retirar */
  }

  window.Vistas.perfil = Object.freeze({ montar, desmontar });
})();
