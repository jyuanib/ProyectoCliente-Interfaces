(function () {
  const CLAVE_SESION = "usuarioSesion";
  const UI = window.UI;
  const { elementos } = UI;
  const campos = [elementos.campoUsuarioAcceso, elementos.campoEmailAcceso];
  const camposTocados = new Set();
  let usuarioActual = leerSesionGuardada();

  function leerSesionGuardada() {
    const guardado = sessionStorage.getItem(CLAVE_SESION);
    if (guardado === null) {
      return null;
    }

    try {
      const usuario = JSON.parse(guardado);
      if (
        usuario &&
        typeof usuario === "object" &&
        usuario.id !== undefined &&
        typeof usuario.nombreUsuario === "string" &&
        typeof usuario.email === "string"
      ) {
        return {
          id: usuario.id,
          nombreUsuario: usuario.nombreUsuario,
          email: usuario.email
        };
      }
    } catch (error) {
      console.warn("No se pudo recuperar la sesión guardada.", error);
    }

    sessionStorage.removeItem(CLAVE_SESION);
    return null;
  }

  function mostrarErrorCampo(campo) {
    const mensaje = window.Validacion.validarCampo(campo);
    UI.mostrarErrorAcceso(campo, mensaje);
    return mensaje;
  }

  function validarFormulario() {
    const errores = campos.map((campo) => {
      camposTocados.add(campo);
      return { campo, mensaje: mostrarErrorCampo(campo) };
    });
    const primerError = errores.find(({ mensaje }) => mensaje);

    if (primerError) {
      primerError.campo.focus();
      return false;
    }

    return true;
  }

  function publicarCambioSesion() {
    UI.actualizarSesion(usuarioActual);
    window.dispatchEvent(new CustomEvent("sesion:cambio", { detail: usuarioActual }));
  }

  async function comprobarAcceso(evento) {
    evento.preventDefault();
    UI.mostrarEstadoAcceso("");

    if (!validarFormulario()) {
      return;
    }

    const nombreUsuario = elementos.campoUsuarioAcceso.value.trim();
    const email = elementos.campoEmailAcceso.value.trim();
    const boton = elementos.formularioAcceso.querySelector('button[type="submit"]');
    boton.disabled = true;
    UI.mostrarEstadoAcceso("Comprobando acceso...");

    try {
      const usuarios = await window.Almacen.obtenerTodos("usuarios", { nombreUsuario, email });
      if (usuarios.length === 0) {
        UI.mostrarEstadoAcceso("No se encontró un usuario con ese nombre y correo.");
        return;
      }

      const usuario = usuarios[0];
      usuarioActual = {
        id: usuario.id,
        nombreUsuario: usuario.nombreUsuario,
        email: usuario.email
      };
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuarioActual));
      camposTocados.clear();
      elementos.formularioAcceso.reset();
      campos.forEach((campo) => UI.mostrarErrorAcceso(campo, null));
      UI.mostrarEstadoAcceso(`Sesión iniciada como ${usuarioActual.nombreUsuario}.`);
      publicarCambioSesion();
    } catch (error) {
      UI.mostrarEstadoAcceso(`No se pudo comprobar el acceso. ${error.message}`);
    } finally {
      boton.disabled = false;
    }
  }

  function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    usuarioActual = null;
    camposTocados.clear();
    elementos.formularioAcceso.reset();
    campos.forEach((campo) => UI.mostrarErrorAcceso(campo, null));
    UI.mostrarEstadoAcceso("Sesión cerrada.");
    publicarCambioSesion();
    elementos.enlacePerfil.focus();
  }

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => {
      camposTocados.add(campo);
      mostrarErrorCampo(campo);
    });
    campo.addEventListener("input", () => {
      if (camposTocados.has(campo)) {
        mostrarErrorCampo(campo);
      }
    });
    UI.mostrarErrorAcceso(campo, null);
  });

  elementos.formularioAcceso.addEventListener("submit", comprobarAcceso);
  elementos.botonCerrarSesion.addEventListener("click", cerrarSesion);
  window.Sesion = Object.freeze({
    estaIniciada() {
      return usuarioActual !== null;
    },
    usuarioActual() {
      return usuarioActual ? { ...usuarioActual } : null;
    },
    iniciar(usuario) {
      sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
      usuarioActual = { ...usuario };
      camposTocados.clear();
      publicarCambioSesion();
    },
    cerrar: cerrarSesion
  });
  UI.actualizarSesion(usuarioActual);
})();
