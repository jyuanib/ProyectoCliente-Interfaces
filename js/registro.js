(function () {
  const NOMBRE_COLECCION = "usuarios";
  const EDAD_MINIMA = 13;
  const UI = window.UI;
  const { elementos } = UI;
  const {
    campoUsuario,
    campoEmailRegistro,
    campoContrasenaRegistro,
    campoRepetirContrasena,
    campoFechaNacimiento,
    campoAceptaCondiciones
  } = elementos;
  const campos = [
    campoUsuario,
    campoEmailRegistro,
    campoContrasenaRegistro,
    campoRepetirContrasena,
    campoFechaNacimiento,
    campoAceptaCondiciones
  ];
  const camposTocados = new Set();
  let usuarioEnEdicion;

  function obtenerError(campo) {
    const errorCampo = window.Validacion.validarCampo(campo);
    if (errorCampo) {
      return errorCampo;
    }

    if (campo === campoFechaNacimiento && campo.value) {
      return window.Validacion.validarEdadMinima(campo.value, EDAD_MINIMA);
    }

    if (campo === campoContrasenaRegistro) {
      return window.Validacion.validarContrasena(campo.value);
    }

    if (
      campo === campoRepetirContrasena &&
      campo.value !== campoContrasenaRegistro.value
    ) {
      return "Las contraseñas no coinciden.";
    }

    return null;
  }

  function validarYMostrarCampo(campo) {
    const mensaje = obtenerError(campo);
    UI.mostrarErrorRegistro(campo, mensaje);
    return mensaje;
  }

  function validarFormulario() {
    const errores = campos.map((campo) => {
      camposTocados.add(campo);
      return { campo, mensaje: validarYMostrarCampo(campo) };
    });
    const primerError = errores.find(({ mensaje }) => mensaje);

    if (primerError) {
      primerError.campo.focus();
      return false;
    }

    return true;
  }

  async function renderizarUsuarios() {
    UI.mostrarEstadoRegistro("Cargando usuarios...");
    elementos.listaUsuarios.textContent = "";
    const usuarios = await window.Almacen.obtenerTodos(NOMBRE_COLECCION);
    UI.renderizarUsuarios(usuarios);
    UI.limpiarEstadoRegistro();
  }

  function reiniciarFormulario() {
    usuarioEnEdicion = undefined;
    camposTocados.clear();
    UI.limpiarFormularioRegistro();
    UI.actualizarModoRegistro(false);
  }

  async function iniciarEdicion(id) {
    let usuario;
    UI.mostrarEstadoRegistro("Cargando usuario...");
    try {
      usuario = await window.Almacen.obtenerPorId(NOMBRE_COLECCION, id);
    } catch (error) {
      UI.mostrarEstadoRegistro(`No se pudo cargar el usuario. ${error.message}`);
      return;
    }

    if (!usuario) {
      UI.mostrarEstadoRegistro("No se encontró el usuario que quieres editar.");
      return;
    }

    usuarioEnEdicion = id;
    camposTocados.clear();
    UI.limpiarFormularioRegistro();
    UI.rellenarFormularioRegistro(usuario);
    UI.actualizarModoRegistro(true);
    UI.limpiarEstadoRegistro();
    campoUsuario.focus();
  }

  async function guardarUsuario(evento) {
    evento.preventDefault();
    UI.limpiarEstadoRegistro();

    if (!validarFormulario()) {
      return;
    }

    UI.mostrarEstadoRegistro("Guardando usuario...");
    const datosFormulario = UI.leerFormularioRegistro();
    const estabaEditando = usuarioEnEdicion !== undefined;
    const datosUsuario = {
      nombreUsuario: datosFormulario.nombreUsuario.trim(),
      email: datosFormulario.email.trim(),
      fechaNacimiento: new Date(`${datosFormulario.fechaNacimiento}T00:00:00Z`).toISOString().slice(0, 10),
      aceptaCondiciones: Boolean(datosFormulario.aceptaCondiciones)
    };

    try {
      if (usuarioEnEdicion === undefined) {
        await window.Almacen.crear(NOMBRE_COLECCION, datosUsuario);
      } else {
        const usuarioActualizado = await window.Almacen.actualizar(
          NOMBRE_COLECCION,
          usuarioEnEdicion,
          datosUsuario
        );
        if (!usuarioActualizado) {
          UI.mostrarEstadoRegistro("No se encontró el usuario que quieres actualizar.");
          return;
        }
      }
    } catch (error) {
      UI.mostrarEstadoRegistro(`No se pudo guardar el usuario. ${error.message}`);
      return;
    }

    reiniciarFormulario();
    try {
      await renderizarUsuarios();
      UI.mostrarEstadoRegistro(
        estabaEditando ? "Usuario actualizado correctamente." : "Usuario registrado correctamente."
      );
    } catch (error) {
      UI.renderizarUsuarios([]);
      UI.mostrarEstadoRegistro(`El usuario se guardó, pero no se pudo actualizar la lista. ${error.message}`);
    }
  }

  async function gestionarAccionUsuario(evento) {
    const boton = evento.target.closest("button[data-accion][data-id]");
    if (!boton) {
      return;
    }

    if (boton.dataset.accion === "editar") {
      await iniciarEdicion(boton.dataset.id);
      return;
    }

    if (boton.dataset.accion === "borrar") {
      if (!window.confirm("¿Seguro que quieres borrar este usuario?")) {
        return;
      }

      UI.mostrarEstadoRegistro("Borrando usuario...");
      let eliminado;
      try {
        eliminado = await window.Almacen.borrar(NOMBRE_COLECCION, boton.dataset.id);
      } catch (error) {
        UI.mostrarEstadoRegistro(`No se pudo borrar el usuario. ${error.message}`);
        return;
      }

      if (!eliminado) {
        UI.mostrarEstadoRegistro("No se encontró el usuario que quieres borrar.");
        return;
      }

      if (usuarioEnEdicion === boton.dataset.id) {
        reiniciarFormulario();
      }
      try {
        await renderizarUsuarios();
        UI.mostrarEstadoRegistro("Usuario borrado correctamente.");
      } catch (error) {
        UI.renderizarUsuarios([]);
        UI.mostrarEstadoRegistro(`El usuario se borró, pero no se pudo actualizar la lista. ${error.message}`);
      }
    }
  }

  function fechaLocalActual() {
    const hoy = new Date();
    return `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  }

  async function cargarUsuariosIniciales() {
    try {
      await renderizarUsuarios();
    } catch (error) {
      UI.renderizarUsuarios([]);
      UI.mostrarEstadoRegistro(`No se pudieron cargar los usuarios. ${error.message}`);
    }
  }

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => {
      camposTocados.add(campo);
      validarYMostrarCampo(campo);
    });
    campo.addEventListener("input", () => {
      if (camposTocados.has(campo)) {
        validarYMostrarCampo(campo);
      }

      if (campo === campoContrasenaRegistro && camposTocados.has(campoRepetirContrasena)) {
        validarYMostrarCampo(campoRepetirContrasena);
      }
    });
    campo.addEventListener("change", () => {
      if (camposTocados.has(campo)) {
        validarYMostrarCampo(campo);
      }
    });
    UI.mostrarErrorRegistro(campo, null);
  });

  elementos.formularioRegistro.addEventListener("submit", guardarUsuario);
  elementos.botonCancelarEdicion.addEventListener("click", () => {
    reiniciarFormulario();
    UI.mostrarEstadoRegistro("Edición cancelada.");
  });
  elementos.listaUsuarios.addEventListener("click", gestionarAccionUsuario);

  UI.establecerFechaMaximaRegistro(fechaLocalActual());
  UI.mostrarEdadMinimaRegistro(EDAD_MINIMA);
  UI.actualizarModoRegistro(false);
  cargarUsuariosIniciales();
})();
