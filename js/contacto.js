(function () {
  const NOMBRE_COLECCION = "mensajes";
  const CLAVE_CONTACTO_RECORDADO = "contactoRecordado";
  const UI = window.UI;
  const { elementos } = UI;
  const { campoNombre, campoEmail, campoTelefono, campoMotivo, campoMensaje, preferirLlamada } = elementos;
  const campos = [campoNombre, campoEmail, campoTelefono, campoMotivo, campoMensaje];
  const camposTocados = new Set();

  function obtenerError(campo) {
    const errorNativo = window.Validacion.validarCampo(campo);
    if (errorNativo) {
      return errorNativo;
    }

    if (campo === campoTelefono) {
      return window.Validacion.validarTelefono(campo.value);
    }

    return null;
  }

  function validarYMostrarCampo(campo) {
    const mensaje = obtenerError(campo);
    UI.mostrarError(campo, mensaje);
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

  function actualizarRequisitoTelefono() {
    UI.actualizarRequisitoTelefono(preferirLlamada.checked);
    if (camposTocados.has(campoTelefono)) {
      validarYMostrarCampo(campoTelefono);
    } else {
      UI.mostrarError(campoTelefono, null);
    }
  }

  async function mostrarMensajes() {
    UI.mostrarEstadoEnvio("Cargando mensajes...");
    elementos.listaMensajes.textContent = "";
    const mensajes = await window.Almacen.obtenerTodos(NOMBRE_COLECCION);
    UI.renderizarMensajes(mensajes);
    UI.limpiarEstadoEnvio();
  }

  function guardarContactoRecordado(nombre, email, telefono) {
    const datos = { nombre, email};
    if (telefono !== "" && window.Validacion.validarTelefono(telefono) === null){
      datos.telefono = telefono;
    }
    localStorage.setItem('contactorecordado', JSON.stringify(datos));
  }

  function rellenarContactoRecordado() {
    const datosGuardados = localStorage.getItem(CLAVE_CONTACTO_RECORDADO);

    if (datosGuardados === null) {
      return;
    }

    let datos;
    try {
      datos = JSON.parse(datosGuardados);
    } catch (error) {
      console.warn("No se pudieron recuperar los datos de contacto guardados.", error);
      localStorage.removeItem(CLAVE_CONTACTO_RECORDADO);
      return;
    }

    if (
      datos === null ||
      typeof datos !== "object" ||
      Array.isArray(datos) ||
      typeof datos.nombre !== "string" ||
      typeof datos.email !== "string" ||
      (datos.telefono !== undefined && typeof datos.telefono !== "string")

    ) {
      console.warn("Los datos de contacto guardados no tienen un formato válido.");
      localStorage.removeItem(CLAVE_CONTACTO_RECORDADO);
      return;
    }

    const telefonoValido = 
    typeof datos.telefono === "string" &&
    datos.telefono !== "" &&
    window.Validacion.validarTelefono(datos.telefono) === null
      ? datos.telefono
      : "";

    UI.rellenarContactoRecordado(datos.nombre, datos.email, telefonoValido);
  }

  async function cargarMensajesIniciales() {
    try {
      await mostrarMensajes();
    } catch (error) {
      UI.renderizarMensajes([]);
      UI.mostrarEstadoEnvio(`No se pudieron cargar los mensajes. ${error.message}`);
    }
  }

  elementos.formularioContacto.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    UI.limpiarEstadoEnvio();

    if (!validarFormulario()) {
      return;
    }

    UI.mostrarEstadoEnvio("Guardando mensaje...");
    const datosFormulario = UI.leerFormularioContacto();
    const mensaje = {
      nombre: datosFormulario.nombre.trim(),
      email: datosFormulario.email.trim(),
      telefono: datosFormulario.telefono.trim(),
      prefieroLlamada: datosFormulario.prefieroLlamada,
      motivo: datosFormulario.motivo,
      texto: datosFormulario.texto.trim(),
      fecha: new Date().toISOString()
    };

    try {
      await window.Almacen.crear(NOMBRE_COLECCION, mensaje);
    } catch (error) {
      UI.mostrarEstadoEnvio(`No se pudo enviar el mensaje. ${error.message}`);
      return;
    }

    guardarContactoRecordado(mensaje.nombre, mensaje.email, mensaje.telefono);
    UI.limpiarFormularioContacto();
    camposTocados.clear();
    rellenarContactoRecordado();
    UI.actualizarContadorMensaje();
    actualizarRequisitoTelefono();
    campos.forEach((campo) => UI.mostrarError(campo, null));
    try {
      await mostrarMensajes();
      UI.mostrarEstadoEnvio("Tu mensaje se ha enviado correctamente.");
    } catch (error) {
      UI.renderizarMensajes([]);
      UI.mostrarEstadoEnvio(`El mensaje se envió, pero no se pudo actualizar la lista. ${error.message}`);
    }
  });

  campos.forEach((campo) => {
    campo.addEventListener("blur", () => {
      camposTocados.add(campo);
      validarYMostrarCampo(campo);
    });
    campo.addEventListener("input", () => {
      if (camposTocados.has(campo)) {
        validarYMostrarCampo(campo);
      }
    });
    UI.mostrarError(campo, null);

    campoTelefono.addEventListener("blur", () => {
      const telefono = campoTelefono.value.trim();

      if (window.Validacion.validarTelefono(telefono) === null){
        guardarContactoRecordado(
          campoNombre.value.trim(),
          campoEmail.value.trim(),
          telefono
        );
      }else{
        UI.mostrarError(campoTelefono, "Teléfono no válido");
      }
    })
  });

  preferirLlamada.addEventListener("change", actualizarRequisitoTelefono);
  campoMensaje.addEventListener("input", () => {
    UI.actualizarContadorMensaje();
    if (camposTocados.has(campoMensaje)) {
      validarYMostrarCampo(campoMensaje);
    }
  });

  elementos.listaMensajes.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("button[data-id]");
    if (!boton) {
      return;
    }

    if (!window.Sesion.estaIniciada()) {
      UI.mostrarEstadoEnvio("Inicia sesión para borrar mensajes.");
      return;
    }

    UI.mostrarEstadoEnvio("Borrando mensaje...");
    let eliminado;
    try {
      eliminado = await window.Almacen.borrar(NOMBRE_COLECCION, boton.dataset.id);
    } catch (error) {
      UI.mostrarEstadoEnvio(`No se pudo borrar el mensaje. ${error.message}`);
      return;
    }

    if (!eliminado) {
      UI.mostrarEstadoEnvio("No se encontró el mensaje que quieres borrar.");
      return;
    }

    try {
      await mostrarMensajes();
      UI.mostrarEstadoEnvio("Mensaje borrado correctamente.");
    } catch (error) {
      UI.renderizarMensajes([]);
      UI.mostrarEstadoEnvio(`El mensaje se borró, pero no se pudo actualizar la lista. ${error.message}`);
    }
  });

  window.addEventListener("sesion:cambio", async () => {
    try {
      await mostrarMensajes();
    } catch (error) {
      UI.renderizarMensajes([]);
      UI.mostrarEstadoEnvio(`No se pudo actualizar la lista de mensajes. ${error.message}`);
    }
  });

  rellenarContactoRecordado();
  UI.actualizarContadorMensaje();
  actualizarRequisitoTelefono();
  cargarMensajesIniciales();
})();
