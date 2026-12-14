# Decisiones

Registro de las decisiones con consecuencias del proyecto. Cada entrada conserva lo decidido,
quién lo eligió y la ayuda de la IA.

2026-12-14 · sin issue · Protocolo de skills del proyecto
El estudio eligió activar las skills por contexto (opción A): `metodo-dawfs` en toda consulta;
`secrets-scan` antes de cada commit y al tocar configuración; `web-security-review`,
`api-security-review` y `security-best-practices` automáticamente cuando el trozo toque auth,
formularios, datos, red, dependencias o configuración, y siempre que se pidan. Descartó revisar
las cuatro skills de seguridad en cada consulta por el ruido y el coste frente al método de
trozos pequeños.
Ayuda de la IA: comprobó que las 5 skills ya están instaladas en `.opencode/skills/` y contrastó
sus disparadores declarados.

2026-12-14 · sin issue · Ramas y commits
El estudio fijó `develop` como rama de integración: los cambios se commitean ahí antes de
fusionarlos en `main`, que solo recibe fusiones revisadas. La IA no commitea automáticamente;
solo cuando se le pide explícitamente, y nunca hace push, PR ni merge sin autorización. Antes de
commitear, las comprobaciones del proyecto (`npx eslint js` y `npm run build`) deben pasar sin
ningún error.
Ayuda de la IA: comprobó que solo existía `main` y dejó la convención en `AGENTS.md`.
