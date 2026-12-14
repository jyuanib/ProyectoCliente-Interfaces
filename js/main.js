async function cargarAyuda() {
  const textoAyuda = document.querySelector("#texto-ayuda");

  if (!textoAyuda) {
    return;
  }

  textoAyuda.textContent = "Cargando ayuda...";

  try {
    const respuesta = await fetch("ayuda.txt", { method: "GET" });
    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al cargar la ayuda.`);
    }

    textoAyuda.textContent = await respuesta.text();
  } catch (error) {
    textoAyuda.textContent = `No se pudo cargar la ayuda. ${error.message}`;
  }
}

window.cargarAyuda = cargarAyuda;
