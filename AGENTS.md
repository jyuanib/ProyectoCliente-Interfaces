# AGENTS.md — Convenciones del proyecto

## Proyecto y pila

**LibreryPorts** es una aplicación web de biblioteca personal:

- **Frontend:** HTML5 + SCSS (Sass) + JavaScript vanilla. Sin frameworks.
- **Datos:** `db.json` servido por **json-server** (`npm run api`, `http://localhost:3000`).
- **Acceso:** simulado con `sessionStorage`; json-server no autentica ni autoriza, así que no es
  seguridad real (ver `README.md`).

## Idioma y método

- Se trabaja **en español**.
- **`metodo-dawfs` es obligatorio:** la persona decide, aprueba, revisa y explica cada trozo.
- **Nada se edita sin un `[PLAN]` aprobado.** Tras `[PREGUNTA]`, `[ALTERNATIVAS]` o `[PLAN]` se
  termina el turno y se espera respuesta; el silencio no es aprobación.
- Cada trozo se cierra con `[COMPROBACIÓN]`: ficheros tocados, motivo, recorrido del dato,
  comandos ejecutados, resultado y caso de error probado. Se cierra con una pregunta de defensa.
- Las decisiones con consecuencias se anotan en `DECISIONES.md`.

## Skills

Protocolo aprobado el 2026-12-14 (opción A, ver `DECISIONES.md` y `.opencode/skills/FUENTES.md`):

- **`metodo-dawfs`:** en toda consulta.
- **`secrets-scan`:** antes de cada commit y al tocar configuración.
- **`web-security-review`, `api-security-review`, `security-best-practices`:** automáticamente
  cuando el trozo toque auth, formularios, datos, red, dependencias o configuración, y siempre
  que la persona lo pida.

## Ramas

- **`main`:** rama estable; solo recibe fusiones revisadas desde `develop`.
- **`develop`:** rama de integración; **aquí se commitean los cambios antes de fusionarlos en
  `main`**.
- No se crean, cambian ni borran ramas sin autorización expresa.

## Commits y publicaciones

- **La IA no hace commits automáticamente.** Solo commitea cuando la persona lo pide de forma
  explícita e indica qué incluir.
- **La IA nunca commitea claves, secretos, tokens, contraseñas ni credenciales.** Si aparecen en
  el stage, se detiene, avisa y los excluye, aunque se lo pidan por error.
- **Nunca** se hace `push`, PR ni fusión sin autorización expresa.
- Antes de un commit autorizado: revisar `git status` y `git diff`, ejecutar `npx eslint js` y
  `npm run build`, pasar `secrets-scan` y comprobar que el stage no incluye ficheros ignorados ni
  coincidencias de secretos.
- Los mensajes de commit describen el cambio de forma clara y en español.

## Comandos

| Comando | Para qué |
|---|---|
| `npm install` | Instalar dependencias. |
| `npm run api` | Levantar json-server en `http://localhost:3000`. |
| `npm run dev` | Compilar Sass en modo vigilancia. |
| `npm run build` | Compilar `scss/main.scss` a `css/main.css` (comprimido). |
| `npx eslint js` | Revisar el JavaScript. |

La web se sirve con Live Server o con un servidor estático local; no se abre con `file://` porque
las peticiones a json-server necesitan HTTP.

## Estructura

- `index.html` (SPA de una sola página, enrutado por hash): `Inicio`, `Deseados`,
  `En posesión`, `En préstamo`, `Prestados`, `Tienda`, `Acceso`, `Perfil` y
  `Zona de lectura (#/lector/:id)`.
- `scss/` contiene los parciales; `css/main.css` es **generado** con `npm run build` y no se
  edita a mano.
- `js/` contiene la lógica (`almacen`, `menu`, `ui`, `sesion`, `contacto`, `registro`,
  `listado-libros`, `validacion`, `main`).
- `img/` guarda las portadas e imágenes; `db.json` es la fuente de datos; `ayuda.txt` alimenta la
  sección de ayuda.

## Seguridad

- Ningún secreto, credencial o token real en el repositorio. Los secretos reales, si algún día
  hacen falta, viven en un `.env` local **no versionado**; nunca en HTML, JS, `db.json` ni
  configuración.
- **La IA nunca commitea claves, secretos, tokens, contraseñas ni credenciales.** Si detecta uno
  en el stage, se detiene, avisa y lo excluye, aunque se lo pidan por error.
- El acceso simulado y json-server **no** protegen datos: cualquier necesidad real de
  autenticación o autorización debe resolverse en un servidor.
- `secrets-scan` se ejecuta antes de cada commit autorizado.
