# FUENTES.md — Procedencia de las skills del proyecto

Documentación permanente del origen de las *skills* de OpenCode instaladas en este proyecto.
El proyecto es **LibreryPorts**, una aplicación web de biblioteca personal hecha con **HTML5,
SCSS (Sass) y JavaScript vanilla**; los datos viven en **`db.json`** y se sirven con
**json-server** (`npm run api`, `http://localhost:3000`). No hay backend propio: el acceso es
**simulado** con `sessionStorage` y json-server no autentica ni autoriza peticiones
(ver `README.md`).

Hay **5 skills** instaladas en `.opencode/skills/`: `metodo-dawfs`, `security-best-practices`,
`api-security-review`, `web-security-review` y `secrets-scan`. Este fichero no es una skill.

**Protocolo de activación:** el estudio aprobó la opción A el 2026-12-14 (ver `DECISIONES.md`):
`metodo-dawfs` en toda consulta; `secrets-scan` antes de cada commit y al tocar configuración;
las tres skills de seguridad restantes se activan automáticamente cuando el trozo toque auth,
formularios, datos, red, dependencias o configuración, y siempre que se pidan.

---

## 1. `metodo-dawfs`

- **Ruta local:** `.opencode/skills/metodo-dawfs/`
  (`SKILL.md`, `NOTICE.md`).
- **Origen (URL del repositorio):**
  `https://github.com/IES-Rafael-Alberti/DAWFS-26-27`, ruta `skills/metodo-dawfs`.
- **Versión / commit upstream:** la skill no declara campo `version`; no se indica commit upstream
  en el fichero. **Método obligatorio de DAWFS**, redactado para el módulo.
  Inspiraciones registradas en `SKILL.md`/`NOTICE.md` (no es copia literal):
  - `grilling` y `to-tickets` de **Matt Pocock**, **MIT**, `Copyright (c) 2026 Matt Pocock`,
    `https://github.com/mattpocock/skills` (`skills/productivity/grilling`,
    `skills/engineering/to-tickets`);
  - skill didáctica `testing` de **Marea Code**, **MIT**.
- **Licencia:** **MIT** (`license: MIT`). `NOTICE.md` reproduce el aviso MIT completo de Matt
  Pocock y las atribuciones MIT (Matt Pocock + Marea Code); señala que el aviso original se
  conserva en `base/LICENSE-mattpocock` del repositorio origen. Conservar copyright + permiso en
  copias.
- **Motivo de elección para LibreryPorts:** es el **método de trabajo obligatorio** del estudio
  (DAWFS) para diseñar, implementar, dividir trabajo en issues o depurar. Garantiza que **la
  persona decide, aprueba, revisa y explica** cada trozo; **nada se edita sin `[PLAN]`
  aprobado**; flujo `[PREGUNTA]` → `[ALTERNATIVAS]` → `[PLAN]` → `[COMPROBACIÓN]`; exige
  comprobaciones en los proyectos afectados (aquí `npm run build` y `npx eslint js`), prueba el
  **caso de error**; constancia en `DECISIONES.md`; habla **español**. Es independiente de la
  pila técnica y complementa las skills de seguridad; no las sustituye.

## 2. `security-best-practices`

- **Ruta local:** `.opencode/skills/security-best-practices/`
  (`SKILL.md`, `LICENSE.txt`, `agents/openai.yaml`, `references/` con 10 referencias
  JS/TS/JavaScript/Go/Python).
- **Origen (URL del repositorio):** `https://github.com/openai/skills` («Skills Catalog for
  Codex»), ruta `skills/.curated/security-best-practices`, rama `main`. Incluye
  `agents/openai.yaml`. Nota upstream: repositorio `openai/skills` marcado **deprecated**;
  ejemplos actuales en `https://github.com/openai/plugins`.
- **Versión / commit upstream:** sin campo `version`; `main`; commit
  **`49f948faa9258a0c61caceaf225e179651397431`**; `SKILL.md` + `LICENSE.txt` locales coinciden
  con `main`.
- **Licencia:** **Apache-2.0**; texto completo en `LICENSE.txt` incluido; sin `NOTICE` adicional;
  conservar avisos; marcar cambios si se redistribuye modificado.
- **Motivo de elección para LibreryPorts:** el frontend es **JavaScript vanilla**; aplica la
  referencia general `references/javascript-general-web-frontend-security.md` y las de
  JavaScript/TypeScript que encajen. Sirve para escribir código **secure-by-default** y detectar
  riesgos en formularios (contacto, registro, acceso), manipulación del DOM y consumo de la API.
  Las referencias de React, Express, Next.js, Vue, jQuery, Go y Python no aplican aquí. Según su
  definición **solo se activa si se piden** buenas prácticas, revisión/informe de seguridad o
  código seguro por defecto; el protocolo del proyecto la activa además en trozos que toquen
  auth, formularios, datos, red, dependencias o configuración. Origen **Codex**
  (`agents/openai.yaml`), usable como instrucciones en **OpenCode**; no implica ejecutar Codex.
  Respeta instrucciones del proyecto y permite *overrides*; sigue el flujo de
  git/testing del proyecto (`metodo-dawfs`). Informe opcional
  `security_best_practices_report.md`.

## 3. `api-security-review`

- **Ruta local:** `.opencode/skills/api-security-review/`
  (`SKILL.md`, `plays/api-security-review.md`, `templates/finding.md`).
- **Origen (URL del repositorio):**
  `https://github.com/OWASP/secure-agent-playbook` («OWASP Secure Agent Playbook», proyecto
  **oficial de la OWASP Foundation**), ruta `plugins/code-security-skills/skills/api-security-review`;
  los ficheros `plays/` y `templates/finding.md` provienen del mismo plugin
  (`plugins/code-security-skills/plays/` y `plugins/code-security-skills/templates/`) y se copian
  dentro de la skill para que sea autosuficiente. Rama `main`; también distribuida en
  `skills.sh` como `owasp/secure-agent-playbook/api-security-review`; instalada con `degit`.
- **Versión / commit upstream:** sin campo `version` en el frontmatter; `main`; commit
  **`65d4efd2cd0b081d52101e9708792b944e4ddebb`**; `SKILL.md` local coincide con `main`.
- **Licencia:** **CC-BY-4.0** (`license: CC-BY-4.0`; `LICENSE.md` del repositorio,
  *SPDX-License-Identifier: CC-BY-4.0*); atribución a la OWASP Foundation; compartir/adaptar
  citando la fuente.
- **Motivo de elección para LibreryPorts:** el proyecto **no tiene API propia**; consume la API
  REST de **json-server** mediante `fetch` (`js/almacen.js`). La skill se usa para revisar ese
  consumo contra el **OWASP API Security Top 10 (2023)** —manipulación de recursos, *mass
  assignment* al enviar usuarios/mensajes, consumo de recursos y errores filtrados— y para dejar
  claro qué **no** cubre json-server (no autentica, no autoriza y no debe usarse como seguridad
  real, tal como advierte el README). Complementa a `security-best-practices` con la vista de
  riesgos por petición; no sustituye al método de trabajo (`metodo-dawfs`).

## 4. `web-security-review`

- **Ruta local:** `.opencode/skills/web-security-review/`
  (`SKILL.md`, `plays/owasp-top10-web-review.md`, `templates/finding.md`).
- **Origen (URL del repositorio):**
  `https://github.com/OWASP/secure-agent-playbook`, ruta
  `plugins/code-security-skills/skills/web-security-review`; `plays/` y `templates/finding.md`
  del mismo plugin, copiados dentro de la skill para que sea autosuficiente. Rama `main`;
  distribuida en `skills.sh` como `owasp/secure-agent-playbook/web-security-review`; instalada
  con `degit`.
- **Versión / commit upstream:** sin campo `version` en el frontmatter; `main`; commit
  **`65d4efd2cd0b081d52101e9708792b944e4ddebb`**; `SKILL.md` local coincide con `main`.
- **Licencia:** **CC-BY-4.0** (`license: CC-BY-4.0`; `LICENSE.md` del repositorio); atribución a
  la OWASP Foundation; compartir/adaptar citando la fuente.
- **Motivo de elección para LibreryPorts:** revisar la aplicación web completa (HTML + SCSS +
  JavaScript vanilla) contra el **OWASP Top 10 (2021)**: control de acceso roto en la interfaz,
  fallos criptográficos, inyección (incluida la construcción de DOM y de URLs), configuración
  incorrecta y validación de entradas. El análisis por framework se limita a lo detectado: no
  hay React ni Express. Junto con `api-security-review` cubre la revisión de seguridad de los
  trozos que toquen datos o formularios; no solapa con `security-best-practices` (código seguro
  por defecto).

## 5. `secrets-scan`

- **Ruta local:** `.opencode/skills/secrets-scan/`
  (`SKILL.md`, `plays/secrets-scan.md`, `templates/finding.md`).
- **Origen (URL del repositorio):**
  `https://github.com/OWASP/secure-agent-playbook`, ruta
  `plugins/code-security-skills/skills/secrets-scan`; `plays/` y `templates/finding.md` del mismo
  plugin, copiados dentro de la skill para que sea autosuficiente. Rama `main`; distribuida en
  `skills.sh` como `owasp/secure-agent-playbook/secrets-scan`; instalada con `degit`.
- **Versión / commit upstream:** sin campo `version` en el frontmatter; `main`; commit
  **`65d4efd2cd0b081d52101e9708792b944e4ddebb`**; `SKILL.md` local coincide con `main`.
- **Licencia:** **CC-BY-4.0** (`license: CC-BY-4.0`; `LICENSE.md` del repositorio); atribución a
  la OWASP Foundation; compartir/adaptar citando la fuente.
- **Motivo de elección para LibreryPorts:** detectar **secretos hardcodeados** (CWE-798) antes
  de commit/merge: claves, tokens, contraseñas o credenciales en HTML, JS, `db.json`,
  `package.json` y ficheros de configuración. En este proyecto no debería existir ninguna
  credencial real (json-server es local y el acceso es simulado), así que cualquier hallazgo
  sería un error a corregir. Cubre además controles preventivos (`.gitignore`, hooks de
  pre-commit, escaneo en CI) y se ejecuta antes de cada commit según el protocolo del proyecto.

---

## Nota sobre `mongodb-schema-design`

Una versión anterior de este fichero documentaba una sexta skill, `mongodb-schema-design`
(origen `https://github.com/mongodb/agent-skills`, licencia Apache-2.0), pensada para un proyecto
MERN con MongoDB. **No está instalada** en `.opencode/skills/` y **no aplica** a LibreryPorts,
que no usa MongoDB: sus datos están en `db.json` servidos por json-server.
