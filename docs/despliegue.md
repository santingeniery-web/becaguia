# Despliegue

## Modo de la versión pública

El sitio publicado usa **solo el modo local** (`AI_PROVIDER=none`, sin `GEMINI_API_KEY` en Vercel). Motivo: las condiciones adicionales de la API de Gemini (vigentes desde el 23/03/2026, https://aistudio.google.com/docs/terms) dicen «You must be 18 years of age or older to use the APIs» y prohíben usarla en un sitio «directed towards or is likely to be accessed by individuals under the age of 18». BecaGuía está dirigida a escolares. Además, en el nivel gratuito Google puede usar las entradas para mejorar sus productos y someterlas a revisión humana.

El modo inteligente queda disponible solo en ejecución local (`npm run dev` con `.env.local`) para demostraciones privadas con adultos.

## Opción recomendada: Vercel (plan gratuito)

1. Sube el repositorio a GitHub (sin `.env.local`).
2. En Vercel: *Add New → Project*, importa el repositorio. Vercel detecta Next.js.
3. En *Settings → Environment Variables* define:
   - `AI_PROVIDER` = `none` (versión pública; ver la sección anterior)
   - `CHAT_RATE_LIMIT_PER_MINUTE` = `60` (opcional; un aula suele compartir una sola IP)
   - No definas `GEMINI_API_KEY` en el sitio público.
4. Despliega. Las páginas se sirven estáticas; `/api/chat` corre como función Node.

Nota: en Vercel cada instancia tiene su propio contador de rate limit. Para un uso público intenso conviene un almacén compartido (por ejemplo, Upstash Redis, que tiene plan gratuito).

## Alternativas de bajo costo

- **Servidor propio o VPS**: `npm ci && npm run build && npm start` (puerto 3000; usa `-p` para otro). Coloca un proxy inverso con HTTPS (Caddy o Nginx).
- **Render, Railway o Fly.io**: servicio web Node con el comando de build `npm ci && npm run build` y de inicio `npm start`.

## Costos

| Concepto | Costo |
|---|---|
| Hosting (Vercel Hobby) | Gratis dentro de sus límites de uso no comercial |
| Modo local | Gratis: no usa servicios externos |
| Modo inteligente (Gemini) | La API de Gemini tiene un nivel gratuito con límites por minuto y por día; por encima se paga por tokens según la tarifa vigente de Google. Revisa los precios actuales en ai.google.dev antes de abrir el sitio al público |

**Cómo evitar costos:** define `AI_PROVIDER=none` (o no definas `GEMINI_API_KEY`). La app funciona completa en modo local: chat con base verificada, evaluador, directorio, comparador, ruta, cronograma y preparación. También puedes dejar el modo inteligente y fijar alertas de presupuesto en Google Cloud.

## Lista de verificación antes de publicar

- [ ] Rotar la clave de Gemini usada en desarrollo.
- [ ] `npm run validate:data`, `npm test`, `npm run build`, `npm run test:e2e` sin errores.
- [ ] Revisar que los datos sigan vigentes (ver `docs/actualizacion-de-datos.md`).
- [ ] Revisar la política de privacidad con asesoría si el público será general.
