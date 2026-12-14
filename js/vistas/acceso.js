(() => {
  window.Vistas = window.Vistas || {};

  function montar(contenedor) {
    const plantilla = document.querySelector("#vista-acceso");
    if (!plantilla) {
      return;
    }

    contenedor.replaceChildren(plantilla.content.cloneNode(true));

    const campo = contenedor.querySelector("#acceso-usuario-vista");
    const boton = contenedor.querySelector("#boton-entrar-vista");
    const estado = contenedor.querySelector("#estado-acceso-vista");
    const formulario = contenedor.querySelector("#formulario-acceso-vista");

    function anunciar(texto) {
      if (estado) {
        estado.textContent = "";
        window.requestAnimationFrame(() => {
          estado.textContent = texto;
        });
      }
    }

    function destinoPendiente() {
      const guardado = sessionStorage.getItem("destino-pendiente");
      sessionStorage.removeItem("destino-pendiente");
      return guardado || null;
    }

    function navegarDestino() {
      const destino = destinoPendiente();
      if (destino) {
        window.location.hash = destino.startsWith("#") ? destino : `#${destino}`;
      } else {
        window.location.hash = "#/perfil";
      }
    }

    function entrar() {
      const valor = (campo && campo.value ? campo.value.trim() : "");
      if (!valor) {
        anunciar("Escribe tu usuario o correo para continuar.");
        if (campo) campo.focus();
        return;
      }

      const usuario = {
        id: Date.now(),
        nombreUsuario: valor,
        email: valor.includes("@") ? valor : `${valor}@ejemplo.local`
      };

      if (window.Sesion) {
        window.Sesion.iniciar(usuario);
      } else {
        sessionStorage.setItem("usuarioSesion", JSON.stringify(usuario));
        window.dispatchEvent(new CustomEvent("sesion:cambio", { detail: usuario }));
      }

      anunciar(`Sesión iniciada como ${usuario.nombreUsuario}.`);
      navegarDestino();
    }

    if (boton) {
      boton.addEventListener("click", entrar);
    }
    if (formulario) {
      formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        entrar();
      });
    }

    if (campo) {
      campo.focus();
    }
  }

  function desmontar() {
    /* no hay listeners globales que retirar */
  }

  window.Vistas.acceso = Object.freeze({ montar, desmontar });
})();
