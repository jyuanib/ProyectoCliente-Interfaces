(function () {
  const API_URL = "http://localhost:3000";

  async function solicitar(ruta, opciones = {}, permitirNoEncontrado = false) {
    let respuesta;

    try {
      respuesta = await fetch(`${API_URL}/${ruta}`, {
        ...opciones,
        headers: {
          "Content-Type": "application/json",
          ...opciones.headers
        }
      });
    } catch (error) {
      throw new Error(`No se pudo conectar con la API. Comprueba que json-server está iniciado. ${error.message}`);
    }

    if (permitirNoEncontrado && respuesta.status === 404) {
      return null;
    }

    if (!respuesta.ok) {
      const detalle = await respuesta.text();
      throw new Error(`Error de la API (${respuesta.status}): ${detalle || respuesta.statusText}`);
    }

    if (respuesta.status === 204) {
      return null;
    }

    return respuesta.json();
  }

  window.Almacen = Object.freeze({
    async obtenerTodos(coleccion) {
      const datos = await solicitar(coleccion);

      if (!Array.isArray(datos)) {
        throw new TypeError(`La colección "${coleccion}" no contiene una lista válida.`);
      }

      return datos;
    },

    obtenerPorId(coleccion, id) {
      return solicitar(`${coleccion}/${encodeURIComponent(id)}`, {}, true);
    },

    async crear(coleccion, dato) {
      const datos = { ...dato };
      delete datos.id;
      return solicitar(coleccion, {
        method: "POST",
        body: JSON.stringify(datos)
      });
    },

    actualizar(coleccion, id, dato) {
      return solicitar(`${coleccion}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(dato)
      }, true);
    },

    async borrar(coleccion, id) {
      const respuesta = await solicitar(
        `${coleccion}/${encodeURIComponent(id)}`,
        { method: "DELETE" },
        true
      );
      return respuesta !== null;
    }
  });
})();
