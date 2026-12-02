# Arquitectura de BecaGuía

## Visión general

```text
Navegador (React, Next.js App Router)
 ├─ Páginas estáticas/ISR: inicio, requisitos, cronograma, directorio, fichas, etc.
 ├─ Componentes cliente: chat, evaluador, buscador, comparador, ruta, preparación
 └─ localStorage: historial del chat, ruta, progreso, comparador, tema (nada sensible)
        │  POST /api/chat (NDJSON en streaming)   POST /api/eligibility   GET /api/universities
        ▼
Servidor Next.js (Node)
 ├─ lib/security     validación, sanitización, redacción de datos personales, prompt injection, rate limit, logs sin contenido
 ├─ lib/retrieval    normalización (jerga, tildes, errores), BM25 por campos, entidades (universidad, carrera, distrito, edad, egreso), contexto conversacional
 ├─ lib/eligibility  motor de reglas determinista y versionado (beca18-2027@2026-12-01)
 ├─ lib/ai           grounding (bloques verificados + fuentes), modo local, cliente Gemini con streaming SSE y respaldo
 ├─ lib/data         carga y valida con Zod todos los JSON de data/
 └─ data/            convocatorias, conocimiento, universidades, oportunidades, fuentes, preparación
```

## Flujo de una consulta al chat (RAG)

1. **Recibir** la consulta (`app/api/chat/route.ts`): rate limit por IP, límite de tamaño, validación Zod (máx. 1 200 caracteres por mensaje, 30 mensajes).
2. **Sanitizar**: se quitan caracteres de control y se redactan DNI, teléfonos, correos, tarjetas y contraseñas (`redactPersonalData`).
3. **Identificar intención y entidades** (`lib/retrieval/index.ts`): saludo, fuera de dominio, universidad, carrera, distrito, edad, año de egreso o consulta general. Las preguntas de seguimiento («¿y en la UPCH?») heredan entidades de los mensajes previos.
4. **Determinar la convocatoria**: la vigente es Beca 18-2027; los registros 2026 llevan `vigencia: "historico"` y se etiquetan como tales.
5. **Recuperar** registros con BM25 ponderado (título ×2, palabras clave ×3, preguntas ×2, contenido ×1).
6. **Aplicar reglas deterministas**: límites de edad, año de egreso, búsqueda de carreras y universidades, estado del cronograma según la fecha de Lima.
7. **Construir el contexto** (`lib/ai/grounding.ts`): bloques numerados con fuente y fecha de verificación, dentro de `<datos_verificados>`, marcados como datos y no instrucciones.
8. **Generar**: modo inteligente (Gemini, streaming) o modo local (composición directa de los bloques).
9. **Incorporar fuentes**: el evento `meta` lleva la lista de fuentes que la interfaz muestra bajo la respuesta.
10. **Validar y mostrar**: el cliente lee eventos NDJSON (`meta`, `delta`, `done`, `error`) y renderiza Markdown seguro (sin HTML, sin imágenes).

Si el proveedor falla antes de emitir texto, se prueba el modelo de respaldo; si también falla, la misma petición se responde en **modo local** con un aviso.

## Decisiones técnicas

| Decisión | Motivo |
|---|---|
| Next.js 16 + TypeScript + Tailwind 4 | Un solo proyecto para interfaz y API; páginas estáticas rápidas en teléfonos económicos. |
| Sin shadcn/ui | Los componentes necesarios son pocos; se evitó una dependencia y su estilo de plantilla. |
| Cliente Gemini con `fetch` en vez de SDK | Una sola llamada REST con SSE; menos dependencias, control total del streaming y del respaldo. |
| BM25 en memoria en vez de base vectorial | 39 registros y 37 universidades: la búsqueda léxica con normalización y sinónimos es suficiente, gratuita y explicable. |
| JSON versionado en `data/` | Fácil de revisar y actualizar sin base de datos; cada registro tiene URL y fecha de verificación. |
| Motor de elegibilidad separado del modelo | Los resultados no dependen de la IA y se pueden probar. Nunca produce porcentajes. |
| Protocolo NDJSON propio | Más simple que un SDK de streaming; permite enviar fuentes y avisos antes del texto. |

## Estructura del repositorio

```text
app/            rutas (páginas) y API (chat, eligibility, universities)
components/     chat, layout, universities, eligibility, route, prep, ui
data/           convocatorias, conocimiento, universidades, oportunidades, fuentes, preparacion
lib/            ai, retrieval, eligibility, security, validation, data, preparacion
scripts/        build-universidades.mjs, validate-data.mts, smoke-chat.mjs
tests/          unit, integration (Vitest) y e2e (Playwright)
docs/           documentación e investigación de origen (docs/investigacion)
```
