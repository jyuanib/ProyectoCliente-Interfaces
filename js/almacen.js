(function () {
  const API_URL = "http://localhost:3000";

  window.Almacen = Object.freeze({
    async obtenerTodos(coleccion, parametros = {}) {
      const consulta = new URLSearchParams(parametros).toString();
      const url = `${API_URL}/${encodeURIComponent(coleccion)}${consulta ? `?${consulta}` : ""}`;
      const respuesta = await fetch(url, {
        method: "GET"
      });

      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar ${coleccion}.`);
      }

      const datos = await respuesta.json();
      if (!Array.isArray(datos)) {
        throw new TypeError(`La colección "${coleccion}" no contiene una lista válida.`);
      }

      return datos;
    },

    async obtenerPorId(coleccion, id) {
      const respuesta = await fetch(
        `${API_URL}/${encodeURIComponent(coleccion)}/${encodeURIComponent(id)}`,
        { method: "GET" }
      );

      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar el registro de ${coleccion}.`);
      }

      return respuesta.json();
    },

    async crear(coleccion, dato) {
      const datos = { ...dato };
      delete datos.id;

      const respuesta = await fetch(`${API_URL}/${encodeURIComponent(coleccion)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });

      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al crear un registro en ${coleccion}.`);
      }

      return respuesta.json();
    },

    async actualizar(coleccion, id, dato) {
      const registro = { ...dato, id };
      const respuesta = await fetch(
        `${API_URL}/${encodeURIComponent(coleccion)}/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(registro)
        }
      );

      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al actualizar un registro de ${coleccion}.`);
      }

      return respuesta.json();
    },

    async borrar(coleccion, id) {
      const respuesta = await fetch(
        `${API_URL}/${encodeURIComponent(coleccion)}/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al borrar un registro de ${coleccion}.`);
      }

      if (respuesta.status !== 204) {
        await respuesta.json();
      }

      return true;
    }
  });
})();
