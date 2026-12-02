# Actualización de datos

Ningún dato está escrito dentro de los componentes: todo sale de `data/`. Para actualizar una convocatoria no hay que tocar la interfaz.

## Cuando Pronabec publique la lista de IES elegibles 2027

1. Descarga la lista oficial (RJ) y actualiza `docs/investigacion/universidades.json` con `elegibilidad.estado: "confirmada"`, `convocatoria: "Beca 18-2027"`, la URL de la RJ y `carreras_elegibles` con el formato `CARRERA — SEDE (MODALIDAD); …`.
2. En `scripts/build-universidades.mjs` cambia `LISTA_2027_PUBLICADA = true`.
3. Ejecuta `npm run data:universidades` y `npm run validate:data`.
4. Actualiza el registro `ies-elegibles-2027` de `data/conocimiento/registros.json` (cambia `vigencia` a `vigente` y el contenido) y el hito `lista-ies-2027` del cronograma.
5. Ajusta las pruebas que verifican que la elegibilidad 2027 está pendiente (`tests/unit/core.test.ts`).

## Cuando salga una nueva convocatoria (por ejemplo, Beca 18-2028)

1. Copia `data/convocatorias/beca18-2027.json` como `beca18-2028.json` y actualiza todos los campos con las nuevas bases. Cada fecha lleva `estado_dato` (`confirmado`, `por-publicar`, `referencial`) y su URL.
2. Añade el id a `ConvocatoriaIdSchema` (`lib/validation/schemas.ts`) y a `convocatorias` en `lib/data/index.ts`; cambia `CONVOCATORIA_VIGENTE`.
3. Cambia la convocatoria anterior a `"estado": "finalizada"` y marca sus registros de conocimiento como `"vigencia": "historico"`.
4. Revisa las reglas de `lib/eligibility/engine.ts` (límites de edad, rendimiento, años de egreso) y sube `RULES_VERSION`.
5. Revisa el system prompt (`lib/ai/system-prompt.ts`) si cambian nombres de etapas y sube `SYSTEM_PROMPT_VERSION`.
6. Ejecuta `npm run validate:data`, `npm test`, `npm run build` y `npm run test:e2e`.

## Añadir o corregir un registro de conocimiento

Edita `data/conocimiento/registros.json`. Reglas:

- `id` único en minúsculas con guiones.
- `url` debe ser la fuente oficial exacta y `verificado` la fecha en que la revisaste.
- Si el dato no está confirmado, usa `vigencia: "pendiente"` y dilo en el texto.
- Añade `palabras_clave` y `preguntas` con las formas en que los estudiantes preguntan (incluida la jerga). Eso mejora la búsqueda en ambos modos.

## Calendario sugerido de revisión

- Semanal durante una convocatoria activa (cronograma, resoluciones de resultados, lista de IES).
- Mensual fuera de convocatoria (página de concursos de Pronabec, alternativas).
- Cada cambio queda en el historial de git con su fuente.
