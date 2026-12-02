# BecaGuía – Tu futuro empieza aquí

Tutor virtual gratuito que orienta a jóvenes peruanos sobre **Beca 18** y el acceso a la universidad en **Lima Metropolitana**. Proyecto universitario alineado con el ODS 4 (Educación de Calidad).

> BecaGuía no es Pronabec ni una entidad del Estado, no adjudica becas y su orientación no es oficial.

**Sitio público:** https://becaguia.vercel.app (modo local; código QR en `docs/qr/`).

## Funcionalidades

- **Tutor virtual** (`/chat`) con dos modos reales:
  - *Inteligente*: Google Gemini responde con streaming usando solo datos verificados (RAG), con fuentes numeradas.
  - *Local*: sin API ni costo; buscador BM25, reglas e información verificada. Se activa solo si falla el proveedor.
  - Entiende jerga, errores ortográficos y preguntas de seguimiento; historial local, copiar, valorar, reintentar, nueva conversación, borrar historial.
- **Evaluador orientativo** de requisitos con reglas versionadas (5 resultados posibles, sin porcentajes).
- **Directorio** de 37 universidades de Lima con filtros, fichas y **comparador** de hasta tres.
- **Mi ruta**: 12 pasos con tareas, fechas, recursos y progreso guardado en el dispositivo.
- **Cronograma** por convocatoria, **preparación** (ejercicios verificados, simulacro, plan semanal), **alternativas**, **preguntas frecuentes**, **fuentes**, privacidad y modo claro/oscuro.

## Inicio rápido

Requisitos: Node.js 20.9 o superior (probado con 24.15).

```bash
npm install
cp .env.example .env.local      # en Windows: copy .env.example .env.local
npm run dev                     # http://localhost:3000
```

Sin `GEMINI_API_KEY` la app funciona completa en modo local.

## Comandos

| Comando | Uso |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Pruebas unitarias y de integración (Vitest) |
| `npm run test:e2e` | Pruebas E2E en escritorio y móvil (requiere `npm run build` y `npx playwright install chromium`) |
| `npm run validate:data` | Valida los JSON de `data/` |
| `npm run data:universidades` | Regenera `data/universidades/universidades.json` desde la investigación |
| `npm run smoke` | Prueba de humo contra un servidor en marcha (`node scripts/smoke-chat.mjs URL auto\|local`) |

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `AI_PROVIDER` | No | `gemini` (por defecto) o `none` para solo modo local |
| `GEMINI_API_KEY` | Solo modo inteligente | Clave de Google AI Studio. Solo servidor |
| `GEMINI_MODEL` | No | Por defecto `gemini-flash-lite-latest` |
| `GEMINI_FALLBACK_MODEL` | No | Por defecto `gemini-flash-latest` |
| `CHAT_RATE_LIMIT_PER_MINUTE` | No | Por defecto 12 |

## Documentación

- [Arquitectura](docs/arquitectura.md)
- [Fuentes oficiales](docs/fuentes-oficiales.md)
- [Base de conocimiento](docs/base-de-conocimiento.md)
- [Manual de usuario](docs/manual-de-usuario.md)
- [Actualización de datos](docs/actualizacion-de-datos.md)
- [Seguridad y privacidad](docs/seguridad-y-privacidad.md)
- [Informe de pruebas](docs/informe-de-pruebas.md)
- [Despliegue](docs/despliegue.md)
- Investigación de origen: `docs/investigacion/`

## Estado de los datos (1 de diciembre de 2026)

- Convocatoria vigente: **Beca 18-2027** (bases RDE N.° 175-2026). Inscripción cerrada el 18/10/2026; preseleccionados el 23/12/2026.
- Hasta **6 000 becas** (no 1 000, como figuraba en el texto web).
- La **lista de universidades elegibles 2027 aún no se publica**: todas aparecen como «pendiente»; la lista 2026 se muestra solo como referencia histórica.

## Licencia y créditos

Proyecto académico. Logotipo original. Sin uso de emblemas institucionales.
